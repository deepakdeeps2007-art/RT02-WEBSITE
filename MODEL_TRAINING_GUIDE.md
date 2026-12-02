# Model Training Guide (`MODEL_TRAINING_GUIDE.md`)

## 1. Reproducible Training Command
```powershell
cd backend
py -m app.ml.train
```

## 2. Pipeline Steps (`backend/app/ml/train.py`)
1. **Dataset Preparation:** Generates and deduplicates 1,000 synthetic RT-02 records (`seed=42`), saving `backend/artifacts/dataset_v1_synthetic.csv`.
2. **Stratified Split:** Splits data into **60% Train (`n=600`)**, **15% Validation (`n=150`)**, and **25% Held-Out Test (`n=250`)** with zero target leakage.
3. **Feature Pipeline:**
   - **Structured Features (12):** `order_value_log`, `discount_pct_norm`, `delivery_days_norm`, `prior_return_rate` (tenure-tempered for `<=30d` new customers), `prior_return_count_norm`, `is_high_return_velocity`, `is_cod_high_value`, and 5 NLP-derived grievance/ambiguity scalars.
   - **TF-IDF Features:** `TfidfVectorizer(ngram_range=(1,2), max_features=300)` + `TfidfVectorizer(analyzer='char_wb', ngram_range=(3,5), max_features=350)`.
4. **Model Comparison & Selection:** Trains and evaluates Rule Baseline, V1 Structured LR, V2 Hybrid TF-IDF+Structured LR, and V2b Hybrid TF-IDF+Structured LinearSVC (all Platt-calibrated via 5-fold `CalibratedClassifierCV`).
5. **Artifact Export:** Saves `backend/artifacts/returniq_model_v2.joblib` and `backend/artifacts/model_metadata.json`.
