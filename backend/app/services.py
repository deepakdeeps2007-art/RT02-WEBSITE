import json
from typing import Dict, List, Optional, Tuple
import numpy as np
from sklearn.model_selection import train_test_split
from sqlalchemy.orm import Session, joinedload

from .config import settings
from .ml.data_generator import generate_synthetic_dataset
from .ml.evaluation import (
    compute_cost_weighted_metrics,
    compute_fairness_groups,
    compute_language_segmented_metrics,
)
from .ml.feature_engineering import extract_feature_vector
from .ml.model_engine import ReturnIQModelEngine
from .ml.nlp_processor import analyze_return_text
from .ml.train import ARTIFACTS_DIR, run_training_pipeline
from .models import (
    AuditLog,
    Customer,
    ModelEvaluationRun,
    ModelPrediction,
    Order,
    Product,
    ReturnRequest,
    ReviewAction,
)

# Singleton ML engine in memory for fast inference & threshold simulation
MODEL_ENGINE = ReturnIQModelEngine(model_type="hybrid_logreg", model_version="v2.0-hybrid-logreg")
TEST_EVAL_CACHE: Dict = {}


def _build_feature_matrix(records: List[Dict]) -> Tuple[np.ndarray, List[str], np.ndarray]:
    X_list = []
    norm_texts = []
    y_list = []
    for r in records:
        t_res = analyze_return_text(r["reason_text"])
        vec, _ = extract_feature_vector(
            order_value=r["order_value"],
            discount_pct=r["discount_pct"],
            delivery_days=r["delivery_days"],
            customer_tenure_days=r["tenure_days"],
            prior_return_rate=r["prior_return_rate"],
            prior_return_count=r["prior_return_count"],
            payment_method=r["payment_method"],
            text_res=t_res,
        )
        X_list.append(vec)
        norm_texts.append(t_res.normalized_text)
        y_list.append(1 if r["ground_truth_label"] == "abusive" else 0)
    return np.vstack(X_list), norm_texts, np.array(y_list, dtype=int)


