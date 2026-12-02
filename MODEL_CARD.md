# Model Card — RETURNIQ (`v2.0-hybrid-logreg`)

- **Model Details:** Hybrid TF-IDF (word 1–2 n-grams + `char_wb` 3–5 n-grams) + 12 fairness-guarded structured/lexicon features, `LogisticRegression(class_weight={0: 1.5, 1: 1.0})` calibrated via 5-fold sigmoid `CalibratedClassifierCV`.
- **Artifact Location:** `backend/artifacts/returniq_model_v2.joblib` and `backend/artifacts/model_metadata.json`.
- **Intended Use:** Decision-support triage (`AUTO-APPROVE`, `INSPECT`, `ESCALATE`) for retail return operations with mandatory human-in-the-loop review before any customer restriction.
- **Fairness & Ethics:** Excludes customer language from risk weights; tempers prior return rate for new customers (`<=30` days, `<=1` prior return); text alone cannot trigger `ESCALATE`.
- **Adaptive Intelligence Challenge Readiness & Gap Analysis:**
  - *Ready:* Reproducible training script (`app/ml/train.py`), serialized model weights (`.joblib`), configuration/metadata (`model_metadata.json`), dataset documentation, and open-source MIT-compatible structure for Hugging Face / Kaggle release.
  - *Honest Gap:* `v2.0-hybrid-logreg` is a classical linear + TF-IDF model (~662 features), **not** a custom deep-learning/transformer architecture. If the Adaptive Intelligence Challenge specifically requires custom neural weights (e.g., fine-tuned multilingual DeBERTa/IndicBERT), we recommend fine-tuning a lightweight multilingual encoder on the official 60k RT-02 dataset as the next phase.
