"""
Reproducible RT-02 Training, Validation, Model Comparison, and Artifact Export Script.
Run:
    py -m app.ml.train
"""
import json
from pathlib import Path
from typing import Dict, List, Tuple
import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.calibration import CalibratedClassifierCV
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

from ..config import settings
from .data_generator import generate_synthetic_dataset
from .evaluation import compute_cost_weighted_metrics, compute_language_segmented_metrics
from .feature_engineering import extract_feature_vector
from .model_engine import ReturnIQModelEngine
from .nlp_processor import analyze_return_text

ARTIFACTS_DIR = Path(__file__).resolve().parent.parent.parent / "artifacts"


def prepare_dataset(n_records: int = 1000, seed: int = 42) -> pd.DataFrame:
    _, records = generate_synthetic_dataset(n_records=n_records, seed=seed)
    df = pd.DataFrame(records)
    # Deduplicate by request_code and drop corrupted/empty order_value
    df = df.drop_duplicates(subset=["request_code"]).copy()
    df = df[df["order_value"] > 0].reset_index(drop=True)
    return df


def extract_all_features(df: pd.DataFrame) -> Tuple[np.ndarray, List[str], List, np.ndarray]:
    X_list = []
    norm_texts = []
    text_objs = []
    y_list = []
    for _, r in df.iterrows():
        t_res = analyze_return_text(str(r["reason_text"]))
        vec, _ = extract_feature_vector(
            order_value=float(r["order_value"]),
            discount_pct=float(r["discount_pct"]),
            delivery_days=int(r["delivery_days"]),
            customer_tenure_days=int(r["tenure_days"]),
            prior_return_rate=float(r["prior_return_rate"]),
            prior_return_count=int(r["prior_return_count"]),
            payment_method=str(r["payment_method"]),
            text_res=t_res,
        )
        X_list.append(vec)
        norm_texts.append(t_res.normalized_text)
        text_objs.append(t_res)
        y_list.append(1 if r["ground_truth_label"] == "abusive" else 0)
    return np.vstack(X_list), norm_texts, text_objs, np.array(y_list, dtype=int)


