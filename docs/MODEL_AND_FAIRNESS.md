# Model Methodology, Cost Policy & Responsible AI

## 1. Cost-Sensitive Three-Way Routing

In retail returns, **falsely blocking a genuine customer** (`False Positive`) is far more damaging than **missing a single abusive return** (`False Negative`). Following ZENITH'26 RT-02:

$$\text{Cost}(\text{Wrong Block}) \approx 10 \times \text{Cost}(\text{Missed Fraud})$$

To respect this asymmetric cost:
- **AUTO-APPROVE** (`p <= 0.22` and text is clear): Instant approval for genuine quality, fit, or wrong-item grievances with low historical risk.
- **INSPECT** (`0.22 < p < 0.58` or ambiguous/short text): Routes uncertain or conflicting cases to light verification rather than risking a false accusation.
- **ESCALATE** (`p >= 0.58`): Converging high-risk signals routed to human specialist review. **Escalation is never an automatic fraud conviction.**

## 2. Calibrated Probability vs. Risk Score vs. Confidence

- **Calibrated Probability (`0.0–1.0`)**: Output of `CalibratedClassifierCV` (Platt sigmoid scaling) trained on the reproducible synthetic corpus (`seed=42`). Clearly labeled `demo_synthetic_ml`.
- **Risk Score (`0–100`)**: Scaled representation of the calibrated probability.
- **Model Confidence (`35–97%`)**: Reflects distance from routing thresholds and text clarity (capped at `64%` when customer text is short/ambiguous).

## 3. Multilingual & Noisy Text Pipeline

`backend/app/ml/nlp_processor.py` normalizes English, Hinglish, and transliterated Hindi (e.g., *kapda phata*, *silai kharaab*, *size chhota*, *galat item*, *dabba khali*) and applies `difflib` fuzzy matching (`cutoff=0.84`) for common spelling mistakes (`damged`, `phataa`, `chhota`, etc.).

## 4. Fairness & Responsible AI Guardrails

- **No Language Penalty**: Customer language (`English` vs. `Hinglish / Transliterated Hindi`) is **excluded** from model input features.
- **New Customer Protection**: For customers with `tenure_days <= 30` and `prior_return_count <= 1`, `prior_return_rate` is tempered (`<= 0.20`) so a first-time returner is not treated like a serial returner.
- **No Single-Signal Accusation**: High order value, COD, or high return rate alone cannot convict a customer.
- **Known Limitations**:
  - The official 60,000-row ZENITH'26 dataset was not present in the workspace; all metrics are computed on reproducible synthetic demo splits (`seed=42`).
  - Transliterated regional languages beyond Hinglish/Hindi require expanded lexicons.
