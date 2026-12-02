import csv
import io
import json
import uuid
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session, joinedload

from ..config import settings
from ..data.seed_demo import seed_database
from ..database import get_db
from ..ml.decision_engine import decision_engine
from ..models import AuditLog, Customer, ModelPrediction, Order, Product, ReturnRequest
from ..schemas import SettingsUpdateInput

router = APIRouter(prefix="/api", tags=["data-and-settings"])


@router.post("/data/reseed")
def reseed_demo_data(db: Session = Depends(get_db)):
    res = seed_database(db, force=True)
    return {"status": "ok", **res}


@router.get("/data/export")
def export_returns_csv(db: Session = Depends(get_db)):
    rows = (
        db.query(ReturnRequest)
        .options(
            joinedload(ReturnRequest.customer),
            joinedload(ReturnRequest.order),
            joinedload(ReturnRequest.product),
            joinedload(ReturnRequest.prediction),
            joinedload(ReturnRequest.reviews),
        )
        .all()
    )
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(
        [
            "request_code",
            "customer_id",
            "order_id",
            "product_sku",
            "product_category",
            "order_value",
            "payment_method",
            "tenure_days",
            "prior_return_rate",
            "detected_language",
            "reason_text",
            "ai_decision",
            "risk_score",
            "confidence_score",
            "predicted_grievance",
            "final_human_decision",
        ]
    )
    for r in rows:
        latest_rev = r.reviews[0].final_human_decision if r.reviews else ""
        writer.writerow(
            [
                r.request_code,
                r.customer.external_id if r.customer else "",
                r.order.external_id if r.order else "",
                r.product.sku if r.product else "",
                r.product.category if r.product else "",
                r.order.order_value if r.order else "",
                r.order.payment_method if r.order else "",
                r.customer.tenure_days if r.customer else "",
                r.customer.prior_return_rate if r.customer else "",
                r.detected_language,
                r.reason_text,
                r.prediction.decision if r.prediction else "",
                r.prediction.risk_score if r.prediction else "",
                r.prediction.confidence_score if r.prediction else "",
                r.prediction.predicted_grievance if r.prediction else "",
                latest_rev,
            ]
        )
    buf.seek(0)
    return StreamingResponse(
        iter([buf.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=returniq_export.csv"},
    )


@router.post("/data/upload-csv")
async def upload_csv(file: UploadFile = File(...), db: Session = Depends(get_db)):
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Please upload a valid .csv file")

    content = (await file.read()).decode("utf-8", errors="replace")
    reader = csv.DictReader(io.StringIO(content))
    default_prod = db.query(Product).first()
    if not default_prod:
        raise HTTPException(status_code=400, detail="No products initialized in database")

    imported = 0
    for row in reader:
        if imported >= 200:
            break
        reason_text = (row.get("reason_text") or "").strip()
        if not reason_text:
            continue
        order_value = float(row.get("order_value") or 1200)
        discount_pct = float(row.get("discount_pct") or 0)
        delivery_days = int(float(row.get("delivery_days") or 3))
        tenure_days = int(float(row.get("customer_tenure_days") or 60))
        prior_rate = float(row.get("prior_return_rate") or 0.1)
        prior_count = int(float(row.get("prior_return_count") or 1))
        pay = (row.get("payment_method") or "UPI").strip()
        cat = (row.get("product_category") or default_prod.category).strip()

        prod = db.query(Product).filter(Product.category == cat).first() or default_prod
        res = decision_engine.analyze(
            order_value=order_value,
            product_category=prod.category,
            discount_pct=discount_pct,
            delivery_days=delivery_days,
            payment_method=pay,
            customer_tenure_days=tenure_days,
            prior_return_rate=prior_rate,
            prior_return_count=prior_count,
            reason_text=reason_text,
        )

        cust = Customer(
            external_id=f"CUST-U{uuid.uuid4().hex[:5].upper()}",
            name_masked=row.get("customer_name") or "CSV Imported Customer",
            tenure_days=tenure_days,
            prior_order_count=max(1, prior_count + 1),
            prior_return_count=prior_count,
            prior_return_rate=prior_rate,
            segment="Imported",
        )
        db.add(cust)
        db.flush()

        order = Order(
            external_id=f"ORD-U{uuid.uuid4().hex[:5].upper()}",
            customer_id=cust.id,
            product_id=prod.id,
            order_value=order_value,
            discount_used=discount_pct > 0,
            discount_pct=discount_pct,
            delivery_days=delivery_days,
            payment_method=pay,
            ordered_size="M",
        )
        db.add(order)
        db.flush()

        code = f"RET-CSV-{uuid.uuid4().hex[:6].upper()}"
        rr = ReturnRequest(
            request_code=code,
            order_id=order.id,
            customer_id=cust.id,
            product_id=prod.id,
            reason_text=reason_text,
            detected_language=res["detected_language"],
            text_signals_json=json.dumps(res["text_analysis"]),
            is_demo=False,
        )
        db.add(rr)
        db.flush()

        db.add(
            ModelPrediction(
                return_request_id=rr.id,
                decision=res["decision"],
                risk_score=res["risk_score"],
                confidence_score=res["confidence_score"],
                calibrated_probability=res["calibrated_probability"],
                is_calibrated=res["is_calibrated"],
                predicted_grievance=res["predicted_grievance"],
                model_mode=res["model_mode"],
                explanation_summary=res["explanation_summary"],
                structured_signals_json=json.dumps(res["structured_signals"]),
                text_signals_json=json.dumps(res["text_signals"]),
                risk_factors_json=json.dumps(res["risk_factors"]),
                genuine_factors_json=json.dumps(res["genuine_factors"]),
                recommended_checks_json=json.dumps(res["recommended_checks"]),
                feature_contributions_json=json.dumps(res["feature_contributions"]),
            )
        )
        imported += 1

    db.add(
        AuditLog(
            entity_type="system",
            entity_id="csv_upload",
            action="bulk_import_returns",
            actor="operator",
            details_json=json.dumps({"filename": file.filename, "imported": imported}),
        )
    )
    db.commit()
    return {"status": "ok", "imported_count": imported}


@router.get("/settings")
def get_settings():
    return {
        "app_name": settings.app_name,
        "event_name": settings.event_name,
        "domain": settings.domain,
        "problem_id": settings.problem_id,
        "wrong_block_cost": settings.wrong_block_cost,
        "missed_fraud_cost": settings.missed_fraud_cost,
        "auto_approve_threshold": settings.auto_approve_threshold,
        "escalate_threshold": settings.escalate_threshold,
        "demo_mode": settings.demo_mode,
        "team": {
            "team_name": "UV ENGINEERS",
            "members": ["MONISH .G", "DEEPAK .S", "RITHVIK RAM M.B"],
            "college": "Bannari Amman Institute of Technology (BIT), Tamil Nadu, India.",
        },
    }


@router.put("/settings")
def update_settings(payload: SettingsUpdateInput, db: Session = Depends(get_db)):
    if payload.auto_approve_threshold >= payload.escalate_threshold:
        raise HTTPException(
            status_code=400, detail="auto_approve_threshold must be strictly less than escalate_threshold"
        )
    settings.wrong_block_cost = payload.wrong_block_cost
    settings.missed_fraud_cost = payload.missed_fraud_cost
    settings.auto_approve_threshold = payload.auto_approve_threshold
    settings.escalate_threshold = payload.escalate_threshold

    db.add(
        AuditLog(
            entity_type="settings",
            entity_id="cost_policy",
            action="update_policy_thresholds",
            actor="operator",
            details_json=json.dumps(payload.model_dump()),
        )
    )
    db.commit()
    return {"status": "ok", **get_settings()}
