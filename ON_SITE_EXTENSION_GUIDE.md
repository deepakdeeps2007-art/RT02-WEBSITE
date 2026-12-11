# On-Site 36-Hour Challenge Extension Guide (`ON_SITE_EXTENSION_GUIDE.md`)

1. **Adding New Features:** Add new columns in `build_causal_features()` and append their names to `NUMERIC_COLS` or `CAT_COLS` in `backend/app/ml/official_pipeline.py`. Re-run `py -m app.ml.official_pipeline`.
2. **Updating Cost Matrix / Thresholds:** Update `t_inspect` and `t_escalate` in `OfficialReturnModel` or `settings` in `backend/app/config.py` (or via `AUTO_APPROVE_THRESHOLD` / `ESCALATE_THRESHOLD` env vars).
3. **Swapping Datasets:** Point `OFFICIAL_DATA_DIR` in `official_pipeline.py` to any new hackathon-day CSVs and re-run `py -m pytest -v` to verify schema, leakage, and submission format checks.
