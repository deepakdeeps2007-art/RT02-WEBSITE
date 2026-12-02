from typing import Dict, List, Tuple
import numpy as np

from .nlp_processor import TextAnalysisResult


FEATURE_NAMES: List[str] = [
    "order_value_log",
    "discount_pct_norm",
    "delivery_days_norm",
    "prior_return_rate",
    "prior_return_count_norm",
    "is_high_return_velocity",
    "is_cod_high_value",
    "text_quality_signal",
    "text_fit_signal",
    "text_wrong_item_signal",
    "text_claim_risk_signal",
    "text_is_ambiguous",
]

FEATURE_LABELS: Dict[str, str] = {
    "order_value_log": "Order value (log-scaled)",
    "discount_pct_norm": "Discount percentage used",
    "delivery_days_norm": "Delivery time (days)",
    "prior_return_rate": "Historical customer return rate",
    "prior_return_count_norm": "Prior return count",
    "is_high_return_velocity": "Elevated recent return pattern",
    "is_cod_high_value": "High-value COD order combination",
    "text_quality_signal": "Quality defect language in reason",
    "text_fit_signal": "Sizing/fit language in reason",
    "text_wrong_item_signal": "Wrong-item language in reason",
    "text_claim_risk_signal": "High-scrutiny claim terms (e.g., empty box/event)",
    "text_is_ambiguous": "Short or unclear grievance text",
}


def extract_feature_vector(
    order_value: float,
    discount_pct: float,
    delivery_days: int,
    customer_tenure_days: int,
    prior_return_rate: float,
    prior_return_count: int,
    payment_method: str,
    text_res: TextAnalysisResult,
) -> Tuple[np.ndarray, Dict[str, float]]:
    """
    Build model input features.
    Fairness guardrail:
    - Does NOT include customer language (Hinglish/Hindi) as a risk feature.
    - Does NOT penalize new customers (low tenure) or low-value orders directly.
      Instead, prior_return_rate is tempered by tenure/count so a 1st-time returner
      with 1 order isn't treated like a serial returner.
    """
    ov_log = float(np.log1p(max(0.0, order_value)) / 10.0)
    disc_norm = float(np.clip(discount_pct / 100.0, 0.0, 1.0))
    deliv_norm = float(np.clip(delivery_days / 14.0, 0.0, 1.0))

    # Temper return rate for very new customers with <= 1 prior return
    effective_rate = float(np.clip(prior_return_rate, 0.0, 1.0))
    if customer_tenure_days <= 30 and prior_return_count <= 1:
        effective_rate = min(effective_rate, 0.20)

    ret_count_norm = float(np.clip(prior_return_count / 10.0, 0.0, 1.0))
    high_velocity = 1.0 if (prior_return_count >= 4 and effective_rate >= 0.45) else 0.0
    cod_high_val = 1.0 if (payment_method.upper() == "COD" and order_value >= 3500) else 0.0

    feat_dict = {
        "order_value_log": ov_log,
        "discount_pct_norm": disc_norm,
        "delivery_days_norm": deliv_norm,
        "prior_return_rate": effective_rate,
        "prior_return_count_norm": ret_count_norm,
        "is_high_return_velocity": high_velocity,
        "is_cod_high_value": cod_high_val,
        "text_quality_signal": text_res.quality_score,
        "text_fit_signal": text_res.fit_score,
        "text_wrong_item_signal": text_res.wrong_item_score,
        "text_claim_risk_signal": text_res.claim_risk_signal_score,
        "text_is_ambiguous": 1.0 if text_res.is_short_or_ambiguous else 0.0,
    }
    vec = np.array([feat_dict[name] for name in FEATURE_NAMES], dtype=np.float64)
    return vec, feat_dict
