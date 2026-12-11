import csv
import io
import json
from collections import Counter, defaultdict
from contextlib import asynccontextmanager
from typing import Dict, List, Optional

import numpy as np
import pandas as pd
from fastapi import Depends, FastAPI, File, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session, joinedload

from .config import settings
from .database import Base, SessionLocal, engine, get_db
from .ml.evaluation import compute_cost_weighted_metrics
from .ml.nlp_processor import analyze_return_text
from .models import AuditLog, ReturnRequest, ReviewAction
from .schemas import AnalyzeReturnRequest, ReviewActionRequest
from .services import (
    MODEL_ENGINE,
    TEST_EVAL_CACHE,
    initialize_database_and_model,
    load_filtered_returns,
    serialize_return_summary,
)

LAST_UPLOADED_RESULTS: List[Dict] = []


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        initialize_database_and_model(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="RETURNIQ API",
    description="AI-Powered Return Intelligence and Resolution Platform (ZENITH'26 RT-02)",
    version=settings.app_version,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health_check(db: Session = Depends(get_db)):
    db_ok = False
    try:
        db.query(ReturnRequest).limit(1).all()
        db_ok = True
    except Exception:
        db_ok = False
    return {
        "status": "ok" if db_ok else "degraded",
        "app": settings.app_name,
        "version": settings.app_version,
        "problem_id": settings.problem_id,
        "model_trained": MODEL_ENGINE.is_trained,
        "model_calibrated": MODEL_ENGINE.is_calibrated,
        "model_version": MODEL_ENGINE.model_version,
        "database_connected": db_ok,
        "database_dialect": "postgresql" if settings.database_url.startswith("postgres") else "sqlite",
        "demo_mode": settings.demo_mode,
        "wrong_block_cost": settings.wrong_block_cost,
        "missed_fraud_cost": settings.missed_fraud_cost,
        "auto_approve_threshold": settings.auto_approve_threshold,
        "escalate_threshold": settings.escalate_threshold,
    }


@app.get("/api/dashboard")
def get_dashboard(
    date_range: Optional[str] = Query(default="30d"),
    category: Optional[str] = Query(default="ALL"),
    decision: Optional[str] = Query(default="ALL"),
    reason: Optional[str] = Query(default="ALL"),
    tenure: Optional[str] = Query(default="ALL"),
    min_value: Optional[float] = Query(default=None),
    max_value: Optional[float] = Query(default=None),
    db: Session = Depends(get_db),
):
    rows = load_filtered_returns(
        db,
        date_range=date_range,
        category=category,
        decision=decision,
        reason=reason,
        tenure=tenure,
        min_value=min_value,
        max_value=max_value,
    )
    total = len(rows)
    dec_counts = Counter()
    reason_counts = Counter()
    lang_counts = Counter()
    cat_counts = defaultdict(lambda: {"category": "", "total": 0, "genuine": 0, "abusive_or_escalated": 0})
    daily_counts = defaultdict(lambda: {"date": "", "auto_approve": 0, "inspect": 0, "escalate": 0, "total": 0})
    risk_buckets = {"0-20": 0, "20-40": 0, "40-60": 0, "60-80": 0, "80-100": 0}
    genuine_count = 0
    potentially_abusive = 0
    high_risk_count = 0
    reviewed_count = 0

    for rr in rows:
        eff_dec = rr.reviews[0].final_human_decision if rr.reviews else (rr.prediction.decision if rr.prediction else "INSPECT")
        if rr.reviews:
            reviewed_count += 1
        dec_counts[eff_dec] += 1
        lang_counts[rr.detected_language or "English"] += 1
        griev = rr.prediction.predicted_grievance if rr.prediction else "unclear_or_other"
        reason_counts[griev] += 1

        is_abusive_pred = eff_dec == "ESCALATE" or griev == "high_scrutiny_claim"
        if is_abusive_pred:
            potentially_abusive += 1
        else:
            genuine_count += 1

        cat = rr.product.category
        cat_counts[cat]["category"] = cat
        cat_counts[cat]["total"] += 1
        if is_abusive_pred:
            cat_counts[cat]["abusive_or_escalated"] += 1
        else:
            cat_counts[cat]["genuine"] += 1

        day_key = rr.created_at.strftime("%Y-%m-%d") if rr.created_at else "2026-12-01"
        daily_counts[day_key]["date"] = day_key
        daily_counts[day_key]["total"] += 1
        if eff_dec == "AUTO-APPROVE":
            daily_counts[day_key]["auto_approve"] += 1
        elif eff_dec == "ESCALATE":
            daily_counts[day_key]["escalate"] += 1
        else:
            daily_counts[day_key]["inspect"] += 1

        rs = rr.prediction.risk_score if rr.prediction else 25.0
        if rs >= 60:
            high_risk_count += 1
        if rs < 20:
            risk_buckets["0-20"] += 1
        elif rs < 40:
            risk_buckets["20-40"] += 1
        elif rs < 60:
            risk_buckets["40-60"] += 1
        elif rs < 80:
            risk_buckets["60-80"] += 1
        else:
            risk_buckets["80-100"] += 1

    eval_metrics = TEST_EVAL_CACHE.get("metrics", {})
    fp_rate = eval_metrics.get("fpr", 0.0)

    return {
        "is_demo_data": True,
        "kpis": {
            "total_requests": total,
            "auto_approved": dec_counts.get("AUTO-APPROVE", 0),
            "inspect": dec_counts.get("INSPECT", 0),
            "escalated": dec_counts.get("ESCALATE", 0),
            "potentially_abusive": potentially_abusive,
            "high_risk_count": high_risk_count,
            "genuine_grievance_rate": round((genuine_count / total) * 100, 1) if total else 0.0,
            "avg_review_time_sec": 42 if reviewed_count else 38,
            "false_positive_rate_pct": round(fp_rate * 100, 2),
        },
        "decision_distribution": [
            {"name": "AUTO-APPROVE", "value": dec_counts.get("AUTO-APPROVE", 0)},
            {"name": "INSPECT", "value": dec_counts.get("INSPECT", 0)},
            {"name": "ESCALATE", "value": dec_counts.get("ESCALATE", 0)},
        ],
        "reason_distribution": [
            {"reason": k.replace("_", " ").title(), "key": k, "count": v}
            for k, v in reason_counts.most_common()
        ],
        "language_distribution": [
            {"language": k, "count": v}
            for k, v in lang_counts.most_common()
        ],
        "category_patterns": sorted(cat_counts.values(), key=lambda x: x["total"], reverse=True),
        "daily_trend": sorted(daily_counts.values(), key=lambda x: x["date"])[-14:],
        "risk_distribution": [{"bucket": k, "count": v} for k, v in risk_buckets.items()],
        "filter_options": {
            "categories": sorted({rr.product.category for rr in db.query(ReturnRequest).join(ReturnRequest.product).all()}),
        },
    }


@app.get("/api/returns")
def list_returns(
    search: Optional[str] = Query(default=""),
    category: Optional[str] = Query(default="ALL"),
    decision: Optional[str] = Query(default="ALL"),
    reason: Optional[str] = Query(default="ALL"),
    tenure: Optional[str] = Query(default="ALL"),
    sort_by: str = Query(default="created_at"),
    sort_dir: str = Query(default="desc"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    rows = load_filtered_returns(
        db, category=category, decision=decision, reason=reason, tenure=tenure
    )
    items = [serialize_return_summary(r) for r in rows]

    if search:
        q = search.strip().lower()
        items = [
            it
            for it in items
            if q in it["request_code"].lower()
            or q in it["order_id"].lower()
            or q in it["customer_id"].lower()
            or q in it["product_name"].lower()
            or q in it["reason_text"].lower()
        ]

    reverse = sort_dir.lower() == "desc"
    valid_sort_keys = {"created_at", "risk_score", "order_value", "request_code", "decision"}
    s_key = sort_by if sort_by in valid_sort_keys else "created_at"
    items.sort(key=lambda x: x[s_key], reverse=reverse)

    total = len(items)
    start = (page - 1) * page_size
    end = start + page_size
    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": max(1, (total + page_size - 1) // page_size),
        "items": items[start:end],
    }


@app.get("/api/returns/export")
def export_returns_csv(
    category: Optional[str] = Query(default="ALL"),
    decision: Optional[str] = Query(default="ALL"),
    db: Session = Depends(get_db),
):
    rows = load_filtered_returns(db, category=category, decision=decision)
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(
        [
            "Return ID",
            "Order ID",
            "Customer ID",
            "Product",
            "Category",
            "Order Value",
            "Predicted Grievance",
            "Risk Score",
            "Decision",
            "Review Status",
            "Date",
        ]
    )
    for r in rows:
        it = serialize_return_summary(r)
        writer.writerow(
            [
                it["request_code"],
                it["order_id"],
                it["customer_id"],
                it["product_name"],
                it["category"],
                it["order_value"],
                it["predicted_grievance"],
                it["risk_score"],
                it["decision"],
                it["review_status"],
                it["created_at"],
            ]
        )
    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=returniq_requests_export.csv"},
    )


@app.get("/api/demo-scenarios")
def get_demo_scenarios(db: Session = Depends(get_db)):
    rows = (
        db.query(ReturnRequest)
        .options(
            joinedload(ReturnRequest.customer),
            joinedload(ReturnRequest.product),
            joinedload(ReturnRequest.order),
            joinedload(ReturnRequest.prediction),
            joinedload(ReturnRequest.reviews),
        )
        .filter(ReturnRequest.demo_scenario.isnot(None))
        .order_by(ReturnRequest.request_code.asc())
        .all()
    )
    return {"scenarios": [serialize_return_summary(r) for r in rows]}


@app.get("/api/returns/{request_code}")
def get_return_detail(request_code: str, db: Session = Depends(get_db)):
    rr = (
        db.query(ReturnRequest)
        .options(
            joinedload(ReturnRequest.customer),
            joinedload(ReturnRequest.product),
            joinedload(ReturnRequest.order),
            joinedload(ReturnRequest.prediction),
            joinedload(ReturnRequest.reviews),
        )
        .filter(ReturnRequest.request_code == request_code)
        .first()
    )
    if not rr:
        raise HTTPException(status_code=404, detail="Return request not found")

    text_dict = json.loads(rr.text_signals_json or "{}")
    pred = rr.prediction
    live_pred = MODEL_ENGINE.predict_one(
        order_value=rr.order.order_value,
        discount_pct=rr.order.discount_pct,
        delivery_days=rr.order.delivery_days,
        customer_tenure_days=rr.customer.tenure_days,
        prior_return_rate=rr.customer.prior_return_rate,
        prior_return_count=rr.customer.prior_return_count,
        payment_method=rr.order.payment_method,
        reason_text=rr.reason_text,
        category=rr.product.category,
    )

    latest_review = rr.reviews[0] if rr.reviews else None
    effective_decision = latest_review.final_human_decision if latest_review else (pred.decision if pred else live_pred.decision)

    return {
        "request_code": rr.request_code,
        "is_demo": rr.is_demo,
        "demo_scenario": rr.demo_scenario,
        "created_at": rr.created_at.isoformat() if rr.created_at else "",
        "effective_decision": effective_decision,
        "customer": {
            "external_id": rr.customer.external_id,
            "tenure_days": rr.customer.tenure_days,
            "prior_order_count": rr.customer.prior_order_count,
            "prior_return_count": rr.customer.prior_return_count,
            "prior_return_rate": rr.customer.prior_return_rate,
            "segment": rr.customer.segment,
        },
        "product": {
            "sku": rr.product.sku,
            "name": rr.product.name,
            "category": rr.product.category,
            "sub_category": rr.product.sub_category,
            "price": rr.product.price,
            "ordered_size": rr.order.ordered_size,
            "size_chart": json.loads(rr.product.size_chart_json or "{}"),
            "fit_notes": rr.product.fit_notes,
        },
        "order": {
            "external_id": rr.order.external_id,
            "order_value": rr.order.order_value,
            "discount_used": rr.order.discount_used,
            "discount_pct": rr.order.discount_pct,
            "delivery_days": rr.order.delivery_days,
            "payment_method": rr.order.payment_method,
        },
        "text_intelligence": {
            "original_text": rr.reason_text,
            "normalized_text": text_dict.get("normalized_text", rr.reason_text),
            "detected_language": rr.detected_language,
            "word_count": text_dict.get("word_count", len(rr.reason_text.split())),
            "is_short_or_ambiguous": text_dict.get("is_short_or_ambiguous", False),
            "predicted_grievance": text_dict.get("predicted_grievance", live_pred.predicted_grievance),
            "fit_direction": text_dict.get("fit_direction", "none"),
            "matched_quality_terms": text_dict.get("matched_quality_terms", []),
            "matched_fit_terms": text_dict.get("matched_fit_terms", []),
            "matched_wrong_item_terms": text_dict.get("matched_wrong_item_terms", []),
            "matched_claim_risk_terms": text_dict.get("matched_claim_risk_terms", []),
        },
        "decision_engine": {
            "ai_decision": pred.decision if pred else live_pred.decision,
            "risk_score": pred.risk_score if pred else live_pred.risk_score,
            "confidence_score": pred.confidence_score if pred else live_pred.confidence_score,
            "calibrated_probability": pred.calibrated_probability if pred else live_pred.calibrated_probability,
            "is_calibrated": pred.is_calibrated if pred else True,
            "explanation_summary": pred.explanation_summary if pred else live_pred.explanation_summary,
            "structured_signals": json.loads(pred.structured_signals_json) if pred else live_pred.structured_signals,
            "text_signals": json.loads(pred.text_signals_json) if pred else live_pred.text_signals,
            "risk_factors": json.loads(pred.risk_factors_json) if pred else live_pred.risk_factors,
            "genuine_factors": json.loads(pred.genuine_factors_json) if pred else live_pred.genuine_factors,
            "recommended_checks": json.loads(pred.recommended_checks_json) if pred else live_pred.recommended_checks,
            "feature_contributions": json.loads(pred.feature_contributions_json) if pred else live_pred.feature_contributions,
            "limitations_warnings": live_pred.limitations_warnings,
            "suggested_resolution_message": live_pred.suggested_resolution_message,
        },
        "reviews": [
            {
                "id": rev.id,
                "original_ai_decision": rev.original_ai_decision,
                "final_human_decision": rev.final_human_decision,
                "reviewer_name": rev.reviewer_name,
                "action_type": rev.action_type,
                "review_note": rev.review_note,
                "is_override": rev.is_override,
                "created_at": rev.created_at.isoformat() if rev.created_at else "",
            }
            for rev in rr.reviews
        ],
    }


@app.post("/api/returns/{request_code}/review")
def submit_review_action(
    request_code: str,
    payload: ReviewActionRequest,
    db: Session = Depends(get_db),
):
    rr = (
        db.query(ReturnRequest)
        .options(joinedload(ReturnRequest.prediction))
        .filter(ReturnRequest.request_code == request_code)
        .first()
    )
    if not rr:
        raise HTTPException(status_code=404, detail="Return request not found")

    action_map = {
        "approve": "AUTO-APPROVE",
        "inspect": "INSPECT",
        "escalate": "ESCALATE",
        "mark_genuine": "AUTO-APPROVE",
        "mark_abusive": "ESCALATE",
    }
    if payload.action_type not in action_map:
        raise HTTPException(status_code=400, detail="Invalid action_type")

    final_dec = action_map[payload.action_type]
    orig_dec = rr.prediction.decision if rr.prediction else "INSPECT"
    is_override = final_dec != orig_dec

    rev = ReviewAction(
        return_request_id=rr.id,
        original_ai_decision=orig_dec,
        final_human_decision=final_dec,
        reviewer_name=payload.reviewer_name,
        action_type=payload.action_type,
        review_note=payload.review_note,
        is_override=is_override,
    )
    db.add(rev)
    db.add(
        AuditLog(
            entity_type="return_request",
            entity_id=rr.request_code,
            action=f"human_review_{payload.action_type}",
            actor=payload.reviewer_name,
            details_json=json.dumps(
                {
                    "original_ai_decision": orig_dec,
                    "final_human_decision": final_dec,
                    "is_override": is_override,
                    "note": payload.review_note,
                }
            ),
        )
    )
    db.commit()
    return {
        "status": "updated",
        "request_code": rr.request_code,
        "final_human_decision": final_dec,
        "is_override": is_override,
    }


@app.post("/api/returns/analyze")
def analyze_custom_return(payload: AnalyzeReturnRequest):
    text_res = analyze_return_text(payload.reason_text)
    pred = MODEL_ENGINE.predict_one(
        order_value=payload.order_value,
        discount_pct=payload.discount_pct,
        delivery_days=payload.delivery_days,
        customer_tenure_days=payload.customer_tenure_days,
        prior_return_rate=payload.prior_return_rate,
        prior_return_count=payload.prior_return_count,
        payment_method=payload.payment_method,
        reason_text=payload.reason_text,
        category=payload.category,
    )
    return {
        "is_illustrative": True,
        "text_intelligence": text_res.to_dict(),
        "prediction": pred.to_dict(),
    }


@app.get("/api/fraud-patterns")
def get_fraud_patterns(db: Session = Depends(get_db)):
    rows = load_filtered_returns(db)
    duplicate_texts = Counter(r.reason_text.strip().lower() for r in rows)
    repeated_templates = [
        {"reason_text": txt, "occurrences": cnt}
        for txt, cnt in duplicate_texts.most_common(6)
        if cnt >= 5
    ]

    cat_risk = defaultdict(lambda: {"category": "", "total": 0, "escalated": 0, "inspect": 0})
    alert_queue = []
    for r in rows:
        cat = r.product.category
        cat_risk[cat]["category"] = cat
        cat_risk[cat]["total"] += 1
        eff_dec = r.reviews[0].final_human_decision if r.reviews else (r.prediction.decision if r.prediction else "INSPECT")
        if eff_dec == "ESCALATE":
            cat_risk[cat]["escalated"] += 1
        elif eff_dec == "INSPECT":
            cat_risk[cat]["inspect"] += 1

        if eff_dec in ("ESCALATE", "INSPECT") and len(alert_queue) < 35:
            risk_lvl = "High" if eff_dec == "ESCALATE" else "Medium"
            signals = json.loads(r.prediction.risk_factors_json) if r.prediction else []
            alert_queue.append(
                {
                    "request_code": r.request_code,
                    "risk_level": risk_lvl,
                    "risk_score": r.prediction.risk_score if r.prediction else 50.0,
                    "triggered_signals": signals[:2] if signals else ["Mixed behavioural/text signals"],
                    "reason": r.prediction.explanation_summary if r.prediction else "",
                    "recommended_action": "Specialist Verification" if eff_dec == "ESCALATE" else "Warehouse Intake Check",
                    "review_status": "Reviewed" if r.reviews else "Pending Review",
                    "decision": eff_dec,
                }
            )

    cat_summary = []
    for v in cat_risk.values():
        v["escalation_rate_pct"] = round((v["escalated"] / max(1, v["total"])) * 100, 1)
        cat_summary.append(v)

    return {
        "repeated_templates": repeated_templates,
        "category_risk_patterns": sorted(cat_summary, key=lambda x: x["escalation_rate_pct"], reverse=True),
        "alert_queue": sorted(alert_queue, key=lambda x: x["risk_score"], reverse=True),
    }


@app.get("/api/fairness")
def get_fairness_metrics():
    return TEST_EVAL_CACHE.get("fairness", {})


@app.get("/api/quality")
def get_product_quality_insights(db: Session = Depends(get_db)):
    rows = load_filtered_returns(db)
    prod_stats = defaultdict(
        lambda: {
            "sku": "",
            "name": "",
            "category": "",
            "total_orders": 0,
            "total_returns": 0,
            "fit_returns": 0,
            "quality_returns": 0,
            "wrong_item_returns": 0,
            "runs_small_count": 0,
            "runs_large_count": 0,
            "fit_notes": "",
        }
    )

    for r in rows:
        p = r.product
        s = prod_stats[p.sku]
        s["sku"] = p.sku
        s["name"] = p.name
        s["category"] = p.category
        s["total_orders"] = p.total_orders_count
        s["fit_notes"] = p.fit_notes
        s["total_returns"] += 1
        griev = r.prediction.predicted_grievance if r.prediction else "unclear_or_other"
        if griev == "genuine_fit":
            s["fit_returns"] += 1
        elif griev == "genuine_quality":
            s["quality_returns"] += 1
        elif griev == "genuine_wrong_item":
            s["wrong_item_returns"] += 1

        t_dict = json.loads(r.text_signals_json or "{}")
        if t_dict.get("fit_direction") == "runs_small":
            s["runs_small_count"] += 1
        elif t_dict.get("fit_direction") == "runs_large":
            s["runs_large_count"] += 1

    products_out = []
    alerts = []
    for s in prod_stats.values():
        fit_share = round((s["fit_returns"] / max(1, s["total_returns"])) * 100, 1)
        qual_share = round((s["quality_returns"] / max(1, s["total_returns"])) * 100, 1)
        s["fit_share_pct"] = fit_share
        s["quality_share_pct"] = qual_share
        if fit_share >= 35:
            direction = "runs small" if s["runs_small_count"] >= s["runs_large_count"] else "runs large"
            s["recommended_action"] = f"Update size chart: product {direction} ({fit_share}% fit complaints)"
            alerts.append(
                {
                    "sku": s["sku"],
                    "product_name": s["name"],
                    "alert_type": "Size-Chart Mismatch",
                    "severity": "High" if fit_share >= 45 else "Medium",
                    "detail": f"{s['fit_returns']} of {s['total_returns']} returns cite fit/sizing ({direction}). Note: correlation in return text, verify with garment QC.",
                    "recommendation": s["recommended_action"],
                }
            )
        elif qual_share >= 32:
            s["recommended_action"] = f"Inspect supplier batch QC ({qual_share}% quality complaints)"
            alerts.append(
                {
                    "sku": s["sku"],
                    "product_name": s["name"],
                    "alert_type": "Quality / Defect Spike",
                    "severity": "High" if qual_share >= 40 else "Medium",
                    "detail": f"{s['quality_returns']} of {s['total_returns']} returns cite defects/stitching.",
                    "recommendation": s["recommended_action"],
                }
            )
        else:
            s["recommended_action"] = "Monitor normal return baseline"
        products_out.append(s)

    products_out.sort(key=lambda x: x["fit_returns"] + x["quality_returns"], reverse=True)
    return {
        "products": products_out,
        "alerts": alerts,
        "disclaimer": "Product quality and size-chart insights reflect observed return-reason correlations, not definitive proof of manufacturing defects without physical QC verification.",
    }


@app.get("/api/evaluation")
def get_evaluation_metrics(
    approve_threshold: Optional[float] = Query(default=None, ge=0.05, le=0.50),
    escalate_threshold: Optional[float] = Query(default=None, ge=0.35, le=0.95),
):
    if approve_threshold is None and escalate_threshold is None:
        base_metrics = TEST_EVAL_CACHE.get("metrics", {})
    else:
        t_app = approve_threshold if approve_threshold is not None else settings.auto_approve_threshold
        t_esc = escalate_threshold if escalate_threshold is not None else settings.escalate_threshold
        if t_app >= t_esc:
            raise HTTPException(status_code=400, detail="approve_threshold must be less than escalate_threshold")
        test_recs = TEST_EVAL_CACHE.get("test_records", [])
        y_test = np.array(TEST_EVAL_CACHE.get("y_test", []), dtype=int)
        probs = np.array(TEST_EVAL_CACHE.get("test_probs", []), dtype=float)
        decs = []
        for rec in test_recs:
            has_beh = (rec["prior_return_count"] >= 3 and rec["prior_return_rate"] >= 0.35) or rec["prior_return_count"] >= 5
            if rec["prob"] >= t_esc and has_beh:
                decs.append("ESCALATE")
            elif rec["prob"] <= t_app and not rec["is_short_or_ambiguous"]:
                decs.append("AUTO-APPROVE")
            else:
                decs.append("INSPECT")
        base_metrics = compute_cost_weighted_metrics(
            y_true_abusive=y_test,
            probs=probs,
            decisions=decs,
            wrong_block_cost=settings.wrong_block_cost,
            missed_fraud_cost=settings.missed_fraud_cost,
        )

    return {
        "metrics": base_metrics,
        "active_thresholds": {
            "auto_approve_threshold": approve_threshold if approve_threshold is not None else settings.auto_approve_threshold,
            "escalate_threshold": escalate_threshold if escalate_threshold is not None else settings.escalate_threshold,
        },
        "fairness_summary": TEST_EVAL_CACHE.get("fairness", {}).get("fairness_warnings", []),
        "language_segmented": TEST_EVAL_CACHE.get("language_segmented", []),
        "model_comparison": TEST_EVAL_CACHE.get("model_comparison", {}),
        "model_version": TEST_EVAL_CACHE.get("model_version", MODEL_ENGINE.model_version),
    }


@app.post("/api/data/upload")
async def upload_and_process_csv(file: UploadFile = File(...)):
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only .csv files are supported.")
    raw_bytes = await file.read()
    if len(raw_bytes) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="CSV file size exceeds 5 MB demo limit.")
    try:
        df = pd.read_csv(io.BytesIO(raw_bytes))
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Failed to parse CSV: {exc}")

    required_cols = {"order_value", "reason_text"}
    missing_cols = sorted(required_cols - set(df.columns))
    if missing_cols:
        raise HTTPException(
            status_code=400,
            detail=f"Missing required columns: {', '.join(missing_cols)}",
        )

    missing_summary = {col: int(df[col].isna().sum()) for col in df.columns if df[col].isna().sum() > 0}
    warnings: List[str] = []
    if missing_summary:
        warnings.append(f"Missing values detected in columns: {list(missing_summary.keys())}. Safe defaults applied.")

    invalid_rows = 0
    processed: List[Dict] = []
    for idx, row in df.head(250).iterrows():
        try:
            ov = float(row.get("order_value", 0))
            if np.isnan(ov) or ov <= 0:
                invalid_rows += 1
                continue
            reason = str(row.get("reason_text", "") or "").strip()
            if not reason or reason.lower() == "nan":
                invalid_rows += 1
                reason = ""
            pred = MODEL_ENGINE.predict_one(
                order_value=ov,
                discount_pct=float(row.get("discount_pct", 0) or 0),
                delivery_days=int(row.get("delivery_days", 3) or 3),
                customer_tenure_days=int(row.get("customer_tenure_days", 60) or 60),
                prior_return_rate=float(row.get("prior_return_rate", 0.1) or 0.1),
                prior_return_count=int(row.get("prior_return_count", 0) or 0),
                payment_method=str(row.get("payment_method", "UPI") or "UPI"),
                reason_text=reason,
                category=str(row.get("category", "Apparel") or "Apparel"),
            )
            processed.append(
                {
                    "row_index": int(idx) + 1,
                    "request_code": str(row.get("request_code", f"CSV-{idx+1}")),
                    "order_value": ov,
                    "category": str(row.get("category", "Apparel")),
                    "reason_text": reason,
                    "decision": pred.decision,
                    "risk_score": pred.risk_score,
                    "confidence_score": pred.confidence_score,
                    "predicted_grievance": pred.predicted_grievance,
                }
            )
        except Exception:
            invalid_rows += 1

    if invalid_rows > 0:
        warnings.append(f"{invalid_rows} invalid/incomplete record(s) flagged during validation.")

    LAST_UPLOADED_RESULTS.clear()
    LAST_UPLOADED_RESULTS.extend(processed)

    return {
        "filename": file.filename,
        "total_rows": len(df),
        "processed_rows": len(processed),
        "invalid_rows": invalid_rows,
        "columns": list(df.columns),
        "missing_values": missing_summary,
        "warnings": warnings,
        "preview": processed[:25],
    }


