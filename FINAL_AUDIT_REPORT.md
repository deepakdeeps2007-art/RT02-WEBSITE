# RETURNIQ — Final Hackathon Quality Audit Report

**Event:** ZENITH'26 – The AI Voyage (`RT-02`: Returns Fraud vs. Genuine Grievance Sorter)  
**Team:** UV ENGINEERS (MONISH .G, DEEPAK .S, RITHVIK RAM M.B)  
**Audit Date:** 2026-12-02  

---

## 1. Critical Issues Found & Fixed During Audit

1. **Backend / Frontend API Contract Mismatch (FIXED):**  
   `backend/app/main.py` was previously pointing to an older set of `routers/*.py` endpoints (`/api/analyze`, `/api/intelligence/*`, integer `return_id`), whereas the 10-page Next.js frontend and `tests/test_returniq.py` targeted the unified `services.py` + `ml/model_engine.py` contract (`/api/returns/{request_code}`, `/api/returns/analyze`, `/api/fairness`, `/api/quality`, `/api/evaluation`, `/api/data/upload`).  
   - **Resolution:** Unified `backend/app/main.py` and `backend/app/schemas.py`, cleared the stale `returniq.db`, and verified all endpoints via `pytest` (`1 passed`) and live HTTP checks.

2. **Stale Leftover Frontend Routes (FIXED):**  
   Removed 4 unused leftover directories (`analyze/`, `fraud-intelligence/`, `product-intelligence/`, `settings/`) from `frontend/src/app/` and added `outputFileTracingRoot` in `frontend/next.config.ts`.  
   - **Resolution:** Rebuilt Next.js (`npm.cmd run build` exited with code `0`, 12 static/dynamic routes, zero warnings/errors).

3. **Over-Sensitive Synthetic Data & Noisy Quality Alerts (FIXED):**  
   Initially, the synthetic generator had zero overlap between abusive and genuine behavioural profiles (producing 100% precision / 0% FNR) and flagged 7 of 8 products with quality alerts.  
   - **Resolution:** Added realistic borderline overlap (~15% plausible excuses in abusive cases, ~5% higher prior return counts in genuine established customers) in `data_generator.py` and tuned `/api/quality` alert thresholds so only genuinely skewed SKUs (`SKU-KUR-101`, `SKU-JNS-204`) trigger Size-Chart Mismatch alerts.

4. **Cost Ratio Label Clarity (FIXED):**  
   Updated `cost_ratio` string in `ml/evaluation.py` to `"1 wrong block (10x) = 10 missed frauds (1x)"`.

---

## 2. Verified Working Features

