# RETURNIQ — Hackathon Presentation Structure (`HACKATHON_PRESENTATION.md`)

1. **Problem Statement (RT-02):** Fashion return rates run 25–40%. Blanket-blocking genuine customers costs ~10x more than a missed fraud.
2. **Existing Challenges:** Keyword rules fail on Hinglish/typos; raw return-rate rules penalize new customers; size-chart defects go unnoticed.
3. **Proposed Solution (RETURNIQ):** Cost-sensitive, explainable 3-way routing (`AUTO-APPROVE`, `INSPECT`, `ESCALATE`) with human-in-the-loop overrides.
4. **System Architecture:** Next.js 15 + FastAPI + Hybrid TF-IDF & LogisticRegression + SQLAlchemy (PostgreSQL/SQLite).
5. **Dataset & AI Methodology:** 1,000 synthetic RT-02 records (60/15/25 stratified split), word + char_wb TF-IDF + 12 fairness-guarded features, Platt calibration.
6. **Model Evaluation:** `v2.0-hybrid-logreg` achieves `0.9961` cost-weighted accuracy, `0.0%` FPR, `97.14%` intercept recall (vs. `62.86%` rule baseline) on `n=250` synthetic test split.
7. **Fairness & Explainability:** Language excluded from risk weights; new-customer rate tempered; additive log-odds feature attribution.
8. **Demonstration Scenarios:** Hinglish damage (`AUTO-APPROVE`), New-customer fit (`AUTO-APPROVE`), Repeat+Empty-Box (`ESCALATE`), Ambiguous (`INSPECT`).
9. **Business Impact:** Protects loyal shoppers, reduces manual inspection load, and feeds fit complaints back into SKU size-chart fixes.
10. **Limitations & Future Scope:** Synthetic data benchmark (`n=1,000`), lexicon+TF-IDF NLP; future retraining on official 60k RT-02 dataset & multilingual transformers.
