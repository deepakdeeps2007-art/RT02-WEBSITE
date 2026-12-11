# RETURNIQ — Complete Project Audit (`PROJECT_AUDIT.md`)

**Project:** RT-02: Returns Fraud vs. Genuine Grievance Sorter  
**Team:** UV ENGINEERS (`ZE2K26152`, ZENITH'26 – The AI Voyage)  
**Audit Date:** 2026-12-02  

---

## 1. Inspected Codebase Inventory
- **Frontend (`frontend/src/`):** Next.js 15 (App Router, TypeScript, Tailwind CSS v4, Recharts, Lucide React). 11 routes (`/`, `/dashboard`, `/returns`, `/returns/[id]`, `/analysis`, `/fraud`, `/fairness`, `/quality`, `/evaluation`, `/data`, `/settings`) styled with Champagne Gold (`#D9B061`), Arctic Powder (`#F1F6F4`), Deep Charcoal (`#202724`), Cormorant Garamond headings, and Inter body typography.
- **Backend (`backend/app/`):** FastAPI (`main.py`), Pydantic (`schemas.py`), SQLAlchemy ORM (`models.py`, `database.py`), business/ML orchestration (`services.py`), and ML modules (`ml/nlp_processor.py`, `ml/feature_engineering.py`, `ml/model_engine.py`, `ml/evaluation.py`, `ml/data_generator.py`).
- **Deployment Configs:** `frontend/vercel.json`, `backend/render.yaml`, `backend/Procfile`, `backend/.env.example`, `frontend/.env.example`.

---

## 2. Identified Technical Weaknesses & Priorities

| Priority | Area | Finding | Planned Remediation |
| :--- | :--- | :--- | :--- |
| **P0 (High)** | **AI/ML Features** | Current model uses only 7 structured features + 5 lexicon-derived scalars; lacks TF-IDF word & character n-gram features for unseen typos/Hinglish variants. | Add hybrid `TfidfVectorizer` (word 1–2 + char_wb 3–5 n-grams) combined with fairness-guarded structured features. |
| **P0 (High)** | **Reproducible Training & Artifacts** | Model trains in-memory on app startup with no saved model weights, no train/val/test split separation on disk, and no model comparison. | Create `ml/train.py` with 60/15/25 stratified split, baseline + V1 + V2 (LR & LinearSVC) comparison, and `joblib` artifact persistence in `backend/artifacts/`. |
| **P1 (Medium)** | **Evaluation Depth** | `/api/evaluation` lacks ROC-AUC, PR-AUC, Macro F1, and language-segmented metrics (English vs. Hinglish vs. Mixed). | Compute and expose ROC-AUC, PR-AUC, Macro F1, language-segmented metrics, and model comparison in `evaluation.py` and `/evaluation` UI. |
| **P1 (Medium)** | **Automated Test Coverage** | `tests/test_returniq.py` has 1 monolithic test; missing dedicated edge-case tests (empty text, invalid payloads, DB persistence, language invariance). | Expand `tests/test_returniq.py` into modular unit + integration tests. |
| **P2 (Low)** | **Repo Hygiene** | Missing root `.gitignore`; unused legacy `backend/app/routers/` and `backend/app/data/seed_demo.py` remain on disk. | Add `.gitignore` (keep legacy files untouched to avoid breaking external references, document clearly). |
| **P2 (Low)** | **Live Deployment** | `git`, `gh`, and `vercel` CLIs are not installed/authenticated in the local environment. | Prepare complete GitHub/Render/Vercel configs and `DEPLOYMENT_GUIDE.md` with exact manual steps. |
