import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from ..database import get_db
from ..ml.message_generator import generate_customer_message
from ..models import AuditLog, ReturnRequest, ReviewAction
from ..schemas import MessageGenerateInput, ReviewActionInput

router = APIRouter(prefix="/api", tags=["reviews"])


@router.post("/returns/{return_id}/review")
def submit_review(return_id: int, payload: ReviewActionInput, db: Session = Depends(get_db)):
    rr = (
        db.query(ReturnRequest)
        .options(joinedload(ReturnRequest.prediction))
        .filter(ReturnRequest.id == return_id)
        .first()
    )
    if not rr:
        raise HTTPException(status_code=404, detail="Return request not found")

    original_decision = rr.prediction.decision if rr.prediction else "PENDING"
    is_override = payload.action_type == "override" or (
        payload.final_human_decision != original_decision
    )

    rev = ReviewAction(
        return_request_id=rr.id,
        original_ai_decision=original_decision,
        final_human_decision=payload.final_human_decision,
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
                    "original_ai_decision": original_decision,
                    "final_human_decision": payload.final_human_decision,
                    "is_override": is_override,
                    "review_note": payload.review_note,
                }
            ),
        )
    )
    db.commit()
    db.refresh(rev)

    return {
        "id": rev.id,
        "return_request_id": rr.id,
        "request_code": rr.request_code,
        "original_ai_decision": rev.original_ai_decision,
        "final_human_decision": rev.final_human_decision,
        "reviewer_name": rev.reviewer_name,
        "action_type": rev.action_type,
        "review_note": rev.review_note,
        "is_override": rev.is_override,
        "created_at": rev.created_at.isoformat() if rev.created_at else None,
    }


@router.get("/audit-logs")
def get_audit_logs(limit: int = 50, db: Session = Depends(get_db)):
    logs = db.query(AuditLog).order_by(AuditLog.created_at.desc()).limit(limit).all()
    return [
        {
            "id": l.id,
            "entity_type": l.entity_type,
            "entity_id": l.entity_id,
            "action": l.action,
            "actor": l.actor,
            "details": json.loads(l.details_json or "{}"),
            "created_at": l.created_at.isoformat() if l.created_at else None,
        }
        for l in logs
    ]


@router.post("/messages/generate")
def generate_message(payload: MessageGenerateInput):
    return generate_customer_message(
        grievance_category=payload.grievance_category,
        decision=payload.decision,
        product_name=payload.product_name,
        customer_name=payload.customer_name,
        request_code=payload.request_code,
    )
