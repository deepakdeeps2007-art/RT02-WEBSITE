# Team From Zero Guide (`TEAM_FROM_ZERO_GUIDE.md`)

**Team ID:** ZE2K26152 · **For Monish G., Deepak S., and Rithvik Ram Ayyappan M. B.**

## 1. The Big Picture in Simple Words
- **Frontend (Next.js / React):** The website screens the judges see (`localhost:3000` / Vercel). It sends requests to the backend and draws charts.
- **Backend (FastAPI / Python):** The server (`127.0.0.1:8000` / Render) that runs our ML model, talks to the SQLite/PostgreSQL database, and returns JSON.
- **Database (SQLAlchemy):** Stores customers, products, orders, return requests, AI predictions, and human review overrides.

## 2. How Our ML Model Works
1. **TF-IDF (Word + Character N-grams):** Turns messy Hinglish/English text (even with typos like `phataa` or `chhota`) into numbers by counting word pairs and 3–5 letter chunks.
2. **Causal History Features:** Counts how many times this customer returned items *before today* (never looking at future dates = no data leakage).
3. **Hybrid Ensemble + Isotonic Calibration:** Combines `LogisticRegression` (text + numbers) with `HistGradientBoostingClassifier` (tree model that finds patterns like *high return rate + empty box + high order value*). **Isotonic Calibration** ensures that when the model says `0.70`, roughly 7 out of 10 really are abusive.
4. **Cost Matrix (`10:1`):** Escalating an innocent customer costs **10**, missing fraud costs **1**, and `inspect` costs **0.5 / 0.3**. So we only `escalate` when probability is very high (`>= 0.93`), `inspect` in the middle (`0.50–0.93`), and `auto_approve` below `0.50`.

## 3. Who Explains What in the Demo
- **Monish G.:** Problem framing, 10:1 cost matrix, 3-way routing, and Landing/Dashboard walkthrough.
- **Deepak S.:** Causal feature engineering, TF-IDF + GBDT + Isotonic calibration, `evaluate.py` score (`0.3162` vs `0.0474` baseline), and Evaluation page.
- **Rithvik Ram Ayyappan M. B.:** Fairness audit (`0.8244`), Top-5 Size-Chart Intelligence (`PRD-YIME3XJ6`..`PRD-THXMYY0T`), Human Review override + Audit logs.
