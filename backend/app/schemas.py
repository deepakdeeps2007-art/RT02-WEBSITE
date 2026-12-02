from typing import Dict, List, Optional
from pydantic import BaseModel, Field


class ReviewActionRequest(BaseModel):
    action_type: str = Field(
        ...,
        description="approve | inspect | escalate | mark_genuine | mark_abusive",
    )
    reviewer_name: str = Field(default="Ops Analyst", min_length=2, max_length=100)
    review_note: str = Field(default="", max_length=1000)


class AnalyzeReturnRequest(BaseModel):
    order_value: float = Field(..., gt=0, le=500000)
    category: str = Field(default="Apparel", min_length=2, max_length=80)
    discount_pct: float = Field(default=0.0, ge=0.0, le=95.0)
    delivery_days: int = Field(default=3, ge=1, le=60)
    customer_tenure_days: int = Field(default=60, ge=0, le=5000)
    prior_return_rate: float = Field(default=0.1, ge=0.0, le=1.0)
    prior_return_count: int = Field(default=0, ge=0, le=200)
    payment_method: str = Field(default="UPI", min_length=2, max_length=40)
    reason_text: str = Field(..., min_length=1, max_length=2000)