def initialize_database_and_model(db: Session) -> None:
    """Seed synthetic RT-02 data if DB is empty, train/calibrate hybrid ML model, and store test metrics."""
    existing_count = db.query(ReturnRequest).count()
    catalog, records = generate_synthetic_dataset(n_records=1000, seed=42)

    meta_path = ARTIFACTS_DIR / "model_metadata.json"
    artifact_path = ARTIFACTS_DIR / "returniq_model_v2.joblib"
    if not artifact_path.exists() or not meta_path.exists():
        run_training_pipeline()

    loaded_engine = ReturnIQModelEngine.load_artifacts(artifact_path)
    MODEL_ENGINE.__dict__.update(loaded_engine.__dict__)
    meta = json.loads(meta_path.read_text(encoding="utf-8"))

    X_all, norm_texts, y_all = _build_feature_matrix(records)
    indices = np.arange(len(records))
    _, te_idx = train_test_split(indices, test_size=0.25, stratify=y_all, random_state=42)

    # Evaluate on held-out test split
    test_probs = MODEL_ENGINE.predict_proba_batch(X_all[te_idx], [norm_texts[i] for i in te_idx])
    test_records_eval = []
    test_decisions = []
    for pos, idx in enumerate(te_idx):
        rec = records[idx]
        p = float(test_probs[pos])
        t_res = analyze_return_text(rec["reason_text"])
        dec = MODEL_ENGINE.route_decision(
            prob=p,
            text_res=t_res,
            prior_return_count=rec["prior_return_count"],
            prior_return_rate=rec["prior_return_rate"],
        )
        test_decisions.append(dec)
        test_records_eval.append(
            {
                "ground_truth_label": rec["ground_truth_label"],
                "decision": dec,
                "prob": p,
                "tenure_days": rec["tenure_days"],
                "order_value": rec["order_value"],
                "detected_language": t_res.detected_language,
                "prior_return_count": rec["prior_return_count"],
                "prior_return_rate": rec["prior_return_rate"],
                "is_short_or_ambiguous": t_res.is_short_or_ambiguous,
            }
        )

    metrics = compute_cost_weighted_metrics(
        y_true_abusive=y_all[te_idx],
        probs=test_probs,
        decisions=test_decisions,
        wrong_block_cost=settings.wrong_block_cost,
        missed_fraud_cost=settings.missed_fraud_cost,
    )
    fairness = compute_fairness_groups(
        test_records_eval,
        wrong_block_cost=settings.wrong_block_cost,
        missed_fraud_cost=settings.missed_fraud_cost,
    )
    lang_metrics = compute_language_segmented_metrics(
        test_records_eval,
        wrong_block_cost=settings.wrong_block_cost,
        missed_fraud_cost=settings.missed_fraud_cost,
    )

    TEST_EVAL_CACHE["metrics"] = metrics
    TEST_EVAL_CACHE["fairness"] = fairness
    TEST_EVAL_CACHE["language_segmented"] = lang_metrics
    TEST_EVAL_CACHE["model_comparison"] = meta.get("model_comparison_test", {})
    TEST_EVAL_CACHE["model_version"] = MODEL_ENGINE.model_version
    TEST_EVAL_CACHE["test_records"] = test_records_eval
    TEST_EVAL_CACHE["y_test"] = y_all[te_idx].tolist()
    TEST_EVAL_CACHE["test_probs"] = test_probs.tolist()

    if existing_count > 0:
        return

    # Seed products
    sku_map: Dict[str, Product] = {}
    for p in catalog:
        prod = Product(
            sku=p["sku"],
            name=p["name"],
            category=p["category"],
            sub_category=p["sub_category"],
            price=p["price"],
            size_chart_json=json.dumps(p["size_chart"]),
            fit_notes=p["fit_notes"],
            total_orders_count=p["total_orders"],
        )
        db.add(prod)
        sku_map[p["sku"]] = prod
    db.flush()

    # Seed customers
    cust_map: Dict[str, Customer] = {}
    for r in records:
        cid = r["customer_ext_id"]
        if cid not in cust_map:
            cust = Customer(
                external_id=cid,
                name_masked=r["customer_name"],
                tenure_days=r["tenure_days"],
                prior_order_count=r["prior_order_count"],
                prior_return_count=r["prior_return_count"],
                prior_return_rate=r["prior_return_rate"],
                segment=r["segment"],
            )
            db.add(cust)
            cust_map[cid] = cust
    db.flush()

    # Seed orders, return requests, and model predictions
    for i, r in enumerate(records):
        prod = sku_map[r["sku"]]
        cust = cust_map[r["customer_ext_id"]]
        order = Order(
            external_id=f"ORD-{50000 + i}",
            customer_id=cust.id,
            product_id=prod.id,
            order_value=r["order_value"],
            discount_used=r["discount_used"],
            discount_pct=r["discount_pct"],
            delivery_days=r["delivery_days"],
            payment_method=r["payment_method"],
            ordered_size=r["ordered_size"],
            order_date=r["created_at"],
        )
        db.add(order)
        db.flush()

        t_res = analyze_return_text(r["reason_text"])
        pred_out = MODEL_ENGINE.predict_one(
            order_value=r["order_value"],
            discount_pct=r["discount_pct"],
            delivery_days=r["delivery_days"],
            customer_tenure_days=r["tenure_days"],
            prior_return_rate=r["prior_return_rate"],
            prior_return_count=r["prior_return_count"],
            payment_method=r["payment_method"],
            reason_text=r["reason_text"],
            category=prod.category,
        )

        rr = ReturnRequest(
            request_code=r["request_code"],
            order_id=order.id,
            customer_id=cust.id,
            product_id=prod.id,
            reason_text=r["reason_text"],
            detected_language=t_res.detected_language,
            text_signals_json=json.dumps(t_res.to_dict()),
            is_demo=r["is_demo"],
            demo_scenario=r["demo_scenario"],
            ground_truth_label=r["ground_truth_label"],
            created_at=r["created_at"],
        )
        db.add(rr)
        db.flush()

        mp = ModelPrediction(
            return_request_id=rr.id,
            decision=pred_out.decision,
            risk_score=pred_out.risk_score,
            confidence_score=pred_out.confidence_score,
            calibrated_probability=pred_out.calibrated_probability,
            is_calibrated=pred_out.is_calibrated,
            predicted_grievance=pred_out.predicted_grievance,
            model_mode="demo_synthetic_ml",
            explanation_summary=pred_out.explanation_summary,
            structured_signals_json=json.dumps(pred_out.structured_signals),
            text_signals_json=json.dumps(pred_out.text_signals),
            risk_factors_json=json.dumps(pred_out.risk_factors),
            genuine_factors_json=json.dumps(pred_out.genuine_factors),
            recommended_checks_json=json.dumps(pred_out.recommended_checks),
            feature_contributions_json=json.dumps(pred_out.feature_contributions),
        )
        db.add(mp)

    eval_run = ModelEvaluationRun(
        split_name="test",
        dataset_source="RT-02 Synthetic Benchmark (30% Held-out Split)",
        sample_count=metrics["sample_count"],
        cost_ratio_fp_to_fn=settings.wrong_block_cost / settings.missed_fraud_cost,
        precision_abusive=metrics["precision_abusive"],
        recall_abusive=metrics["recall_abusive"],
        f1_abusive=round(
            2 * metrics["precision_abusive"] * metrics["recall_abusive"]
            / max(1e-6, metrics["precision_abusive"] + metrics["recall_abusive"]),
            4,
        ),
        fpr=metrics["fpr"],
        fnr=metrics["fnr"],
        raw_accuracy=metrics["raw_accuracy"],
        cost_weighted_accuracy=metrics["cost_weighted_accuracy"],
        total_cost=metrics["total_cost"],
        confusion_matrix_json=json.dumps(metrics["confusion_matrix"]),
        decision_distribution_json=json.dumps(metrics["decision_distribution"]),
        calibration_bins_json=json.dumps(metrics["calibration_bins"]),
        is_demo=True,
    )
    db.add(eval_run)
    db.add(
        AuditLog(
            entity_type="system",
            entity_id="MODEL-INIT",
            action="bootstrap_complete",
            actor="system",
            details_json=json.dumps({"records_seeded": len(records), "test_samples": metrics["sample_count"]}),
        )
    )
    db.commit()