| Area | Verification Result | Observed Evidence |
| :--- | :--- | :--- |
| **All 10 Frontend Pages** | **PASS (HTTP 200)** | `/`, `/dashboard`, `/returns`, `/returns/RET-DEMO-A`, `/analysis`, `/fraud`, `/fairness`, `/quality`, `/evaluation`, `/data` all returned HTTP `200` on `http://localhost:3000`. |
| **Backend Health & ML State** | **PASS (HTTP 200)** | `GET /api/health` returned `{"status":"ok","model_trained":true,"model_calibrated":true,"demo_mode":true}`. |
| **Demo Scenario A (`RET-DEMO-A`)** | **PASS** | Hinglish+English damaged zipper/stitching → `AUTO-APPROVE`, risk `0.8/100`, calibrated prob `0.0077`, confidence `82.5%`, grievance `genuine_quality`. |
| **Demo Scenario B (`RET-DEMO-B`)** | **PASS** | New customer (18d tenure) Hinglish+English fit complaint → `AUTO-APPROVE`, risk `0.4/100`, calibrated prob `0.0038`, grievance `genuine_fit`. |
| **Demo Scenario C (`RET-DEMO-C`)** | **PASS** | 7 prior returns (64% rate) + high-value COD + empty-box Hinglish claim → `ESCALATE`, risk `99.5/100`, calibrated prob `0.9949`, confidence `96.6%`. |
| **Demo Scenario D (`RET-DEMO-D`)** | **PASS** | Short ambiguous Hinglish (`"return karna hai not good"`) → `INSPECT`, risk `1.7/100`, confidence capped at `64.0%`. |
| **Language & Typo Invariance** | **PASS** | Identical structured profile (new customer, 12d tenure, ₹1,499 UPI): English quality (`risk=0.4`), Hinglish quality (`risk=0.5`), Typo quality (`risk=0.5`), English fit (`risk=0.6`), Hinglish fit (`risk=0.6`) all route to `AUTO-APPROVE`. |
| **Text-Alone Guardrail** | **PASS** | New customer claiming `"Empty box delivered, dabba khali tha"` with 0 prior returns routes to `INSPECT` (`risk=28.8`), never `ESCALATE`. |
| **Cost-Weighted Evaluation** | **PASS** | Held-out 30% test split (`n=300`): `cost_weighted_accuracy = 0.9962`, `raw_accuracy = 0.8633`, `precision_abusive = 1.0`, `recall_abusive = 0.8571`, `recall_with_inspect = 0.9762`, `fpr = 0.0`, `fnr = 0.0238`, `brier_score = 0.0112`, `total_cost = 10.0`. |
| **Fairness Audit** | **PASS** | Computed from labelled test split (`n=300`): `FPR = 0.0` across New Customers (`n=83`), Established (`n=217`), Low-Value (`n=38`), Standard/High (`n=262`), Non-English/Hinglish (`n=142`), and English (`n=158`). |
| **Product Size-Chart Insights** | **PASS** | `SKU-KUR-101` and `SKU-JNS-204` flagged for `Size-Chart Mismatch` (`Medium` severity) with correlation disclaimer. |
| **Human Review & Audit Trail** | **PASS** | Tested in `pytest` (`POST /api/returns/RET-DEMO-D/review` + `GET /api/audit-logs`). |
| **CSV Upload & Download** | **PASS** | Tested in `pytest`: valid/invalid row separation (`1 processed, 1 invalid`) and `/api/data/download`. |

---

## 3. Failed Tests
- **None** in the final verification pass (`py -m pytest -v`: `1 passed in 19.69s`; `npm.cmd run build`: exit code `0`; live HTTP checks: all `200`).

---

## 4. Model & Dataset Limitations (Judge Talking Points)

1. **Synthetic Demonstration Dataset (`n=1,000`, 300 test split):**  
   The official 60,000-row RT-02 dataset is not present in the workspace, so all metrics are measured on a reproducible synthetic corpus (`seed=42`) modeled on the RT-02 schema. Real retail traffic will have higher label noise and regional slang variation.
2. **Lexicon + Fuzzy-Match NLP (vs. Transformer Embeddings):**  
   `nlp_processor.py` uses curated Hinglish/English retail lexicons and `difflib` fuzzy matching (`cutoff=0.84`). Unseen regional slang or heavily abbreviated SMS-style text may fall back to `unclear_or_other` (triggering `INSPECT`).
3. **Linear Log-Odds Attribution:**  
   Feature contributions are exact standardized log-odds (`X_scaled * coef`) for the linear base model, not tree-based SHAP interaction values.
4. **No Visual Evidence:**  
   Per RT-02 constraints, no product photos exist; physical verification is simulated via the `INSPECT` / `ESCALATE` workflow.

---

## 5. Potential False-Positive Issues & Mitigations

- **High-Frequency Legitimate Returners:** A loyal customer who orders multiple sizes to find a fit (`>= 4` prior returns, `>= 45%` rate) could receive a higher risk score if their explanation is brief. **Mitigation:** `INSPECT` is used as a non-punitive buffer, and human analyst sign-off is required before any customer restriction.
- **Small Subgroup Sample Size:** In the 300-row test split, `Low-Value (<Rs 800)` has `n=38` and `New Customers (<=30d)` has `n=83`, which widens confidence intervals on group recall (`0.7692` for new customers vs `0.8966` for established).

---

## 6. Improvements Recommended Before Production / Final Submission

1. **Swap in Official 60k RT-02 Dataset:** Load the official CSV into `services.py` when provided at the hackathon venue and re-run the 70/30 train/test calibration pipeline.
2. **Clean Up Legacy Unused Backend Files:** Archive or remove unused `backend/app/routers/` and `backend/app/data/seed_demo.py` after final submission to keep the repository minimal.
3. **PostgreSQL & Auth:** Switch `DATABASE_URL` in `.env` from SQLite to PostgreSQL and add role-based authentication (RBAC) for analyst sign-offs.
