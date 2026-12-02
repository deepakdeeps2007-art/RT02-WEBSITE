import json
import uuid
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload

from ..database import get_db
from ..ml.decision_engine import decision_engine
from ..models import AuditLog, Customer, ModelPrediction, Order, Product, ReturnRequest
from ..schemas import AnalyzeReturnInput

router = APIRouter(prefix="/api", tags=["returns"])


def _serialize_return_summary(r: ReturnRequest) -> dict:
    latest_rev = r.reviews[0] if r.reviews else None
    return {
        "id": r.id,
        "request_code": r.request_code,
        "customer_id": r.customer.external_id if r.customer else "",
        "customer_name": r.customer.name_masked if r.customer else "",
        "customer_tenure_days": r.customer.tenure_days if r.customer else 0,
        "prior_return_rate": r.customer.prior_return_rate if r.customer else 0.0,
        "prior_return_count": r.customer.prior_return_count if r.customer else 0,
        "order_id": r.order.external_id if r.order else "",
        "order_value": r.order.order_value if r.order else 0.0,
        "payment_method": r.order.payment_method if r.order else "",
        "discount_pct": r.order.discount_pct if r.order else 0.0,
        "delivery_days": r.order.delivery_days if r.order else 0,
        "product_id": r.product.id if r.product else None,
        "product_sku": r.product.sku if r.product else "",
        "product_name": r.product.name if r.product else "",
        "product_category": r.product.category if r.product else "",
        "reason_text": r.reason_text,
        "detected_language": r.detected_language,
        "demo_scenario": r.demo_scenario,
        "ai_decision": r.prediction.decision if r.prediction else "PENDING",
        "risk_score": r.prediction.risk_score if r.prediction else 0.0,
        "confidence_score": r.prediction.confidence_score if r.prediction else 0.0,
        "calibrated_probability": r.prediction.calibrated_probability if r.prediction else None,
        "predicted_grievance": r.prediction.predicted_grievance if r.prediction else "",
        "review_status": "Reviewed" if latest_rev else "Pending Review",
        "final_human_decision": latest_rev.final_human_decision if latest_rev else None,
        "is_override": latest_rev.is_override if latest_rev else False,
        "created_at": r.created_at.isoformat() if r.created_at else None,
    }


@router.get("/returns")
def list_returns(
    search: Optional[str] = Query(default=None),
    decision: Optional[str] = Query(default=None),
    category: Optional[str] = Query(default=None),
    review_status: Optional[str] = Query(default=None),
    demo_only: bool = Query(default=False),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(ReturnRequest)
        .options(
            joinedload(ReturnRequest.customer),
            joinedload(ReturnRequest.product),
            joinedload(ReturnRequest.order),
            joinedload(ReturnRequest.prediction),
            joinedload(ReturnRequest.reviews),
        )
        .order_by(ReturnRequest.created_at.desc())
        .all()
    )

    items = []
    for r in rows:
        if demo_only and not r.demo_scenario:
            continue
        if decision and (not r.prediction or r.prediction.decision != decision):
            continue
        if category and (not r.product or r.product.category != category):
            continue
        has_rev = len(r.reviews) > 0
        if review_status == "reviewed" and not has_rev:
            continue
        if review_status == "pending" and has_rev:
            continue
        if search:
            q = search.lower()
            haystack = " ".join(
                [
                    r.request_code,
                    r.reason_text,
                    r.customer.external_id if r.customer else "",
                    r.order.external_id if r.order else "",
                    r.product.name if r.product else "",
                    r.product.category if r.product else "",
                ]
            ).lower()
            if q not in haystack:
                continue
        items.append(_serialize_return_summary(r))

    return {"total": len(items), "items": items}


@router.get("/returns/{return_id}")
def get_return_detail(return_id: int, db: Session = Depends(get_db)):
    r = (
        db.query(ReturnRequest)
        .options(
            joinedload(ReturnRequest.customer),
            joinedload(ReturnRequest.product),
            joinedload(ReturnRequest.order),
            joinedload(ReturnRequest.prediction),
            joinedload(ReturnRequest.reviews),
        )
        .filter(ReturnRequest.id == return_id)
        .first()
    )
    if not r:
        raise HTTPException(status_code=404, detail="Return request not found")

    summary = _serialize_return_summary(r)
    pred = r.prediction
    explanation = {}
    if pred:
        explanation = {
            "decision": pred.decision,
            "risk_score": pred.risk_score,
            "confidence_score": pred.confidence_score,
            "calibrated_probability": pred.calibrated_probability,
            "is_calibrated": pred.is_calibrated,
            "model_mode": pred.model_mode,
            "predicted_grievance": pred.predicted_grievance,
            "explanation_summary": pred.explanation_summary,
            "structured_signals": json.loads(pred.structured_signals_json or "[]"),
            "text_signals": json.loads(pred.text_signals_json or "[]"),
            "risk_factors": json.loads(pred.risk_factors_json or "[]"),
            "genuine_factors": json.loads(pred.genuine_factors_json or "[]"),
            "recommended_checks": json.loads(pred.recommended_checks_json or "[]"),
            "feature_contributions": json.loads(pred.feature_contributions_json or "[]"),
        }

    reviews = [
        {
            "id": rev.id,
            "original_ai_decision": rev.original_ai_decision,
            "final_human_decision": rev.final_human_decision,
            "reviewer_name": rev.reviewer_name,
            "action_type": rev.action_type,
            "review_note": rev.review_note,
            "is_override": rev.is_override,
            "created_at": rev.created_at.isoformat() if rev.created_at else None,
        }
        for rev in r.reviews
    ]

    return {
        **summary,
        "product_fit_notes": r.product.fit_notes if r.product else "",
        "text_analysis": json.loads(r.text_signals_json or "{}"),
        "explanation": explanation,
        "reviews": reviews,
    }


