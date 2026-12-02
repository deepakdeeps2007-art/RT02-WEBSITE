# RETURNIQ — 5-Minute Judge Demonstration Script

**Team:** UV ENGINEERS (ZENITH'26 · RT-02)

---

### Minute 0:00 – 0:45 | Landing Page (`/`)
- Open `http://localhost:3000`.
- Highlight the core problem: online fashion returns are 25–40%, and wrongly blocking a genuine customer costs ~10x more than missing a fraudulent return.
- Point out the 3-way routing outcomes (`AUTO-APPROVE`, `INSPECT`, `ESCALATE`) and click **Launch Operations Console**.

### Minute 0:45 – 1:45 | Operations Dashboard (`/dashboard`)
- Show the 8 live KPI cards (Total Requests, Auto-Approved, Inspect, Escalated, Genuine Grievance Rate, False-Positive Monitor) backed by SQLite.
- Toggle a filter (e.g., Category or Decision) to show charts updating live.
- Scroll to **Judge Demonstration Scenarios** at the bottom of the dashboard.

### Minute 1:45 – 3:15 | AI Return Analysis & Human Review (`/returns/RET-DEMO-A..D` & `/analysis`)
1. Open **Scenario A (`RET-DEMO-A`)**: *"Kapda phata hua aaya hai sleeve ke paas."*
   - Show Hinglish normalization -> `genuine_quality`, calibrated probability `1.13%`, decision `AUTO-APPROVE`, and tone-matched resolution message.
2. Open **Scenario B (`RET-DEMO-B`)**: *"Size is too tight. It does not fit properly."* (New customer, 18 days).
   - Explain the new-customer fairness guardrail and fit-direction extraction (`runs_small`).
3. Open **Scenario C (`RET-DEMO-C`)**: High-frequency returner (7 prior returns, 64% rate, high-value COD, empty-box Hinglish claim).
   - Show why multiple corroborating signals trigger `ESCALATE`—while still requiring human sign-off.
4. Open **Scenario D (`RET-DEMO-D`)**: *"Return karna hai, not good."*
   - Show uncertainty handling: confidence capped at `64.0%`, routed to `INSPECT`.
5. Submit a **Human Review** action (e.g., Approve or Request Inspection with a note) and show the updated Audit History.

### Minute 3:15 – 4:15 | Fairness & Product Quality (`/fairness` & `/quality`)
- Open **Fairness Monitor (`/fairness`)**: Show FPR across New Customers, Low-Value Orders, and Non-English/Hinglish text, plus the automatic insufficient-sample-size warning for `Low-Value (<Rs 800)` (`n=25 < 50`).
- Open **Product Quality (`/quality`)**: Show `SKU-KUR-101` and `SKU-JNS-204` flagged for **Size-Chart Mismatch** (`runs small`) with the correlation disclaimer.

### Minute 4:15 – 5:00 | Cost-Weighted Evaluation & CSV Upload (`/evaluation` & `/data`)
- Open **Model Evaluation (`/evaluation`)**: Explain the 10:1 cost-weighted accuracy (`0.9962`) vs raw accuracy (`86.33%`), calibration Brier score (`0.0112`), and move the threshold sliders to demonstrate live policy trade-offs (explicitly noting these are 300-record synthetic held-out results).
- Open **Data Management (`/data`)**: Mention CSV schema validation, batch scoring, and the persistent audit trail.
