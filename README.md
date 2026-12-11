# RETURNIQ — AI-Powered Return Intelligence Platform

**Event:** ZENITH'26 – The AI Voyage  
**Team ID:** ZE2K26152  
**Problem ID:** RT-02 (Returns Fraud vs. Genuine Grievance Sorter)  
**Team:** UV ENGINEERS — MONISH .G · DEEPAK .S · RITHVIK RAM AYYAPPAN M. B.  
**Institution:** Bannari Amman Institute of Technology (BIT), Tamil Nadu, India  

> *"Intelligent Return Decisions. Fairer Customer Experiences."*

---

## Overview
RETURNIQ is an explainable, cost-sensitive, multilingual return-triage platform that helps retail operations teams separate genuine product grievances from potentially abusive return patterns while protecting genuine customers under a **1 wrong block = 10 missed frauds** cost policy.

## Key Capabilities
- **Hybrid ML + NLP Engine (`v2.0-hybrid-logreg`):** Combines word (1–2) & character (`char_wb` 3–5) TF-IDF n-grams with fairness-guarded structured features and Platt (sigmoid) probability calibration.
- **Cost-Sensitive Three-Way Routing:** Routes requests into `AUTO-APPROVE`, `INSPECT`, or `ESCALATE`—never treating text alone or new-customer status as proof of fraud.
- **Multilingual Complaint Understanding:** Normalizes English, Hinglish, and transliterated Hindi with fuzzy typo handling.
- **Human-in-the-Loop Review & Audit Trail:** Preserves original AI predictions separately from human overrides and records every action in `audit_logs`.
- **Fairness Monitoring & Size Intelligence:** Tracks group-wise FPR/recall across tenure, order value, and language, and flags SKUs with repeated fit complaints (`runs_small` / `runs_large`).

## Quick Start (Windows)
### Backend (FastAPI + SQLite/PostgreSQL)
```powershell
cd backend
py -m pip install -r requirements.txt
py -m app.ml.train
py -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```
### Frontend (Next.js 15 + TypeScript)
```powershell
cd frontend
npm.cmd install
npm.cmd run build
npm.cmd run start
```
### Run Tests
```powershell
cd backend
py -m pytest -v
```

## Documentation Index
- [PROJECT_AUDIT.md](./PROJECT_AUDIT.md)
- [PROJECT_ARCHITECTURE.md](./PROJECT_ARCHITECTURE.md)
- [MODEL_TRAINING_GUIDE.md](./MODEL_TRAINING_GUIDE.md)
- [MODEL_EVALUATION_REPORT.md](./MODEL_EVALUATION_REPORT.md)
- [DATASET_DOCUMENTATION.md](./DATASET_DOCUMENTATION.md)
- [MODEL_CARD.md](./MODEL_CARD.md)
- [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)
- [TEST_REPORT.md](./TEST_REPORT.md)
- [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)
- [HACKATHON_PRESENTATION.md](./HACKATHON_PRESENTATION.md)
- [DEMO_SCRIPT.md](./DEMO_SCRIPT.md)
- [FUTURE_SCOPE.md](./FUTURE_SCOPE.md)
- [FINAL_PROJECT_STATUS.md](./FINAL_PROJECT_STATUS.md)
