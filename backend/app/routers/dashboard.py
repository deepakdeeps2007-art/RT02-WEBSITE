from collections import Counter
from datetime import datetime, timedelta, timezone
from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session, joinedload

from ..database import get_db
from ..models import ReturnRequest

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("")
def get_dashboard(
    category: Optional[str] = Query(default=None),
    decision: Optional[str] = Query(default=None),
    risk_level: Optional[str] = Query(default=None),
    days: Optional[int] = Query(default=None, ge=1, le=365),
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

    cutoff = datetime.now(timezone.utc) - timedelta(days=days) if days else None

    filtered = []
    for r in rows:
        if category and r.product and r.product.category != category:
            continue
        if decision and (not r.prediction or r.prediction.decision != decision):
            continue
        if risk_level and r.prediction:
            rs = r.prediction.risk_score
            if risk_level == "low" and rs >= 30:
                continue
            if risk_level == "medium" and (rs < 30 or rs >= 60):
                continue
            if risk_level == "high" and rs < 60:
                continue
        if cutoff and r.created_at:
            dt = r.created_at if r.created_at.tzinfo else r.created_at.replace(tzinfo=timezone.utc)
            if dt < cutoff:
                continue
        filtered.append(r)

    total = len(filtered)
    dec_counts = Counter()
    grievance_counts = Counter()
    risk_buckets = Counter({"Low (0-29)": 0, "Medium (30-59)": 0, "High (60-100)": 0})
    awaiting_high_risk = 0
    categories_set = sorted({r.product.category for r in rows if r.product})

    for r in filtered:
        if r.prediction:
            dec_counts[r.prediction.decision] += 1
            grievance_counts[r.prediction.predicted_grievance] += 1
            rs = r.prediction.risk_score
            if rs < 30:
                risk_buckets["Low (0-29)"] += 1
            elif rs < 60:
                risk_buckets["Medium (30-59)"] += 1
            else:
                risk_buckets["High (60-100)"] += 1
                if not r.reviews:
                    awaiting_high_risk += 1

    recent_decisions = []
    for r in filtered[:8]:
        latest_rev = r.reviews[0] if r.reviews else None
        recent_decisions.append(
            {
                "id": r.id,
                "request_code": r.request_code,
                "customer_id": r.customer.external_id if r.customer else "",
                "product_name": r.product.name if r.product else "",
                "category": r.product.category if r.product else "",
                "order_value": r.order.order_value if r.order else 0,
                "decision": r.prediction.decision if r.prediction else "PENDING",
                "risk_score": r.prediction.risk_score if r.prediction else 0,
                "confidence_score": r.prediction.confidence_score if r.prediction else 0,
                "predicted_grievance": r.prediction.predicted_grievance if r.prediction else "",
                "review_status": "Reviewed" if latest_rev else "Awaiting Review",
                "final_human_decision": latest_rev.final_human_decision if latest_rev else None,
                "created_at": r.created_at.isoformat() if r.created_at else None,
            }
        )

    return {
        "kpis": {
            "total_requests": total,
            "auto_approved": dec_counts.get("AUTO-APPROVE", 0),
            "inspect": dec_counts.get("INSPECT", 0),
            "escalated": dec_counts.get("ESCALATE", 0),
            "high_risk_awaiting_review": awaiting_high_risk,
            "genuine_grievances_detected": (
                grievance_counts.get("genuine_quality", 0)
                + grievance_counts.get("genuine_fit", 0)
                + grievance_counts.get("genuine_wrong_item", 0)
            ),
        },
        "decision_distribution": [
            {"name": "AUTO-APPROVE", "value": dec_counts.get("AUTO-APPROVE", 0)},
            {"name": "INSPECT", "value": dec_counts.get("INSPECT", 0)},
            {"name": "ESCALATE", "value": dec_counts.get("ESCALATE", 0)},
        ],
        "grievance_distribution": [
            {"name": k.replace("_", " ").title(), "key": k, "value": v}
            for k, v in grievance_counts.most_common()
        ],
        "risk_distribution": [{"name": k, "value": v} for k, v in risk_buckets.items()],
        "recent_decisions": recent_decisions,
        "available_categories": categories_set,
        "data_source": "SQLite Demo & Operational Database (no fabricated metrics)",
    }
