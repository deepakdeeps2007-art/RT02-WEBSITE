# RETURNIQ System Architecture (`PROJECT_ARCHITECTURE.md`)

```
+-------------------------------------------------------------------+
|  Next.js 15 Frontend (App Router, TypeScript, Tailwind CSS v4)    |
|  Champagne Gold (#D9B061) & Arctic Powder (#F1F6F4) Design System |
|  Routes: /, /dashboard, /returns, /returns/[id], /analysis,       |
|          /fraud, /fairness, /quality, /evaluation, /data, /settings|
+---------------------------------+---------------------------------+
                                  | REST / JSON (CORS)
                                  v
+-------------------------------------------------------------------+
|  FastAPI Backend (Pydantic Validation, Lifespan Model Loader)     |
|  - /api/health, /api/dashboard, /api/returns, /api/returns/analyze|
|  - /api/returns/{id}/review, /api/fraud-patterns, /api/fairness   |
|  - /api/quality, /api/evaluation, /api/data/upload, /api/audit-logs|
+----------------+--------------------------------+-----------------+
                 |                                |
                 v                                v
+--------------------------------+  +-------------------------------+
|  AI / ML Pipeline (v2.0)       |  |  SQLAlchemy ORM               |
|  - nlp_processor.py (Hinglish) |  |  - customers, products, orders|
|  - feature_engineering.py      |  |  - return_requests            |
|  - TfidfVectorizer (word+char) |  |  - model_predictions          |
|  - Platt-Calibrated LogReg     |  |  - review_actions, audit_logs |
|  - 3-Way Cost-Sensitive Router |  |  - SQLite / PostgreSQL        |
+--------------------------------+  +-------------------------------+
```
