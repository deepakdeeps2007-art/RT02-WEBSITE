from dataclasses import dataclass
from typing import Any, Dict, List, Optional, Tuple
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.calibration import CalibratedClassifierCV
from sklearn.metrics import (
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
    accuracy_score,
)

from ..config import settings
from .feature_engineering import FEATURE_LABELS, FEATURE_NAMES, extract_feature_vector
from .nlp_processor import TextAnalysisResult, analyze_return_text


@dataclass
class EvaluationMetrics:
    split_name: str
    dataset_source: str
    sample_count: int
    cost_ratio_fp_to_fn: float
    precision_abusive: float
    recall_abusive: float
    f1_abusive: float
    fpr: float
    fnr: float
    raw_accuracy: float
    cost_weighted_accuracy: float
    total_cost: float
    confusion_matrix: Dict[str, int]
    decision_distribution: Dict[str, int]
    calibration_bins: List[Dict[str, Any]]
    is_demo: bool = True


class ReturnIQDecisionEngine:
    """
    Cost-sensitive, explainable 3-way return decision engine.
    Uses a calibrated LogisticRegression trained on reproducible synthetic demo data
    when the official 60k dataset is not present in the workspace.
    Computes exact additive log-odds feature contributions (Shapley-exact for linear models).
    """

    def __init__(self) -> None:
        self.scaler = StandardScaler()
        self.base_lr = LogisticRegression(max_iter=1000, random_state=42)
        self.calibrated_model: Optional[CalibratedClassifierCV] = None
        self.model_mode = "demo_synthetic_ml"
        self.is_calibrated = True
        self.eval_runs: Dict[str, EvaluationMetrics] = {}
        self._train_synthetic_model()

    def _generate_synthetic_training_corpus(self, n_samples: int = 1200) -> Tuple[np.ndarray, np.ndarray, np.ndarray]:
        rng = np.random.default_rng(42)
        X_list: List[np.ndarray] = []
        y_list: List[int] = []
        groups_list: List[str] = []

        sample_texts_genuine_quality = [
            "zipper is broken and stitching came off on first check",
            "kapda phata hua aaya hai sleeve ke paas",
            "colour faded badly and stain on collar",
            "silai kharaab hai button toot gaya",
            "defective piece received with hole near pocket",
        ]
        sample_texts_genuine_fit = [
            "size is too tight on shoulders need larger size",
            "M size bahut chhota hai fitting sahi nahi",
            "waist is loose and length is too long",
            "runs small compared to size chart",
            "kamar se tight hai aur sleeves chhoti hai",
        ]
        sample_texts_wrong_item = [
            "received wrong colour ordered black got navy",
            "galat item bhej diya maine kurti order ki thi",
            "wrong size delivered ordered L got S",
            "different product inside packet",
        ]
        sample_texts_ambiguous = [
            "not good",
            "nahi chahiye",
            "return it",
            "ok not happy",
        ]
        sample_texts_high_scrutiny = [
            "empty box received nothing inside parcel",
            "dabba khali tha andar kuch nahi tha",
            "patthar nikla box mein",
            "party over returning item now tag missing",
            "already wore for function returning",
        ]

        for _ in range(n_samples):
            # True latent archetype: ~16% abusive, ~84% genuine
            is_abusive = int(rng.random() < 0.16)
            tenure = int(rng.integers(5, 720))
            order_value = float(np.round(rng.uniform(350, 7500), 0))
            payment = "COD" if rng.random() < 0.42 else rng.choice(["UPI", "Card", "NetBanking"])

            if is_abusive:
                prior_ret_count = int(rng.integers(3, 12))
                prior_ret_rate = float(np.clip(rng.normal(0.62, 0.15), 0.30, 0.95))
                discount_pct = float(rng.choice([0, 20, 40, 50, 60]))
                delivery_days = int(rng.integers(2, 6))
                if rng.random() < 0.65:
                    txt = str(rng.choice(sample_texts_high_scrutiny))
                else:
                    txt = str(rng.choice(sample_texts_ambiguous + sample_texts_genuine_fit))
            else:
                prior_ret_count = int(rng.integers(0, 4))
                prior_ret_rate = float(np.clip(rng.normal(0.14, 0.10), 0.0, 0.42))
                discount_pct = float(rng.choice([0, 10, 15, 25, 30]))
                delivery_days = int(rng.integers(2, 9))
                cat_pick = rng.random()
                if cat_pick < 0.36:
                    txt = str(rng.choice(sample_texts_genuine_quality))
                elif cat_pick < 0.72:
                    txt = str(rng.choice(sample_texts_genuine_fit))
                elif cat_pick < 0.90:
                    txt = str(rng.choice(sample_texts_wrong_item))
                else:
                    txt = str(rng.choice(sample_texts_ambiguous))

            text_res = analyze_return_text(txt)
            vec, _ = extract_feature_vector(
                order_value=order_value,
                discount_pct=discount_pct,
                delivery_days=delivery_days,
                customer_tenure_days=tenure,
                prior_return_rate=prior_ret_rate,
                prior_return_count=prior_ret_count,
                payment_method=str(payment),
                text_res=text_res,
            )
            X_list.append(vec)
            y_list.append(is_abusive)
            groups_list.append(text_res.detected_language)

        return np.vstack(X_list), np.array(y_list, dtype=np.int32), np.array(groups_list)

    def _compute_split_eval(
        self, split_name: str, X_scaled: np.ndarray, y_true: np.ndarray
    ) -> EvaluationMetrics:
        probs = self.calibrated_model.predict_proba(X_scaled)[:, 1]
        # Asymmetric cost matrix: 1 wrong block (FP) = 10 missed frauds (FN)
        fp_cost = settings.wrong_block_cost
        fn_cost = settings.missed_fraud_cost

        # Escalate threshold corresponds to high-confidence abusive risk
        escalate_thr = settings.escalate_threshold
        auto_thr = settings.auto_approve_threshold

        decisions = []
        y_pred_binary = []
        for p in probs:
            if p >= escalate_thr:
                decisions.append("ESCALATE")
                y_pred_binary.append(1)
            elif p <= auto_thr:
                decisions.append("AUTO-APPROVE")
                y_pred_binary.append(0)
            else:
                decisions.append("INSPECT")
                y_pred_binary.append(0)

        y_pred = np.array(y_pred_binary, dtype=np.int32)
        tn, fp, fn, tp = confusion_matrix(y_true, y_pred, labels=[0, 1]).ravel()

        total = len(y_true)
        fpr = float(fp / max(1, fp + tn))
        fnr = float(fn / max(1, fn + tp))
        raw_acc = float(accuracy_score(y_true, y_pred))

        # Cost-weighted accuracy: 1 - (actual_cost / max_possible_cost_or_baseline)
        actual_cost = float(fp * fp_cost + fn * fn_cost)
        # Weighted accuracy where genuine samples carry fp_cost and abusive carry fn_cost
        sample_weights = np.where(y_true == 0, fp_cost, fn_cost)
        cost_weighted_acc = float(accuracy_score(y_true, y_pred, sample_weight=sample_weights))

        # Calibration bins (5 bins)
        cal_bins = []
        edges = [0.0, 0.2, 0.4, 0.6, 0.8, 1.01]
        for i in range(5):
            mask = (probs >= edges[i]) & (probs < edges[i + 1])
            count = int(np.sum(mask))
            if count > 0:
                cal_bins.append(
                    {
                        "bin": f"{int(edges[i]*100)}-{int(min(100, edges[i+1]*100))}%",
                        "count": count,
                        "mean_predicted_prob": round(float(np.mean(probs[mask])), 4),
                        "observed_abusive_rate": round(float(np.mean(y_true[mask])), 4),
                    }
                )
            else:
                cal_bins.append(
                    {
                        "bin": f"{int(edges[i]*100)}-{int(min(100, edges[i+1]*100))}%",
                        "count": 0,
                        "mean_predicted_prob": 0.0,
                        "observed_abusive_rate": 0.0,
                    }
                )

        dist = {
            "AUTO-APPROVE": decisions.count("AUTO-APPROVE"),
            "INSPECT": decisions.count("INSPECT"),
            "ESCALATE": decisions.count("ESCALATE"),
        }

        return EvaluationMetrics(
            split_name=split_name,
            dataset_source="Synthetic Demo Corpus (seed=42, real 60k dataset not supplied)",
            sample_count=total,
            cost_ratio_fp_to_fn=fp_cost / max(0.1, fn_cost),
            precision_abusive=round(float(precision_score(y_true, y_pred, zero_division=0)), 4),
            recall_abusive=round(float(recall_score(y_true, y_pred, zero_division=0)), 4),
            f1_abusive=round(float(f1_score(y_true, y_pred, zero_division=0)), 4),
            fpr=round(fpr, 4),
            fnr=round(fnr, 4),
            raw_accuracy=round(raw_acc, 4),
            cost_weighted_accuracy=round(cost_weighted_acc, 4),
            total_cost=round(actual_cost, 2),
            confusion_matrix={"tn": int(tn), "fp": int(fp), "fn": int(fn), "tp": int(tp)},
            decision_distribution=dist,
            calibration_bins=cal_bins,
            is_demo=True,
        )

    def _train_synthetic_model(self) -> None:
        X, y, _ = self._generate_synthetic_training_corpus(1200)
        n_train = 720
        n_val = 240
        X_train, y_train = X[:n_train], y[:n_train]
        X_val, y_val = X[n_train : n_train + n_val], y[n_train : n_train + n_val]
        X_test, y_test = X[n_train + n_val :], y[n_train + n_val :]

        X_train_s = self.scaler.fit_transform(X_train)
        X_val_s = self.scaler.transform(X_val)
        X_test_s = self.scaler.transform(X_test)

        # Fit base logistic regression for exact feature attributions
        self.base_lr.fit(X_train_s, y_train)
        # Fit calibrated wrapper (Platt sigmoid scaling)
        self.calibrated_model = CalibratedClassifierCV(
            LogisticRegression(max_iter=1000, random_state=42),
            method="sigmoid",
            cv=3,
        )
        self.calibrated_model.fit(X_train_s, y_train)

        self.eval_runs["train"] = self._compute_split_eval("train", X_train_s, y_train)
        self.eval_runs["validation"] = self._compute_split_eval("validation", X_val_s, y_val)
        self.eval_runs["test"] = self._compute_split_eval("test", X_test_s, y_test)

    def analyze(
        self,
        order_value: float,
        product_category: str,
        discount_pct: float,
        delivery_days: int,
        payment_method: str,
        customer_tenure_days: int,
        prior_return_rate: float,
        prior_return_count: int,
        reason_text: str,
    ) -> Dict[str, Any]:
        text_res: TextAnalysisResult = analyze_return_text(reason_text)
        vec, feat_dict = extract_feature_vector(
            order_value=order_value,
            discount_pct=discount_pct,
            delivery_days=delivery_days,
            customer_tenure_days=customer_tenure_days,
            prior_return_rate=prior_return_rate,
            prior_return_count=prior_return_count,
            payment_method=payment_method,
            text_res=text_res,
        )
        vec_s = self.scaler.transform(vec.reshape(1, -1))
        cal_prob = float(self.calibrated_model.predict_proba(vec_s)[0, 1])
        risk_score = round(cal_prob * 100.0, 1)

        # Exact additive log-odds contributions from base_lr: w_i * x_scaled_i
        coefs = self.base_lr.coef_[0]
        x_s = vec_s[0]
        contributions = []
        for idx, name in enumerate(FEATURE_NAMES):
            contrib = float(coefs[idx] * x_s[idx])
            contributions.append(
                {
                    "feature": name,
                    "label": FEATURE_LABELS[name],
                    "raw_value": round(float(feat_dict[name]), 3),
                    "contribution_log_odds": round(contrib, 4),
                    "direction": "increases_risk" if contrib > 0.05 else ("supports_genuine" if contrib < -0.05 else "neutral"),
                }
            )
        contributions.sort(key=lambda c: abs(c["contribution_log_odds"]), reverse=True)

        # Cost-sensitive 3-way routing with ambiguity guardrail
        auto_thr = settings.auto_approve_threshold
        esc_thr = settings.escalate_threshold

        if text_res.is_short_or_ambiguous and cal_prob < esc_thr:
            decision = "INSPECT"
        elif cal_prob >= esc_thr:
            decision = "ESCALATE"
        elif cal_prob <= auto_thr and not text_res.is_short_or_ambiguous:
            decision = "AUTO-APPROVE"
        else:
            decision = "INSPECT"

        # Confidence score: reflects distance from decision boundaries & text clarity
        if decision == "AUTO-APPROVE":
            margin = (auto_thr - cal_prob) / max(0.01, auto_thr)
        elif decision == "ESCALATE":
            margin = (cal_prob - esc_thr) / max(0.01, 1.0 - esc_thr)
        else:
            # In inspect zone, confidence is moderate and lower if ambiguous
            margin = 0.45 if not text_res.is_short_or_ambiguous else 0.25

        raw_conf = 55.0 + 42.0 * float(np.clip(margin, 0.0, 1.0))
        if text_res.is_short_or_ambiguous:
            raw_conf = min(raw_conf, 64.0)
        confidence_score = round(float(np.clip(raw_conf, 35.0, 97.0)), 1)

        # Build structured & human-readable signals
        structured_signals: List[str] = []
        risk_factors: List[str] = []
        genuine_factors: List[str] = []
        recommended_checks: List[str] = []

        if prior_return_count >= 4 and prior_return_rate >= 0.45:
            msg = f"High prior return velocity ({prior_return_count} prior returns, {prior_return_rate*100:.0f}% return rate)"
            structured_signals.append(msg)
            risk_factors.append(msg)
        elif prior_return_count <= 1:
            msg = f"Low prior return history ({prior_return_count} prior returns)"
            structured_signals.append(msg)
            genuine_factors.append(msg)

        if customer_tenure_days <= 30:
            structured_signals.append(f"New customer ({customer_tenure_days} days tenure) — protected from unfair tenure penalty")
        else:
            structured_signals.append(f"Customer tenure: {customer_tenure_days} days")

        if payment_method.upper() == "COD" and order_value >= 3500:
            msg = f"High-value COD order (₹{order_value:,.0f})"
            structured_signals.append(msg)
            risk_factors.append(msg)
        else:
            structured_signals.append(f"Order value ₹{order_value:,.0f} via {payment_method} ({product_category})")

        if discount_pct >= 45:
            msg = f"Heavy discount applied ({discount_pct:.0f}%)"
            structured_signals.append(msg)
            risk_factors.append(msg)

        if text_res.quality_score > 0:
            genuine_factors.append(f"Quality defect indicators in text: {', '.join(text_res.matched_quality_terms[:3])}")
        if text_res.fit_score > 0:
            genuine_factors.append(f"Sizing/fit indicators in text: {', '.join(text_res.matched_fit_terms[:3])}")
        if text_res.wrong_item_score > 0:
            genuine_factors.append(f"Wrong-item indicators in text: {', '.join(text_res.matched_wrong_item_terms[:3])}")
        if text_res.claim_risk_signal_score > 0:
            risk_factors.append(f"High-scrutiny claim terms: {', '.join(text_res.matched_claim_risk_terms[:3])}")
        if text_res.is_short_or_ambiguous:
            risk_factors.append("Return reason is short or ambiguous; insufficient detail for instant auto-approval")

        # Recommended next action & checks
        if decision == "AUTO-APPROVE":
            recommended_action = "Auto-approve return and initiate standard pickup/refund."
            recommended_checks = ["Standard warehouse intake scan on arrival."]
        elif decision == "INSPECT":
            recommended_action = "Route to light verification / request clarification before final refund."
            recommended_checks = [
                "Verify tag & packaging condition at pickup or warehouse.",
                "Politely request brief clarification if reason text was ambiguous.",
            ]
            if text_res.fit_score > 0:
                recommended_checks.append("Offer size exchange option before refund.")
        else:
            recommended_action = "Escalate to human specialist for evidence review before blocking or refunding."
            recommended_checks = [
                "Cross-check warehouse dispatch weight & packing scan.",
                "Review customer's last 3–5 return items and categories.",
                "Do not accuse customer automatically; verify physical item on return.",
            ]

        # Human-readable summary
        if decision == "AUTO-APPROVE":
            summary = (
                f"Recommended AUTO-APPROVE (Risk {risk_score}/100, Confidence {confidence_score}%). "
                f"Detected {text_res.predicted_grievance.replace('_', ' ')} in {text_res.detected_language} text "
                f"with low historical risk signals. Asymmetric cost policy (10:1) favours protecting genuine customer experience."
            )
        elif decision == "INSPECT":
            summary = (
                f"Recommended INSPECT (Risk {risk_score}/100, Confidence {confidence_score}%). "
                f"Signals are mixed or description is brief/ambiguous ({text_res.detected_language}). "
                f"Routing to inspection avoids falsely blocking a potentially genuine customer."
            )
        else:
            summary = (
                f"Recommended ESCALATE (Risk {risk_score}/100, Confidence {confidence_score}%). "
                f"Multiple converging signals warrant human review, not automatic fraud accusation. "
                f"Reviewer should inspect dispatch/return history before taking action."
            )

        return {
            "decision": decision,
            "risk_score": risk_score,
            "confidence_score": confidence_score,
            "calibrated_probability": round(cal_prob, 4),
            "is_calibrated": self.is_calibrated,
            "model_mode": self.model_mode,
            "predicted_grievance": text_res.predicted_grievance,
            "detected_language": text_res.detected_language,
            "fit_direction": text_res.fit_direction,
            "explanation_summary": summary,
            "recommended_action": recommended_action,
            "structured_signals": structured_signals,
            "text_signals": text_res.detected_signals,
            "risk_factors": risk_factors,
            "genuine_factors": genuine_factors,
            "recommended_checks": recommended_checks,
            "feature_contributions": contributions[:8],
            "text_analysis": text_res.to_dict(),
        }


decision_engine = ReturnIQDecisionEngine()
