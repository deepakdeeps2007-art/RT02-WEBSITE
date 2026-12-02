# API Documentation (`API_DOCUMENTATION.md`)

Base URL (local): `http://127.0.0.1:8000` · Interactive Swagger UI: `/docs`

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | System, database, calibration, and model version (`v2.0-hybrid-logreg`) status. |
| `GET` | `/api/dashboard` | Filtered KPIs, daily trends, decision/category/language/risk distributions. |
| `GET` | `/api/returns` | Searchable, sortable, paginated return requests list. |
| `GET` | `/api/returns/export` | Streaming CSV export of filtered return requests. |
| `GET` | `/api/demo-scenarios` | Returns the 4 predefined synthetic demonstration scenarios (`RET-DEMO-A..D`). |
| `GET` | `/api/returns/{request_code}` | Full explainable AI analysis, text intelligence, and review history. |
| `POST` | `/api/returns/{request_code}/review` | Submit human review/override (`approve`, `inspect`, `escalate`, `mark_genuine`, `mark_abusive`). |
| `POST` | `/api/returns/analyze` | Live ad-hoc inference on custom structured + multilingual text inputs. |
| `GET` | `/api/fraud-patterns` | Repeated explanation templates, category risk, and prioritized alert queue. |
| `GET` | `/api/fairness` | Group-wise FPR/precision/recall across tenure, order value, and language. |
| `GET` | `/api/quality` | Product quality and SKU size-chart mismatch insights. |
| `GET` | `/api/evaluation` | Cost-weighted metrics, ROC-AUC, PR-AUC, Macro F1, language breakdown, model comparison, threshold simulator. |
| `POST` | `/api/data/upload` | Validate & batch-score uploaded CSV (`<= 5 MB`). |
| `GET` | `/api/data/download` | Download scored CSV results. |
| `GET` | `/api/audit-logs` | Persistent audit trail of system and human review actions. |
