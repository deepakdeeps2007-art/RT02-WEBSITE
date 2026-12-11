# Live Judge Demo Script (`DEMO_SCRIPT.md`)

**Team:** UV ENGINEERS (`ZE2K26152`) · **Problem:** RT-02

1. **Landing (`/`):** Highlight *"Intelligent Return Decisions. Fairer Customer Experiences"* and click **Launch Dashboard**.
2. **Dashboard (`/dashboard`):** Show 1,000 synthetic requests, Decision/Category/Language distributions, and click **RET-DEMO-A**.
3. **Scenario A (`RET-DEMO-A`):** *"Kapda phata hua aaya hai sleeve ke paas."* → Hinglish normalized → `AUTO-APPROVE` (calibrated risk ~1.1%).
4. **Scenario B (`RET-DEMO-B`):** *"Size is too tight. It does not fit properly."* (18d new customer) → `AUTO-APPROVE`, linked to size intelligence.
5. **Scenario C (`RET-DEMO-C`):** 7 prior returns + 64% rate + high-value COD + empty box → `ESCALATE` for human specialist review.
6. **Scenario D (`RET-DEMO-D`):** *"Return karna hai, not good."* → `INSPECT` (confidence capped at 64.0%). Submit a Human Review override and inspect the preserved AI decision + audit log.
7. **Fairness (`/fairness`), Size Intelligence (`/quality`), Evaluation (`/evaluation`), System Status (`/settings`):** Show language-segmented metrics, model comparison (`v2.0-hybrid-logreg` vs baseline), threshold sliders, and system health.
