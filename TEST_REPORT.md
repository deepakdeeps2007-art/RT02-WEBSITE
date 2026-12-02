# Automated Test Report (`TEST_REPORT.md`)

**Test Date:** 2026-12-02

## 1. Backend Test Suite (`py -m pytest -v`)
- **Result:** **7 passed, 0 failed** in `6.67s`.
- **Covered Cases:**
  1. `test_health_and_model_version`: Verifies `/api/health`, DB connection, calibration flag, and `v2.0-hybrid-logreg` version.
  2. `test_dashboard_and_filters`: Verifies 1,000-record KPI totals, language distribution, and category filter.
  3. `test_demo_scenarios_a_b_c_d`: Verifies `RET-DEMO-A` (`AUTO-APPROVE`), `RET-DEMO-B` (`AUTO-APPROVE`), `RET-DEMO-C` (`ESCALATE`), `RET-DEMO-D` (`INSPECT`).
  4. `test_edge_cases_and_language_invariance`: Verifies empty text (`422`), negative order value (`422`), English vs. Hinglish invariance (`AUTO-APPROVE`), ambiguous text (`INSPECT`), high-value COD text-only guardrail (`!= ESCALATE`), and repeat+empty-box (`ESCALATE`).
  5. `test_human_review_override_and_audit_log`: Verifies human override preserves original `ai_decision` (`INSPECT`) while updating `effective_decision` (`AUTO-APPROVE`) and logging to `audit_logs`.
  6. `test_fairness_quality_and_evaluation_metrics`: Verifies insufficient-sample-size fairness warning, product size-chart alerts, ROC-AUC, PR-AUC, Macro F1, language-segmented metrics, and model comparison.
  7. `test_csv_upload_validation_and_download`: Verifies missing-column rejection (`400`), valid/invalid row handling (`1 processed, 1 invalid`), and CSV download.

## 2. Frontend Production Build (`npm.cmd run build`)
- **Result:** **Exited with code `0`** (Next.js 15.5.29, TypeScript type-check & lint passed, 13 routes compiled).
