# Jury Q&A Preparation (`JURY_QA.md`)

1. **Q: Why is `PRIMARY SCORE` 0.3162 on validation when the README mentions ~0.45?**  
   **A:** On the public validation split, `evaluate.py` sets `size_chart_score = 0.0` because `size_chart_truth.csv` is only on the hidden test server. With `5/5` size-chart accuracy (`+0.10`), the projected primary score is `~0.416` (vs. Baseline `0.0474`).

2. **Q: How do you prevent data leakage when customers appear in both train and test?**  
   **A:** In `official_pipeline.py`, we drop `label`, concatenate train+test, sort strictly by `(return_request_date, return_id)`, and compute all customer/product/text history using `cumcount()` and `cumsum() - current` (strictly prior rows only). Proven by `test_causal_features_no_future_leakage`.

3. **Q: Why did you remove `customer_tenure_days` from the model?**  
   **A:** Including tenure caused established customers to be flagged `2.56x` more often than new customers (`fairness pair score = 0.00`). Removing tenure dropped the disparity to `1.05x` (`pair score = 0.95`) and raised `fairness_score` from `0.5391` to `0.8244`.

4. **Q: Why use `0.50` and `0.93` instead of raw `0.5` binary threshold?**  
   **A:** Under the official `10:1` cost matrix, wrongly escalating a genuine customer costs `10.0` while missing an abusive return costs `1.0`. The Bayes-optimal theoretical cutoff is `0.4167` for `inspect` and `0.9694` for `escalate`; chronological validation tuning (`0.50 / 0.93`) keeps `genuine_escalated` at just `4 / 13,025` (`0.03%`).

5. **Q: How did you find the Top-5 size-chart products?**  
   **A:** By counting `genuine_fit_issue` returns per `product_id` in the 43,068 labelled training requests. The top 5 (`PRD-YIME3XJ6`, `PRD-6JG12RLX`, `PRD-OSNR3LA5`, `PRD-7NDH0OJO`, `PRD-THXMYY0T`) have `117–176` fit returns each (`74.5%–86.0%` fit share), nearly double #6 (`68` fit returns).
