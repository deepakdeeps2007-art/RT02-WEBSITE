# RETURNIQ — Final Hackathon Demonstration README

**Event:** ZENITH'26 – The AI Voyage  
**Team ID:** ZE2K26152  
**Domain:** Retail (`RT-02`: Returns Fraud vs. Genuine Grievance Sorter)  
**Team:** UV ENGINEERS — MONISH .G · DEEPAK .S · RITHVIK RAM AYYAPPAN M. B.  
**Institution:** Bannari Amman Institute of Technology (BIT), Tamil Nadu, India  

> *"Intelligent Return Decisions. Fairer Customer Experiences."*

---

## 1. Project Overview
RETURNIQ is a cost-sensitive, explainable, human-in-the-loop return intelligence platform. It helps retail operations teams separate genuine product grievances from potentially abusive return patterns while protecting loyal and new customers from unfair blocks under a **1 wrong block = 10 missed frauds** cost policy.

## 2. Key Features
- **3-Way Cost-Sensitive Routing:** `AUTO-APPROVE`, `INSPECT`, and `ESCALATE` using calibrated probabilities (`CalibratedClassifierCV`) and behavioural corroboration guardrails.
- **Multilingual Text Intelligence:** Normalizes English, Hinglish, and transliterated Hindi explanations with fuzzy spelling correction without penalizing non-English text.
- **Explainable Decision Engine:** Separates Risk Score (`0–100`), Calibrated Probability (`0–1`), and Model Confidence (`%`), shows additive log-odds feature contributions, and lists reasons *against* fraud.
- **Human-in-the-Loop Review & Audit Trail:** Analysts can approve, inspect, escalate, or override any AI decision with full audit logging.
- **Fairness Monitoring:** Evaluates False-Positive Rate, Precision, and Recall across New Customers (`<=30d`), Low-Value Orders (`<Rs 800`), and Non-English/Hinglish text—with automatic insufficient-sample-size warnings (`n < 50`).
- **Product Quality & Size-Chart Intelligence:** Identifies SKUs with high fit-complaint shares (`runs_small` / `runs_large`) and recommends size-chart updates.
- **CSV Batch Validation & Scoring:** Upload RT-02 CSV files, inspect missing/invalid row warnings, and download scored results.

## 3. Architecture & Technology Stack
- **Frontend:** Next.js 15 (App Router, TypeScript), Tailwind CSS v4, Recharts, Lucide React
- **Backend:** FastAPI, Pydantic, SQLAlchemy, Uvicorn
- **ML / NLP:** Scikit-learn (`LogisticRegression` + 5-fold sigmoid `CalibratedClassifierCV`), Pandas, NumPy, custom Hinglish/Hindi lexicon + `difflib` fuzzy matching
- **Database:** SQLite (`returniq.db` for local demo; PostgreSQL-compatible via `DATABASE_URL`)

## 4. Windows Installation & Startup Commands

### Backend (Port 8000)
```powershell
cd "C:\Users\DEEPAK\Desktop\ZENITH HACKATHON\RT02 WEBSITE\backend"
py -m pip install -r requirements.txt
py -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```
- **API Swagger Docs:** `http://127.0.0.1:8000/docs`
- **Health Check:** `http://127.0.0.1:8000/api/health`

### Frontend (Port 3000)
```powershell
cd "C:\Users\DEEPAK\Desktop\ZENITH HACKATHON\RT02 WEBSITE\frontend"
npm.cmd install
npm.cmd run build
npm.cmd run start
```
- **Web App:** `http://localhost:3000`

### Automated Test Suite
```powershell
cd "C:\Users\DEEPAK\Desktop\ZENITH HACKATHON\RT02 WEBSITE\backend"
py -m pytest -v
```

## 5. Known Limitations
- All pre-loaded data and evaluation metrics are based on a **1,000-record synthetic dataset** (700 train / 300 held-out test split), **not** the official 60,000-record dataset or live retailer traffic.
- No product images are available per RT-02 constraints.
- Lexicon + fuzzy-match NLP may classify unseen regional slang as `unclear_or_other`, safely routing it to `INSPECT`.
