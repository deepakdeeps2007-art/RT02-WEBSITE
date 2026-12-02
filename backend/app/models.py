from datetime import datetime, timezone
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import relationship

from .database import Base


def utcnow():
    return datetime.now(timezone.utc)


class Customer(Base):
    __tablename__ = "customers"

    id = Column(Integer, primary_key=True, index=True)
    external_id = Column(String(64), unique=True, index=True, nullable=False)
    name_masked = Column(String(120), nullable=False)
    tenure_days = Column(Integer, nullable=False, default=90)
    prior_order_count = Column(Integer, nullable=False, default=1)
    prior_return_count = Column(Integer, nullable=False, default=0)
    prior_return_rate = Column(Float, nullable=False, default=0.0)
    segment = Column(String(64), nullable=False, default="Standard")
    created_at = Column(DateTime(timezone=True), default=utcnow)

    orders = relationship("Order", back_populates="customer")
    return_requests = relationship("ReturnRequest", back_populates="customer")


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    sku = Column(String(64), unique=True, index=True, nullable=False)
    name = Column(String(200), nullable=False)
    category = Column(String(100), nullable=False, index=True)
    sub_category = Column(String(100), nullable=False, default="Apparel")
    price = Column(Float, nullable=False)
    size_chart_json = Column(Text, nullable=False, default="{}")
    fit_notes = Column(String(300), nullable=False, default="Regular fit")
    total_orders_count = Column(Integer, nullable=False, default=100)
    created_at = Column(DateTime(timezone=True), default=utcnow)

    orders = relationship("Order", back_populates="product")
    return_requests = relationship("ReturnRequest", back_populates="product")


class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    external_id = Column(String(64), unique=True, index=True, nullable=False)
    customer_id = Column(Integer, ForeignKey("customers.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    order_value = Column(Float, nullable=False)
    discount_used = Column(Boolean, nullable=False, default=False)
    discount_pct = Column(Float, nullable=False, default=0.0)
    delivery_days = Column(Integer, nullable=False, default=3)
    payment_method = Column(String(64), nullable=False, default="UPI")
    ordered_size = Column(String(32), nullable=False, default="M")
    order_date = Column(DateTime(timezone=True), default=utcnow)

    customer = relationship("Customer", back_populates="orders")
    product = relationship("Product", back_populates="orders")
    return_requests = relationship("ReturnRequest", back_populates="order")


class ReturnRequest(Base):
    __tablename__ = "return_requests"

    id = Column(Integer, primary_key=True, index=True)
    request_code = Column(String(64), unique=True, index=True, nullable=False)
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=False)
    customer_id = Column(Integer, ForeignKey("customers.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    reason_text = Column(Text, nullable=False)
    detected_language = Column(String(64), nullable=False, default="English")
    text_signals_json = Column(Text, nullable=False, default="{}")
    is_demo = Column(Boolean, nullable=False, default=True)
    demo_scenario = Column(String(120), nullable=True)
    ground_truth_label = Column(String(64), nullable=True)  # abusive | genuine_quality | genuine_fit | genuine_wrong_item | None
    created_at = Column(DateTime(timezone=True), default=utcnow, index=True)

    order = relationship("Order", back_populates="return_requests")
    customer = relationship("Customer", back_populates="return_requests")
    product = relationship("Product", back_populates="return_requests")
    prediction = relationship(
        "ModelPrediction", back_populates="return_request", uselist=False, cascade="all, delete-orphan"
    )
    reviews = relationship(
        "ReviewAction", back_populates="return_request", cascade="all, delete-orphan", order_by="ReviewAction.created_at.desc()"
    )


class ModelPrediction(Base):
    __tablename__ = "model_predictions"

    id = Column(Integer, primary_key=True, index=True)
    return_request_id = Column(Integer, ForeignKey("return_requests.id"), unique=True, nullable=False)
    decision = Column(String(32), nullable=False, index=True)  # AUTO-APPROVE | INSPECT | ESCALATE
    risk_score = Column(Float, nullable=False)  # 0 - 100
    confidence_score = Column(Float, nullable=False)  # 0 - 100
    calibrated_probability = Column(Float, nullable=True)  # 0 - 1 (only when calibrated)
    is_calibrated = Column(Boolean, nullable=False, default=False)
    predicted_grievance = Column(String(64), nullable=False)
    model_mode = Column(String(64), nullable=False, default="demo_synthetic_ml")
    explanation_summary = Column(Text, nullable=False)
    structured_signals_json = Column(Text, nullable=False, default="[]")
    text_signals_json = Column(Text, nullable=False, default="[]")
    risk_factors_json = Column(Text, nullable=False, default="[]")
    genuine_factors_json = Column(Text, nullable=False, default="[]")
    recommended_checks_json = Column(Text, nullable=False, default="[]")
    feature_contributions_json = Column(Text, nullable=False, default="[]")
    created_at = Column(DateTime(timezone=True), default=utcnow)

    return_request = relationship("ReturnRequest", back_populates="prediction")


class ReviewAction(Base):
    __tablename__ = "review_actions"

    id = Column(Integer, primary_key=True, index=True)
    return_request_id = Column(Integer, ForeignKey("return_requests.id"), nullable=False, index=True)
    original_ai_decision = Column(String(32), nullable=False)
    final_human_decision = Column(String(32), nullable=False)  # AUTO-APPROVE | INSPECT | ESCALATE | APPROVED | REJECTED
    reviewer_name = Column(String(120), nullable=False, default="Ops Reviewer")
    action_type = Column(String(64), nullable=False)  # approve | request_inspection | escalate | override
    review_note = Column(Text, nullable=False, default="")
    is_override = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime(timezone=True), default=utcnow)

    return_request = relationship("ReturnRequest", back_populates="reviews")


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    entity_type = Column(String(64), nullable=False)
    entity_id = Column(String(64), nullable=False)
    action = Column(String(64), nullable=False)
    actor = Column(String(120), nullable=False, default="system")
    details_json = Column(Text, nullable=False, default="{}")
    created_at = Column(DateTime(timezone=True), default=utcnow, index=True)


class ModelEvaluationRun(Base):
    __tablename__ = "model_evaluation_runs"

    id = Column(Integer, primary_key=True, index=True)
    split_name = Column(String(32), nullable=False)  # train | validation | test | demo
    dataset_source = Column(String(120), nullable=False)
    sample_count = Column(Integer, nullable=False)
    cost_ratio_fp_to_fn = Column(Float, nullable=False, default=10.0)
    precision_abusive = Column(Float, nullable=False)
    recall_abusive = Column(Float, nullable=False)
    f1_abusive = Column(Float, nullable=False)
    fpr = Column(Float, nullable=False)
    fnr = Column(Float, nullable=False)
    raw_accuracy = Column(Float, nullable=False)
    cost_weighted_accuracy = Column(Float, nullable=False)
    total_cost = Column(Float, nullable=False)
    confusion_matrix_json = Column(Text, nullable=False, default="{}")
    decision_distribution_json = Column(Text, nullable=False, default="{}")
    calibration_bins_json = Column(Text, nullable=False, default="[]")
    is_demo = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)
