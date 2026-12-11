# Fairness Audit Report (`FAIRNESS_AUDIT.md`)

**Evaluation Split:** Official Chronological Validation (`2026-04-01` → `2026-06-30`, `n=14,062`, `13,025` genuine rows)  
**Scorer:** Official `evaluate.py` (`FAIRNESS_PRIOR_FLAGS_PER_100 = 1`, `FAIRNESS_RATIO_SPAN = 1.0`)

## 1. Official Pairwise Fairness Results (`v3.0-official-hybrid`)
| Fairness Comparison | Group A Flagged (Smoothed) | Group B Flagged (Smoothed) | Disparity Ratio (95% CI) | Pair Score |
| :--- | :---: | :---: | :---: | :---: |
| **New (`<90d`) vs. Established** | `52 / 1,755` (`2.96%` → `3.96%`) | `313 / 11,270` (`2.78%` → `3.78%`) | `1.05x` (`1.01–1.28`) | **0.95** |
| **Low-Value (`<₹1,000`) vs. ₹1,000+** | `80 / 3,773` (`2.12%` → `3.12%`) | `285 / 9,252` (`3.08%` → `4.08%`) | `1.31x` (`1.09–1.54`) | **0.69** |
| **Non-English/Hinglish vs. English** | `192 / 6,159` (`3.12%` → `4.12%`) | `173 / 6,866` (`2.52%` → `3.52%`) | `1.17x` (`1.02–1.37`) | **0.83** |

- **Overall `fairness_score`:** **`0.8244`**
- **Savings Credit (`min(1, savings / 0.20)`):** **`1.00`** (`savings = 0.2162 >= 0.20`)
- **`fairness_effective`:** **`0.8244`**

## 2. Fairness Design & Limitations
- Removing `customer_tenure_days` from the feature vector eliminated the `2.56x` disparity against established customers (`pair score 0.00 -> 0.95`).
- Language is excluded from model features; remaining `1.17x` gap reflects underlying feature correlations in code-mixed text.
- On the public train CSV, `evaluate.py` approximates `non_english` via `_HINDI_MARKERS` keyword matching; hidden test truth uses the true `text_language` tag.