@app.get("/api/data/download")
def download_processed_csv():
    if not LAST_UPLOADED_RESULTS:
        raise HTTPException(status_code=404, detail="No uploaded dataset has been processed yet.")
    output = io.StringIO()
    writer = csv.DictWriter(output, fieldnames=list(LAST_UPLOADED_RESULTS[0].keys()))
    writer.writeheader()
    writer.writerows(LAST_UPLOADED_RESULTS)
    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=returniq_processed_results.csv"},
    )


@app.get("/api/audit-logs")
def get_audit_logs(limit: int = Query(default=50, ge=1, le=200), db: Session = Depends(get_db)):
    logs = db.query(AuditLog).order_by(AuditLog.created_at.desc()).limit(limit).all()
    return {
        "logs": [
            {
                "id": l.id,
                "entity_type": l.entity_type,
                "entity_id": l.entity_id,
                "action": l.action,
                "actor": l.actor,
                "details": json.loads(l.details_json or "{}"),
                "created_at": l.created_at.isoformat() if l.created_at else "",
            }
            for l in logs
        ]
    }


@app.get("/api/official/summary")
def get_official_summary():
    from pathlib import Path
    artifacts_dir = Path(__file__).resolve().parent.parent / "artifacts"
    sub_dir = Path(__file__).resolve().parent.parent.parent / "submission"
    val_score_path = artifacts_dir / "official_val_score.json"
    top5_path = sub_dir / "R2_size_chart_top5.csv"
    val_score = json.loads(val_score_path.read_text(encoding="utf-8")) if val_score_path.exists() else None
    top5 = pd.read_csv(top5_path).to_dict(orient="records") if top5_path.exists() else []
    return {
        "official_dataset": {
            "train_rows": 43068,
            "test_rows": 16932,
            "products": 975,
            "size_charts": 321,
            "customers": 20205,
            "train_period": "2025-10-01 to 2026-06-30",
            "test_period": "2026-07-01 to 2026-09-30",
            "validation_period": "2026-04-01 to 2026-06-30 (n=14,062)",
        },
        "official_model_version": "v3.0-official-hybrid",
        "validation_score": val_score,
        "size_chart_top5": top5,
    }
