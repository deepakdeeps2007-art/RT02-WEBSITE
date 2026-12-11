# Official Dataset Report (`OFFICIAL_DATASET_REPORT.md`)

**Source:** `R2_Returns_Fraud_vs_Genuine_Grievance.zip` (Saffron Retail Group, TalentAP / ZENITH'26)

## 1. File & Row Inventory
| File | Rows | Columns | Date Range / Key |
| :--- | :---: | :---: | :--- |
| `data/return_requests_train.csv` | 43,068 | 23 | `2025-10-01` → `2026-06-30` |
| `data/return_requests_test.csv` | 16,932 | 22 | `2026-07-01` → `2026-09-30` (hidden labels) |
| `data/products.csv` | 975 | 12 | `product_id` |
| `data/size_charts.csv` | 1,851 | 9 | 321 distinct `size_chart_id`s |
| `data/customers.csv` | 20,205 | 3 | `customer_id`, `signup_date`, `city_tier` |

## 2. Target Label Distribution (Train, n=43,068)
- `genuine_fit_issue`: **20,721** (`48.11%`)
- `genuine_quality_issue`: **12,059** (`28.00%`)
- `genuine_wrong_item`: **6,927** (`16.08%`)
- `abusive`: **3,361** (`7.80%`)

## 3. Data Quality & Leakage Checks
- **Duplicate `return_id`s:** `0` in train, `0` in test.
- **Missing Foreign Keys:** `0` missing `customer_id` or `product_id` joins in train or test.
- **Missing Values:** Only `prior_return_rate` is `NaN` (`3,757` train, `918` test), exclusively when `prior_orders_count == 0`.
- **Customer Overlap:** `7,550` customers appear in both train and test. All historical features in `official_pipeline.py` are strictly causal (`return_request_date, return_id` sorted `cumcount()` / `shift(1)`).
