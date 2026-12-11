import sys
from pathlib import Path
import numpy as np
import pandas as pd

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from app.ml.official_pipeline import (  # noqa: E402
    OfficialReturnModel,
    OFFICIAL_DATA_DIR,
    build_causal_features,
    compute_top5_size_chart,
    generate_justification,
)


def test_causal_features_no_future_leakage():
    """Altering a future row must NEVER change causal features of an earlier row."""
    train = pd.DataFrame([
        {
            "return_id": "RET-1", "order_id": "O1", "customer_id": "CUS-1", "product_id": "PRD-1",
            "category": "Women Ethnic", "sub_category": "kurta", "size_ordered": "M",
            "order_date": "2026-01-01", "delivery_date": "2026-01-04", "return_request_date": "2026-01-06",
            "delivery_days": 3, "days_since_delivery": 2, "order_value_inr": 1200, "item_price_inr": 1200,
            "discount_pct": 0, "items_in_order": 1, "payment_method": "UPI", "fulfilment_centre": "FC-1",
            "customer_tenure_days": 100, "prior_orders_count": 2, "prior_return_rate": 0.0,
            "customer_reason": "size too small", "label": "genuine_fit_issue",
        },
        {
            "return_id": "RET-2", "order_id": "O2", "customer_id": "CUS-1", "product_id": "PRD-1",
            "category": "Women Ethnic", "sub_category": "kurta", "size_ordered": "M",
            "order_date": "2026-02-01", "delivery_date": "2026-02-04", "return_request_date": "2026-02-06",
            "delivery_days": 3, "days_since_delivery": 2, "order_value_inr": 1500, "item_price_inr": 1500,
            "discount_pct": 10, "items_in_order": 1, "payment_method": "COD", "fulfilment_centre": "FC-1",
            "customer_tenure_days": 131, "prior_orders_count": 3, "prior_return_rate": 0.333,
            "customer_reason": "empty box nothing inside", "label": "abusive",
        },
    ])
    test = train.iloc[1:].drop(columns=["label"]).copy()
    test["return_id"] = "RET-3"
    test["return_request_date"] = "2026-07-05"
    products = pd.DataFrame([{
        "product_id": "PRD-1", "brand": "B", "price_inr": 1500, "available_sizes": "S|M|L",
        "size_chart_id": "SC-1", "fabric": "cotton", "fit_type": "straight", "gender": "women",
    }])
    sc = pd.DataFrame([{"size_chart_id": "SC-1", "size": "M", "chest_cm": 96.0, "waist_cm": 86.0, "foot_length_cm": np.nan}])
    cust = pd.DataFrame([{"customer_id": "CUS-1", "city_tier": 1}])

    tr1, _ = build_causal_features(train, test, products, sc, cust)
    test_mut = test.copy()
    test_mut["order_value_inr"] = 99999
    test_mut["customer_reason"] = "empty box khali dabba"
    tr2, _ = build_causal_features(train, test_mut, products, sc, cust)

    row1_a = tr1[tr1["return_id"] == "RET-1"].iloc[0]
    row1_b = tr2[tr2["return_id"] == "RET-1"].iloc[0]
    assert row1_a["cust_returns_before"] == 0
    assert row1_a["cust_avg_ov_before"] == row1_b["cust_avg_ov_before"]
    assert row1_a["cust_empty_claims_before"] == row1_b["cust_empty_claims_before"]


def test_decision_boundaries_and_submission_files():
    model = OfficialReturnModel()
    decs = model.decide(np.array([0.10, 0.65, 0.96]))
    assert list(decs) == ["auto_approve", "inspect", "escalate"]

    sub_dir = Path(__file__).resolve().parents[2] / "submission"
    preds = pd.read_csv(sub_dir / "R2_predictions.csv")
    top5 = pd.read_csv(sub_dir / "R2_size_chart_top5.csv")
    assert len(preds) == 16932
    assert set(preds["decision"].unique()).issubset({"auto_approve", "inspect", "escalate"})
    assert (preds["confidence"] >= 0).all() and (preds["confidence"] <= 1).all()
    assert (preds["justification"].str.len() > 10).all()
    assert len(top5) == 5 and top5["product_id"].nunique() == 5
