# RETURNIQ System Architecture

## High-Level Architecture

```mermaid
flowchart LR
    UI["Next.js 15 Frontend\n(9 Modules, Recharts, Tailwind)"] -->|REST JSON| API["FastAPI Backend\n(Routers & Validation)"]
    API --> NLP["Multilingual NLP\n(English, Hinglish, Typos)"]
    API --> FE["Feature Engineering\n(Fairness Guardrails)"]
    NLP --> FE
    FE --> ML["Calibrated ML Engine\n(LogisticRegression + Platt)"]
    ML --> POLICY["Cost-Sensitive Router\n(10:1 Wrong Block vs Missed Fraud)"]
    API --> DB[("SQLite / PostgreSQL\n8 Relational Tables")]
    API --> AUDIT["Fairness, Size-Chart &\nAudit Intelligence"]
```

## Database Schema

- **`customers`**: `external_id`, `name_masked`, `tenure_days`, `prior_order_count`, `prior_return_count`, `prior_return_rate`, `segment`
- **`products`**: `sku`, `name`, `category`, `sub_category`, `price`, `size_chart_json`, `fit_notes`, `total_orders_count`
- **`orders`**: `external_id`, `customer_id`, `product_id`, `order_value`, `discount_used`, `discount_pct`, `delivery_days`, `payment_method`, `ordered_size`
- **`return_requests`**: `request_code`, `order_id`, `customer_id`, `product_id`, `reason_text`, `detected_language`, `text_signals_json`, `is_demo`, `demo_scenario`, `ground_truth_label`
- **`model_predictions`**: `return_request_id`, `decision`, `risk_score`, `confidence_score`, `calibrated_probability`, `is_calibrated`, `predicted_grievance`, `model_mode`, `explanation_summary`, `feature_contributions_json`
- **`review_actions`**: `return_request_id`, `original_ai_decision`, `final_human_decision`, `reviewer_name`, `action_type`, `review_note`, `is_override`
- **`audit_logs`**: `entity_type`, `entity_id`, `action`, `actor`, `details_json`
- **`model_evaluation_runs`**: `split_name`, `dataset_source`, `sample_count`, `cost_ratio_fp_to_fn`, `precision_abusive`, `recall_abusive`, `f1_abusive`, `fpr`, `fnr`, `raw_accuracy`, `cost_weighted_accuracy`, `total_cost`, `confusion_matrix_json`, `calibration_bins_json`
