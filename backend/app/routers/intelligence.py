import json
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session, joinedload

from ..database import get_db
from ..ml.fairness_auditor import compute_fairness_audit
from ..ml.size_intelligence import compute_product_size_intelligence
from ..models import ModelEvaluationRun, ReturnRequest

router = APIRouter(prefix="/api/intelligence", tags=["intelligence"])


@router.get("/fraud-patterns")
def get_fraud_patterns(db: Session = Depends(get_db)):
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

    high_return_rate = []
    high_value_cod_combo = []
    empty_box_or_event_claims = []
    escalated_cases = []

    for r in rows:
        cust = r.customer
        order = r.order
        pred = r.prediction
        latest_rev = r.reviews[0] if r.reviews else None
        human_outcome = latest_rev.final_human_decision if latest_rev else "Pending Human Review"

        item = {
            "id": r.id,
            "request_code": r.request_code,
            "customer_id": cust.external_id if cust else "",
            "customer_tenure_days": cust.tenure_days if cust else 0,
            "prior_return_rate": cust.prior_return_rate if cust else 0.0,
            "prior_return_count": cust.prior_return_count if cust else 0,
            "order_value": order.order_value if order else 0.0,
            "payment_method": order.payment_method if order else "",
            "discount_pct": order.discount_pct if order else 0.0,
            "product_name": r.product.name if r.product else "",
            "reason_text": r.reason_text,
            "model_decision": pred.decision if pred else "PENDING",
            "risk_score": pred.risk_score if pred else 0.0,
            "human_outcome": human_outcome,
        }

        if cust and cust.prior_return_rate >= 0.45 and cust.prior_return_count >= 3:
            high_return_rate.append(item)
        if order and order.payment_method.upper() == "COD" and order.order_value >= 3500 and cust and cust.prior_return_count >= 2:
            high_value_cod_combo.append(item)
        try:
            ts = json.loads(r.text_signals_json or "{}")
            if ts.get("claim_risk_signal_score", 0) > 0:
                empty_box_or_event_claims.append(item)
        except Exception:
            pass
        if pred and pred.decision == "ESCALATE":
            escalated_cases.append(item)

    return {
        "total_analyzed": len(rows),
        "patterns": [
            {
                "id": "high_return_velocity",
                "title": "Elevated Prior Return Rate (>= 45% with >= 3 returns)",
                "description": "Observed pattern only — not automatic proof of fraud. High returners may also experience sizing issues.",
                "count": len(high_return_rate),
                "cases": high_return_rate[:10],
            },
            {
                "id": "high_value_cod_combo",
                "title": "High-Value COD + Repeat Return Combination",
                "description": "Orders >= ₹3,500 paid via Cash-on-Delivery from accounts with >= 2 prior returns.",
                "count": len(high_value_cod_combo),
                "cases": high_value_cod_combo[:10],
            },
            {
                "id": "high_scrutiny_claims",
                "title": "Empty-Box / Post-Event Claim Signals",
                "description": "Return reasons mentioning empty package, missing tags, or post-event return terms.",
                "count": len(empty_box_or_event_claims),
                "cases": empty_box_or_event_claims[:10],
            },
        ],
        "escalated_count": len(escalated_cases),
        "principle_note": (
            "RETURNIQ distinguishes between (1) Observed pattern, (2) Model-generated risk signal, "
            "and (3) Confirmed human-reviewed outcome. A high return rate alone never convicts a customer."
        ),
    }


@router.get("/fairness")
def get_fairness_audit(db: Session = Depends(get_db)):
    return compute_fairness_audit(db)


@router.get("/products")
def get_product_intelligence(db: Session = Depends(get_db)):
    return compute_product_size_intelligence(db)


@router.get("/evaluation")
def get_model_evaluation(db: Session = Depends(get_db)):
    runs = db.query(ModelEvaluationRun).order_by(ModelEvaluationRun.id.asc()).all()
    serialized = []
    for r in runs:
        serialized.append(
            {
                "id": r.id,
                "split_name": r.split_name,
                "dataset_source": r.dataset_source,
                "sample_count": r.sample_count,
                "cost_ratio_fp_to_fn": r.cost_ratio_fp_to_fn,
                "precision_abusive": r.precision_abusive,
                "recall_abusive": r.recall_abusive,
                "f1_abusive": r.f1_abusive,
                "fpr": r.fpr,
                "fnr": r.fnr,
                "raw_accuracy": r.raw_accuracy,
                "cost_weighted_accuracy": r.cost_weighted_accuracy,
                "total_cost": r.total_cost,
                "confusion_matrix": json.loads(r.confusion_matrix_json or "{}"),
                "decision_distribution": json.loads(r.decision_distribution_json or "{}"),
                "calibration_bins": json.loads(r.calibration_bins_json or "[]"),
                "is_demo": r.is_demo,
                "created_at": r.created_at.isoformat() if r.created_at else None,
            }
        )

    return {
        "has_real_dataset": False,
        "status_banner": (
            "Operating on reproducible synthetic demo splits (seed=42). "
            "The official 60,000-row ZENITH'26 dataset is not present in the workspace; "
            "metrics shown are actual computed results on the synthetic splits — not fabricated."
        ),
        "cost_policy_explanation": (
            "Asymmetric Cost Ratio: 1 Wrong Block (False Positive) = 10 Missed Frauds (False Negative). "
            "Optimizing raw accuracy alone can over-block genuine customers, destroying retention and trust."
        ),
        "runs": serialized,
    }