def serialize_return_summary(rr: ReturnRequest) -> Dict:
    pred = rr.prediction
    latest_review = rr.reviews[0] if rr.reviews else None
    effective_decision = latest_review.final_human_decision if latest_review else (pred.decision if pred else "INSPECT")
    review_status = "Reviewed" if latest_review else "Pending AI"
    return {
        "id": rr.id,
        "request_code": rr.request_code,
        "order_id": rr.order.external_id,
        "customer_id": rr.customer.external_id,
        "customer_segment": rr.customer.segment,
        "tenure_days": rr.customer.tenure_days,
        "product_sku": rr.product.sku,
        "product_name": rr.product.name,
        "category": rr.product.category,
        "order_value": rr.order.order_value,
        "payment_method": rr.order.payment_method,
        "reason_text": rr.reason_text,
        "detected_language": rr.detected_language,
        "predicted_grievance": pred.predicted_grievance if pred else "unclear_or_other",
        "risk_score": pred.risk_score if pred else 0.0,
        "confidence_score": pred.confidence_score if pred else 0.0,
        "calibrated_probability": pred.calibrated_probability if pred else 0.0,
        "ai_decision": pred.decision if pred else "INSPECT",
        "decision": effective_decision,
        "review_status": review_status,
        "is_demo": rr.is_demo,
        "demo_scenario": rr.demo_scenario,
        "ground_truth_label": rr.ground_truth_label,
        "created_at": rr.created_at.isoformat() if rr.created_at else "",
    }


def load_filtered_returns(
    db: Session,
    date_range: Optional[str] = None,
    category: Optional[str] = None,
    decision: Optional[str] = None,
    reason: Optional[str] = None,
    tenure: Optional[str] = None,
    min_value: Optional[float] = None,
    max_value: Optional[float] = None,
) -> List[ReturnRequest]:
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

    from datetime import datetime, timedelta, timezone
    now = datetime.now(timezone.utc)
    cutoff = None
    if date_range == "7d":
        cutoff = now - timedelta(days=7)
    elif date_range == "14d":
        cutoff = now - timedelta(days=14)
    elif date_range == "30d":
        cutoff = now - timedelta(days=30)

    filtered: List[ReturnRequest] = []
    for rr in rows:
        if cutoff and rr.created_at:
            ca = rr.created_at if rr.created_at.tzinfo else rr.created_at.replace(tzinfo=timezone.utc)
            if ca < cutoff:
                continue
        if category and category != "ALL" and rr.product.category != category:
            continue
        eff_dec = rr.reviews[0].final_human_decision if rr.reviews else (rr.prediction.decision if rr.prediction else "INSPECT")
        if decision and decision != "ALL" and eff_dec != decision:
            continue
        if reason and reason != "ALL" and rr.prediction and rr.prediction.predicted_grievance != reason:
            continue
        if tenure == "new" and rr.customer.tenure_days > 30:
            continue
        if tenure == "established" and rr.customer.tenure_days <= 30:
            continue
        if min_value is not None and rr.order.order_value < min_value:
            continue
        if max_value is not None and rr.order.order_value > max_value:
            continue
        filtered.append(rr)
    return filtered