@router.post("/analyze")
def analyze_return(payload: AnalyzeReturnInput, db: Session = Depends(get_db)):
    prod = None
    if payload.product_id:
        prod = db.query(Product).filter(Product.id == payload.product_id).first()
    if not prod:
        prod = db.query(Product).filter(Product.category == payload.product_category).first()
    if not prod:
        prod = db.query(Product).first()

    cat = prod.category if prod else payload.product_category

    result = decision_engine.analyze(
        order_value=payload.order_value,
        product_category=cat,
        discount_pct=payload.discount_pct,
        delivery_days=payload.delivery_days,
        payment_method=payload.payment_method,
        customer_tenure_days=payload.customer_tenure_days,
        prior_return_rate=payload.prior_return_rate,
        prior_return_count=payload.prior_return_count,
        reason_text=payload.reason_text,
    )

    saved_id = None
    request_code = f"RET-LIVE-{uuid.uuid4().hex[:6].upper()}"

    if payload.save_to_db and prod:
        cust = Customer(
            external_id=f"CUST-L{uuid.uuid4().hex[:5].upper()}",
            name_masked=payload.customer_name,
            tenure_days=payload.customer_tenure_days,
            prior_order_count=max(1, payload.prior_return_count + 1),
            prior_return_count=payload.prior_return_count,
            prior_return_rate=payload.prior_return_rate,
            segment="New Customer" if payload.customer_tenure_days <= 30 else "Regular",
        )
        db.add(cust)
        db.flush()

        order = Order(
            external_id=f"ORD-L{uuid.uuid4().hex[:5].upper()}",
            customer_id=cust.id,
            product_id=prod.id,
            order_value=payload.order_value,
            discount_used=payload.discount_pct > 0,
            discount_pct=payload.discount_pct,
            delivery_days=payload.delivery_days,
            payment_method=payload.payment_method,
            ordered_size="M",
        )
        db.add(order)
        db.flush()

        rr = ReturnRequest(
            request_code=request_code,
            order_id=order.id,
            customer_id=cust.id,
            product_id=prod.id,
            reason_text=payload.reason_text,
            detected_language=result["detected_language"],
            text_signals_json=json.dumps(result["text_analysis"]),
            is_demo=False,
        )
        db.add(rr)
        db.flush()

        pred = ModelPrediction(
            return_request_id=rr.id,
            decision=result["decision"],
            risk_score=result["risk_score"],
            confidence_score=result["confidence_score"],
            calibrated_probability=result["calibrated_probability"],
            is_calibrated=result["is_calibrated"],
            predicted_grievance=result["predicted_grievance"],
            model_mode=result["model_mode"],
            explanation_summary=result["explanation_summary"],
            structured_signals_json=json.dumps(result["structured_signals"]),
            text_signals_json=json.dumps(result["text_signals"]),
            risk_factors_json=json.dumps(result["risk_factors"]),
            genuine_factors_json=json.dumps(result["genuine_factors"]),
            recommended_checks_json=json.dumps(result["recommended_checks"]),
            feature_contributions_json=json.dumps(result["feature_contributions"]),
        )
        db.add(pred)
        db.add(
            AuditLog(
                entity_type="return_request",
                entity_id=request_code,
                action="ai_analyze_return",
                actor="returniq_engine",
                details_json=json.dumps({"decision": result["decision"], "risk_score": result["risk_score"]}),
            )
        )
        db.commit()
        saved_id = rr.id

    return {
        "saved_id": saved_id,
        "request_code": request_code if saved_id else None,
        "product_name": prod.name if prod else payload.product_category,
        **result,
    }


@router.get("/products")
def list_products(db: Session = Depends(get_db)):
    prods = db.query(Product).all()
    return [
        {
            "id": p.id,
            "sku": p.sku,
            "name": p.name,
            "category": p.category,
            "price": p.price,
            "fit_notes": p.fit_notes,
        }
        for p in prods
    ]
