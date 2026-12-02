# RETURNIQ REST API Reference

Base URL: `http://127.0.0.1:8000` (Interactive OpenAPI docs at `/docs`).

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Health check & project metadata |
| `GET` | `/api/dashboard` | Live KPIs, distributions, recent decisions (supports `category`, `decision`, `risk_level`, `days`) |
| `GET` | `/api/returns` | Searchable & filterable return requests (`search`, `decision`, `category`, `review_status`, `demo_only`) |
| `GET` | `/api/returns/{id}` | Full case detail, NLP signals, additive log-odds contributions, and review history |
| `POST` | `/api/analyze` | Real-time AI return analysis (optionally persists to DB) |
| `POST` | `/api/returns/{id}/review` | Submit human review or override (preserves original AI decision & logs audit trail) |
| `POST` | `/api/messages/generate` | Generate tone-matched customer resolution draft |
| `GET` | `/api/intelligence/fraud-patterns` | Observed behavioral & claim patterns |
| `GET` | `/api/intelligence/fairness` | Group parity audit (tenure, order value, language) |
| `GET` | `/api/intelligence/products` | Product fit-return rates & size-chart recommendations |
| `GET` | `/api/intelligence/evaluation` | Train / validation / test cost-weighted metrics & calibration bins |
| `GET` | `/api/data/export` | Export all returns as CSV |
| `POST` | `/api/data/upload-csv` | Batch import & analyze returns from CSV |
| `POST` | `/api/data/reseed` | Reset reproducible synthetic demo dataset |
| `GET` | `/api/audit-logs` | System & human review audit trail |
| `GET/PUT` | `/api/settings` | Read/update cost ratio and routing thresholds |
