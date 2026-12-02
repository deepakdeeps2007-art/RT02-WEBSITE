from dataclasses import dataclass, asdict
from pathlib import Path
from typing import Dict, List, Optional
import joblib
import numpy as np
from scipy.sparse import hstack
from sklearn.calibration import CalibratedClassifierCV
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.svm import LinearSVC

from ..config import settings
from .feature_engineering import FEATURE_LABELS, FEATURE_NAMES, extract_feature_vector
from .nlp_processor import TextAnalysisResult, analyze_return_text


@dataclass
class PredictionOutput:
    decision: str  # AUTO-APPROVE | INSPECT | ESCALATE
    risk_score: float  # 0 - 100
    confidence_score: float  # 0 - 100
    calibrated_probability: float  # 0 - 1
    is_calibrated: bool
    model_version: str
    predicted_grievance: str
    explanation_summary: str
    structured_signals: List[str]
    text_signals: List[str]
    risk_factors: List[str]
    genuine_factors: List[str]
    recommended_checks: List[str]
    feature_contributions: List[Dict]
    limitations_warnings: List[str]
    suggested_resolution_message: str

    def to_dict(self) -> Dict:
        return asdict(self)


class ReturnIQModelEngine:
    """
    Hybrid TF-IDF (word + character n-grams) + Structured/Fairness-Guarded ML Engine.
    Supports both LogisticRegression (default) and LinearSVC with Platt (sigmoid) calibration.
    Routes requests into AUTO-APPROVE, INSPECT, or ESCALATE under a 10:1 wrong-block cost policy.
    """

    def __init__(self, model_type: str = "hybrid_logreg", model_version: str = "v2.0-hybrid-tfidf") -> None:
        self.model_type = model_type
        self.model_version = model_version
        self.scaler = StandardScaler()
        self.word_tfidf = TfidfVectorizer(
            ngram_range=(1, 2),
            max_features=300,
            min_df=2,
            sublinear_tf=True,
        )
        self.char_tfidf = TfidfVectorizer(
            analyzer="char_wb",
            ngram_range=(3, 5),
            max_features=350,
            min_df=2,
            sublinear_tf=True,
        )
        if model_type == "hybrid_linearsvc":
            self.base_clf = LinearSVC(
                C=0.6,
                class_weight={0: 1.5, 1: 1.0},
                random_state=42,
            )
        else:
            self.base_clf = LogisticRegression(
                C=1.0,
                class_weight={0: 1.5, 1: 1.0},  # protect genuine customers (class 0)
                max_iter=1000,
                random_state=42,
            )
        self.calibrated_clf: Optional[CalibratedClassifierCV] = None
        self.is_trained: bool = False
        self.is_calibrated: bool = False
        self.feature_means: Optional[np.ndarray] = None
        self.feature_stds: Optional[np.ndarray] = None

    def _transform_hybrid(self, X_struct: np.ndarray, norm_texts: List[str], fit: bool = False):
        if fit:
            X_s = self.scaler.fit_transform(X_struct)
            X_w = self.word_tfidf.fit_transform(norm_texts)
            X_c = self.char_tfidf.fit_transform(norm_texts)
        else:
            X_s = self.scaler.transform(X_struct)
            X_w = self.word_tfidf.transform(norm_texts)
            X_c = self.char_tfidf.transform(norm_texts)
        return hstack([X_s, X_w, X_c]).tocsr(), X_s

    def fit(self, X_struct: np.ndarray, norm_texts: List[str], y: np.ndarray) -> Dict[str, int]:
        """Train and Platt-calibrate on training split only (prevents target leakage)."""
        X_hybrid, _ = self._transform_hybrid(X_struct, norm_texts, fit=True)
        self.base_clf.fit(X_hybrid, y)

        self.calibrated_clf = CalibratedClassifierCV(
            self.base_clf, method="sigmoid", cv=5
        )
        self.calibrated_clf.fit(X_hybrid, y)

        self.feature_means = np.mean(X_struct, axis=0)
        self.feature_stds = np.std(X_struct, axis=0) + 1e-6
        self.is_trained = True
        self.is_calibrated = True
        return {"train_samples": len(y)}

    def predict_proba_batch(self, X_struct: np.ndarray, norm_texts: List[str]) -> np.ndarray:
        if not self.is_trained or self.calibrated_clf is None:
            raise RuntimeError("Model engine must be trained before inference.")
        X_hybrid, _ = self._transform_hybrid(X_struct, norm_texts, fit=False)
        return self.calibrated_clf.predict_proba(X_hybrid)[:, 1]

    def save_artifacts(self, artifact_path: Path) -> None:
        artifact_path.parent.mkdir(parents=True, exist_ok=True)
        joblib.dump(self, artifact_path)

    @classmethod
    def load_artifacts(cls, artifact_path: Path) -> "ReturnIQModelEngine":
        return joblib.load(artifact_path)

    def route_decision(
        self,
        prob: float,
        text_res: TextAnalysisResult,
        prior_return_count: int,
        prior_return_rate: float,
        approve_threshold: Optional[float] = None,
        escalate_threshold: Optional[float] = None,
    ) -> str:
        t_app = approve_threshold if approve_threshold is not None else settings.auto_approve_threshold
        t_esc = escalate_threshold if escalate_threshold is not None else settings.escalate_threshold

        # Guardrail: text alone cannot escalate without corroborating behavioural signals
        has_behavioural_corroboration = (prior_return_count >= 3 and prior_return_rate >= 0.35) or (
            prior_return_count >= 5
        )
        if prob >= t_esc:
            if not has_behavioural_corroboration:
                return "INSPECT"
            return "ESCALATE"
        if prob <= t_app and not text_res.is_short_or_ambiguous:
            return "AUTO-APPROVE"
        return "INSPECT"

    def predict_one(
        self,
        order_value: float,
        discount_pct: float,
        delivery_days: int,
        customer_tenure_days: int,
        prior_return_rate: float,
        prior_return_count: int,
        payment_method: str,
        reason_text: str,
        category: str = "Apparel",
        approve_threshold: Optional[float] = None,
        escalate_threshold: Optional[float] = None,
    ) -> PredictionOutput:
        text_res = analyze_return_text(reason_text)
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

        X_hybrid, X_scaled = self._transform_hybrid(
            vec.reshape(1, -1), [text_res.normalized_text], fit=False
        )
        prob = float(self.calibrated_clf.predict_proba(X_hybrid)[0, 1]) if self.is_trained else 0.25
        risk_score = round(prob * 100.0, 1)

        distance_from_uncertain = abs(prob - 0.40) / 0.60
        confidence_score = round(float(np.clip(55.0 + distance_from_uncertain * 42.0, 40.0, 97.0)), 1)
        if text_res.is_short_or_ambiguous:
            confidence_score = min(confidence_score, 64.0)

        decision = self.route_decision(
            prob=prob,
            text_res=text_res,
            prior_return_count=prior_return_count,
            prior_return_rate=prior_return_rate,
            approve_threshold=approve_threshold,
            escalate_threshold=escalate_threshold,
        )

        # Structured feature contributions (exact linear log-odds on structured block)
        coefs = self.base_clf.coef_[0][: len(FEATURE_NAMES)]
        raw_contribs = X_scaled[0] * coefs
        contributions: List[Dict] = []
        for idx, name in enumerate(FEATURE_NAMES):
            c_val = float(raw_contribs[idx])
            contributions.append(
                {
                    "feature": name,
                    "label": FEATURE_LABELS[name],
                    "value": round(float(feat_dict[name]), 3),
                    "contribution": round(c_val, 3),
                    "direction": "increases_risk" if c_val > 0.05 else ("supports_genuine" if c_val < -0.05 else "neutral"),
                }
            )
        contributions.sort(key=lambda x: abs(x["contribution"]), reverse=True)

        structured_signals: List[str] = []
        risk_factors: List[str] = []
        genuine_factors: List[str] = []

        if prior_return_count >= 4 and prior_return_rate >= 0.45:
            structured_signals.append(
                f"Elevated return history ({prior_return_count} prior returns, {prior_return_rate*100:.0f}% rate)"
            )
            risk_factors.append(
                f"Customer has {prior_return_count} prior returns ({prior_return_rate*100:.0f}% historical return rate)"
            )
        elif prior_return_count <= 1:
            structured_signals.append("Low historical return count (first-time or occasional returner)")
            genuine_factors.append("No pattern of repeated returns in customer history")

        if customer_tenure_days <= 30:
            structured_signals.append(f"New customer ({customer_tenure_days} days tenure) — fairness guardrail active")
            genuine_factors.append("New-customer status is not treated as an indicator of abuse")
        else:
            structured_signals.append(f"Established customer ({customer_tenure_days} days tenure)")

        if payment_method.upper() == "COD" and order_value >= 3500:
            structured_signals.append(f"High-value COD order (₹{order_value:,.0f})")
            risk_factors.append(f"High-value Cash-on-Delivery order (₹{order_value:,.0f})")
        else:
            structured_signals.append(f"{payment_method} payment, order value ₹{order_value:,.0f}")

        if discount_pct >= 35:
            structured_signals.append(f"Deep discount applied ({discount_pct:.0f}%)")

        if text_res.quality_score > 0:
            genuine_factors.append(
                f"Specific quality defect terms in explanation ({', '.join(text_res.matched_quality_terms[:3])})"
            )
        if text_res.fit_score > 0:
            genuine_factors.append(
                f"Clear sizing/fit feedback ({', '.join(text_res.matched_fit_terms[:3])})"
            )
        if text_res.wrong_item_score > 0:
            genuine_factors.append(
                f"Wrong item/variant reported ({', '.join(text_res.matched_wrong_item_terms[:3])})"
            )
        if text_res.claim_risk_signal_score > 0:
            risk_factors.append(
                f"High-scrutiny claim terms ({', '.join(text_res.matched_claim_risk_terms[:3])})"
            )
        if text_res.is_short_or_ambiguous:
            risk_factors.append("Explanation is brief or lacks specific product detail")

        if not genuine_factors:
            genuine_factors.append("No single signal establishes fraud; human verification protects customer trust")

        if decision == "AUTO-APPROVE":
            explanation_summary = (
                f"Auto-approved (calibrated risk {prob*100:.1f}%): Explanation aligns with a genuine "
                f"{text_res.predicted_grievance.replace('_', ' ')} grievance and customer history shows low abuse risk."
            )
        elif decision == "ESCALATE":
            explanation_summary = (
                f"Escalated for specialist review (calibrated risk {prob*100:.1f}%): Multiple corroborating "
                f"behavioural and claim signals warrant verification. No automated customer block is applied."
            )
        else:
            explanation_summary = (
                f"Inspection recommended (calibrated risk {prob*100:.1f}%): Signals are mixed or the explanation "
                f"needs additional verification. No single signal establishes fraud."
            )

        if decision == "AUTO-APPROVE":
            recommended_checks = [
                "Issue standard prepaid/UPI refund upon pickup scan",
                "Log grievance category for product quality/size-chart analytics",
            ]
        elif decision == "INSPECT":
            recommended_checks = [
                "Verify returned item condition at warehouse intake",
                "Request brief clarification if explanation is ambiguous",
                "Check if product SKU has elevated fit/quality return rates",
            ]
        else:
            recommended_checks = [
                "Perform physical package weight & serial/tag inspection at hub",
                "Review customer's last 5 return reasons for duplicate templates",
                "Require human analyst sign-off before any account restriction",
            ]

        limitations_warnings: List[str] = [
            "No product images are available in RT-02; visual defect verification is not possible.",
            "Customer text alone cannot establish fraud.",
        ]
        if text_res.is_short_or_ambiguous:
            limitations_warnings.append("Short or ambiguous text lowers model confidence; human review advised.")
        if self.feature_means is not None and self.feature_stds is not None:
            z_scores = np.abs((vec - self.feature_means) / self.feature_stds)
            if float(np.max(z_scores)) > 3.5:
                limitations_warnings.append("Input contains values outside the typical training distribution.")

        if decision == "AUTO-APPROVE":
            if text_res.predicted_grievance == "genuine_fit":
                msg = (
                    "We're sorry the fit wasn't quite right! Your return has been approved and our courier "
                    "will pick it up at no extra cost. You can also check our updated size guide for an instant exchange."
                )
            elif text_res.predicted_grievance == "genuine_wrong_item":
                msg = (
                    "We sincerely apologize for sending the wrong item. Your return is approved immediately, "
                    "and your full refund will be processed as soon as the pickup is completed."
                )
            else:
                msg = (
                    "Thank you for letting us know about the product issue. Your return has been approved, "
                    "and a free pickup has been scheduled with a full refund."
                )
        elif decision == "INSPECT":
            msg = (
                "Thank you for submitting your return request. Our support team is doing a quick verification "
                "of your order details and will update your pickup & refund status shortly."
            )
        else:
            msg = (
                "Your return request has been routed to our specialist review team for standard verification "
                "before refund processing. A team member will follow up with you within 24 hours."
            )

        return PredictionOutput(
            decision=decision,
            risk_score=risk_score,
            confidence_score=confidence_score,
            calibrated_probability=round(prob, 4),
            is_calibrated=self.is_calibrated,
            model_version=self.model_version,
            predicted_grievance=text_res.predicted_grievance,
            explanation_summary=explanation_summary,
            structured_signals=structured_signals,
            text_signals=text_res.detected_signals,
            risk_factors=risk_factors,
            genuine_factors=genuine_factors,
            recommended_checks=recommended_checks,
            feature_contributions=contributions[:6],
            limitations_warnings=limitations_warnings,
            suggested_resolution_message=msg,
        )