def run_training_pipeline() -> Dict:
    ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)
    df = prepare_dataset(n_records=1000, seed=42)
    df.to_csv(ARTIFACTS_DIR / "dataset_v1_synthetic.csv", index=False)

    X_struct, norm_texts, text_objs, y = extract_all_features(df)
    indices = np.arange(len(df))

    # Stratified 60% train / 15% validation / 25% held-out test
    tr_idx, temp_idx = train_test_split(indices, test_size=0.40, stratify=y, random_state=42)
    val_idx, te_idx = train_test_split(temp_idx, test_size=0.625, stratify=y[temp_idx], random_state=42)

    def eval_decisions(engine, idx_arr) -> Tuple[Dict, List[Dict]]:
        probs = engine.predict_proba_batch(X_struct[idx_arr], [norm_texts[i] for i in idx_arr])
        decs = []
        eval_recs = []
        for pos, idx in enumerate(idx_arr):
            row = df.iloc[idx]
            t_res = text_objs[idx]
            p = float(probs[pos])
            dec = engine.route_decision(
                prob=p,
                text_res=t_res,
                prior_return_count=int(row["prior_return_count"]),
                prior_return_rate=float(row["prior_return_rate"]),
            )
            decs.append(dec)
            eval_recs.append(
                {
                    "ground_truth_label": row["ground_truth_label"],
                    "decision": dec,
                    "prob": p,
                    "tenure_days": int(row["tenure_days"]),
                    "order_value": float(row["order_value"]),
                    "detected_language": t_res.detected_language,
                    "prior_return_count": int(row["prior_return_count"]),
                    "prior_return_rate": float(row["prior_return_rate"]),
                    "is_short_or_ambiguous": t_res.is_short_or_ambiguous,
                }
            )
        metrics = compute_cost_weighted_metrics(
            y_true_abusive=y[idx_arr],
            probs=probs,
            decisions=decs,
            wrong_block_cost=settings.wrong_block_cost,
            missed_fraud_cost=settings.missed_fraud_cost,
        )
        return metrics, eval_recs

    # 1. Rule Baseline (High return rate + empty box text -> ESCALATE, else AUTO-APPROVE)
    base_probs = np.array(
        [
            0.75 if (df.iloc[i]["prior_return_rate"] >= 0.45 and text_objs[i].claim_risk_signal_score > 0) else 0.10
            for i in te_idx
        ]
    )
    base_decs = ["ESCALATE" if p >= 0.5 else "AUTO-APPROVE" for p in base_probs]
    baseline_test = compute_cost_weighted_metrics(
        y[te_idx], base_probs, base_decs, settings.wrong_block_cost, settings.missed_fraud_cost
    )

    # 2. V1 Structured + Lexicon LogisticRegression (no TF-IDF)
    scaler_v1 = StandardScaler()
    X_v1_tr = scaler_v1.fit_transform(X_struct[tr_idx])
    clf_v1 = CalibratedClassifierCV(
        LogisticRegression(C=1.0, class_weight={0: 1.5, 1: 1.0}, max_iter=1000, random_state=42),
        method="sigmoid",
        cv=5,
    )
    clf_v1.fit(X_v1_tr, y[tr_idx])
    v1_probs = clf_v1.predict_proba(scaler_v1.transform(X_struct[te_idx]))[:, 1]
    v1_decs = []
    for pos, idx in enumerate(te_idx):
        row = df.iloc[idx]
        t_res = text_objs[idx]
        p = float(v1_probs[pos])
        has_beh = (int(row["prior_return_count"]) >= 3 and float(row["prior_return_rate"]) >= 0.35) or int(row["prior_return_count"]) >= 5
        if p >= settings.escalate_threshold and has_beh:
            v1_decs.append("ESCALATE")
        elif p <= settings.auto_approve_threshold and not t_res.is_short_or_ambiguous:
            v1_decs.append("AUTO-APPROVE")
        else:
            v1_decs.append("INSPECT")
    v1_test = compute_cost_weighted_metrics(
        y[te_idx], v1_probs, v1_decs, settings.wrong_block_cost, settings.missed_fraud_cost
    )

    # 3. V2 Hybrid TF-IDF + Structured LogisticRegression
    eng_lr = ReturnIQModelEngine(model_type="hybrid_logreg", model_version="v2.0-hybrid-logreg")
    eng_lr.fit(X_struct[tr_idx], [norm_texts[i] for i in tr_idx], y[tr_idx])
    lr_val, _ = eval_decisions(eng_lr, val_idx)
    lr_test, lr_test_recs = eval_decisions(eng_lr, te_idx)

    # 4. V2b Hybrid TF-IDF + Structured LinearSVC (Platt-calibrated)
    eng_svc = ReturnIQModelEngine(model_type="hybrid_linearsvc", model_version="v2.0-hybrid-linearsvc")
    eng_svc.fit(X_struct[tr_idx], [norm_texts[i] for i in tr_idx], y[tr_idx])
    svc_val, _ = eval_decisions(eng_svc, val_idx)
    svc_test, svc_test_recs = eval_decisions(eng_svc, te_idx)

    # Select winner on Validation Cost-Weighted Accuracy (tie-break: PR-AUC)
    if (svc_val["cost_weighted_accuracy"], svc_val["pr_auc"]) > (lr_val["cost_weighted_accuracy"], lr_val["pr_auc"]):
        best_engine, best_test, best_recs = eng_svc, svc_test, svc_test_recs
    else:
        best_engine, best_test, best_recs = eng_lr, lr_test, lr_test_recs

    best_engine.save_artifacts(ARTIFACTS_DIR / "returniq_model_v2.joblib")
    lang_metrics = compute_language_segmented_metrics(
        best_recs, settings.wrong_block_cost, settings.missed_fraud_cost
    )

    metadata = {
        "selected_model_version": best_engine.model_version,
        "selected_model_type": best_engine.model_type,
        "dataset": {
            "source": "Synthetic RT-02 Corpus (seed=42)",
            "total_records": len(df),
            "train_count": len(tr_idx),
            "validation_count": len(val_idx),
            "test_count": len(te_idx),
        },
        "model_comparison_test": {
            "rule_baseline": baseline_test,
            "v1_structured_logreg": v1_test,
            "v2_hybrid_logreg": lr_test,
            "v2_hybrid_linearsvc": svc_test,
        },
        "validation_metrics": {
            "v2_hybrid_logreg": lr_val,
            "v2_hybrid_linearsvc": svc_val,
        },
        "language_segmented_test": lang_metrics,
    }
    (ARTIFACTS_DIR / "model_metadata.json").write_text(json.dumps(metadata, indent=2), encoding="utf-8")
    return metadata


if __name__ == "__main__":
    meta = run_training_pipeline()
    print("Selected:", meta["selected_model_version"])
    for k, v in meta["model_comparison_test"].items():
        print(
            f"  {k:22s} | CWA={v['cost_weighted_accuracy']:.4f} | RawAcc={v['raw_accuracy']:.4f} | "
            f"FPR={v['fpr']:.4f} | MacroF1={v['macro_f1']:.4f} | ROC-AUC={v['roc_auc']:.4f} | PR-AUC={v['pr_auc']:.4f}"
        )
