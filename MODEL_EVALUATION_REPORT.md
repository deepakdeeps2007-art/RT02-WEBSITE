# Model Evaluation Report (`MODEL_EVALUATION_REPORT.md`)

**Evaluation Scope:** Held-out synthetic test split (`n=250`, stratified 25% of 1,000 synthetic records, `seed=42`).  
**Important Notice:** These are **synthetic-data evaluation results**, not real-world retailer metrics or results on the official 60,000-record RT-02 dataset.

---

## 1. Model Comparison on Held-Out Test Split (`n=250`)

| Model | Cost-Weighted Acc | Raw Acc | FPR (Wrong Block) | Abusive Prec | Abusive Recall | Recall w/ Inspect | Macro F1 | ROC-AUC | PR-AUC | Brier |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Rule Baseline** | 0.9941 | 0.9480 | 0.0000 | 1.0000 | 0.6286 | 0.6286 | 0.8713 | 0.8143 | 0.6806 | 0.0562 |
| **V1 Structured LR** | 0.9961 | 0.8560 | 0.0000 | 1.0000 | 0.8857 | 0.9714 | 0.9651 | 1.0000 | 1.0000 | 0.0103 |
| **V2 Hybrid TF-IDF + LR (Selected)** | **0.9961** | **0.8560** | **0.0000** | **1.0000** | **0.8857** | **0.9714** | **0.9651** | **1.0000** | **1.0000** | **0.0107** |
| **V2b Hybrid TF-IDF + LinearSVC** | 0.9961 | 0.8560 | 0.0000 | 1.0000 | 0.8857 | 0.9714 | 0.9651 | 1.0000 | 1.0000 | 0.0112 |

*Note:* V2 Hybrid TF-IDF + Structured LogisticRegression (`v2.0-hybrid-logreg`) improves abusive-return recall from **62.86%** (Rule Baseline) to **88.57%** strict / **97.14%** including `INSPECT`, while maintaining **0.0% FPR** under the `10:1` wrong-block cost policy.

---

## 2. Language-Segmented Evaluation (`v2.0-hybrid-logreg`, `n=250`)

| Language Group | Samples | Cost-Weighted Acc | Raw Acc | FPR | Abusive Recall | Recall w/ Inspect | Macro F1 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **English** | 146 | 0.9950 | 0.8082 | 0.0000 | 0.9500 | 0.9500 | 0.9852 |
| **Hinglish / Transliterated Hindi** | 92 | 0.9972 | 0.9130 | 0.0000 | 0.8000 | 1.0000 | 0.9349 |
| **Mixed English-Hinglish** | 12 | 1.0000 | 1.0000 | 0.0000 | N/A (0 abusive) | N/A | 1.0000 |

---

## 3. Limitations
- Synthetic data has cleaner signal separation than live retail traffic (resulting in `ROC-AUC = 1.0`).
- `Mixed English-Hinglish` has only `n=12` test samples (and 0 abusive cases in that subgroup).
- `Low-Value (<Rs 800)` subgroup has `n < 50` in the test split, triggering an automatic insufficient-sample-size warning in `/api/fairness`.
