from typing import Any, Dict, List
from sqlalchemy.orm import Session, joinedload
from ..models import ReturnRequest


def _compute_group_metrics(records: List[ReturnRequest], group_name: str, cohort: str) -> Dict[str, Any]:
    n = len(records)
    if n == 0:
        return {
            "cohort": cohort,
            "group": group_name,
            "case_count": 0,
            "status": "insufficient_data",
            "approval_rate": None,
            "inspection_rate": None,
            "escalation_rate": None,
            "labeled_count": 0,
            "fpr": None,
            "fnr": None,
            "note": "No cases in this group.",
        }

    approved = sum(1 for r in records if r.prediction and r.prediction.decision == "AUTO-APPROVE")
    inspected = sum(1 for r in records if r.prediction and r.prediction.decision == "INSPECT")
    escalated = sum(1 for r in records if r.prediction and r.prediction.decision == "ESCALATE")

    labeled = [r for r in records if r.ground_truth_label is not None and r.prediction is not None]
    labeled_count = len(labeled)

    fpr = None
    fnr = None
    status = "ok"
    note = "Computed from database records."

    if labeled_count < 5:
        status = "insufficient_labeled_data"
        note = f"Only {labeled_count} labeled cases; FPR/FNR require >= 5 labeled cases to avoid noisy estimates."
    else:
        genuine = [r for r in labeled if r.ground_truth_label != "abusive"]
        abusive = [r for r in labeled if r.ground_truth_label == "abusive"]
        if len(genuine) >= 3:
            fp = sum(1 for r in genuine if r.prediction.decision == "ESCALATE")
            fpr = round(fp / len(genuine), 4)
        if len(abusive) >= 2:
            fn = sum(1 for r in abusive if r.prediction.decision != "ESCALATE")
            fnr = round(fn / len(abusive), 4)

    return {
        "cohort": cohort,
        "group": group_name,
        "case_count": n,
        "status": status,
        "approval_rate": round(approved / n, 4),
        "inspection_rate": round(inspected / n, 4),
        "escalation_rate": round(escalated / n, 4),
        "labeled_count": labeled_count,
        "fpr": fpr,
        "fnr": fnr,
        "note": note,
    }


def compute_fairness_audit(db: Session) -> Dict[str, Any]:
    rows = (
        db.query(ReturnRequest)
        .options(
            joinedload(ReturnRequest.customer),
            joinedload(ReturnRequest.order),
            joinedload(ReturnRequest.prediction),
        )
        .all()
    )

    if not rows:
        return {
            "total_cases": 0,
            "status": "insufficient_data",
            "groups": [],
            "disparities": [],
            "summary": "No return requests in database yet.",
            "limitations": ["No records available to audit."],
        }

    # 1. Customer tenure: New (<= 30 days) vs Established (> 30 days)
    new_cust = [r for r in rows if r.customer and r.customer.tenure_days <= 30]
    est_cust = [r for r in rows if r.customer and r.customer.tenure_days > 30]

    # 2. Order value: Low-value (< 800) vs Standard/High (>= 800)
    low_val = [r for r in rows if r.order and r.order.order_value < 800]
    std_val = [r for r in rows if r.order and r.order.order_value >= 800]

    # 3. Text language: Non-English / Hinglish / Mixed vs English
    non_eng = [r for r in rows if r.detected_language != "English"]
    eng = [r for r in rows if r.detected_language == "English"]

    groups = [
        _compute_group_metrics(new_cust, "New Customers (<= 30d tenure)", "Customer Tenure"),
        _compute_group_metrics(est_cust, "Established Customers (> 30d tenure)", "Customer Tenure"),
        _compute_group_metrics(low_val, "Low-Value Orders (< ₹800)", "Order Value"),
        _compute_group_metrics(std_val, "Standard/High Orders (>= ₹800)", "Order Value"),
        _compute_group_metrics(non_eng, "Non-English / Hinglish / Mixed", "Language"),
        _compute_group_metrics(eng, "English Text", "Language"),
    ]

    def _gap(g1: Dict, g2: Dict, label: str) -> Dict[str, Any]:
        if g1["escalation_rate"] is None or g2["escalation_rate"] is None:
            return {"dimension": label, "escalation_rate_gap": None, "approval_rate_gap": None, "status": "insufficient_data"}
        esc_gap = round(abs(g1["escalation_rate"] - g2["escalation_rate"]), 4)
        app_gap = round(abs(g1["approval_rate"] - g2["approval_rate"]), 4)
        return {
            "dimension": label,
            "group_a": g1["group"],
            "group_b": g2["group"],
            "escalation_rate_gap": esc_gap,
            "approval_rate_gap": app_gap,
            "status": "aligned" if esc_gap <= 0.08 else "review_recommended",
        }

    disparities = [
        _gap(groups[0], groups[1], "Customer Tenure"),
        _gap(groups[2], groups[3], "Order Value"),
        _gap(groups[4], groups[5], "Language"),
    ]

    return {
        "total_cases": len(rows),
        "status": "ok",
        "groups": groups,
        "disparities": disparities,
        "summary": (
            "Fairness guardrails exclude customer language from model features and temper return-rate "
            "calculations for new customers (<=30 days, <=1 prior return). Group rates below are computed "
            "directly from stored return requests."
        ),
        "limitations": [
            "Current records are synthetic demonstration data (real 60k ZENITH'26 dataset not supplied).",
            "Ground-truth labels on synthetic data are simulated; production fairness requires audited human outcomes.",
            "Transliterated regional languages beyond Hinglish/Hindi are not yet covered by dedicated lexicons.",
        ],
    }
