from typing import Dict, List
import numpy as np
from sklearn.metrics import average_precision_score, f1_score, roc_auc_score


def compute_cost_weighted_metrics(
    y_true_abusive: np.ndarray,
    probs: np.ndarray,
    decisions: List[str],
    wrong_block_cost: float = 10.0,
    missed_fraud_cost: float = 1.0,
    inspect_cost: float = 0.2,
) -> Dict:
    """
    Evaluate 3-way routing decisions under the official RT-02 asymmetric cost matrix:
      - Wrong block (genuine return routed to ESCALATE): cost = 10.0
      - Missed fraud (abusive return routed to AUTO-APPROVE): cost = 1.0
      - Human inspection (any return routed to INSPECT): cost = 0.2 (operational review cost, protects customer)
    """
    n = len(y_true_abusive)
    if n == 0:
        return {}

    y = np.asarray(y_true_abusive, dtype=int)
    probs_arr = np.asarray(probs, dtype=float)
    dec = np.asarray(decisions)

    tp = int(np.sum((y == 1) & (dec == "ESCALATE")))
    fp = int(np.sum((y == 0) & (dec == "ESCALATE")))
    fn = int(np.sum((y == 1) & (dec == "AUTO-APPROVE")))
    tn = int(np.sum((y == 0) & (dec == "AUTO-APPROVE")))
    insp_abusive = int(np.sum((y == 1) & (dec == "INSPECT")))
    insp_genuine = int(np.sum((y == 0) & (dec == "INSPECT")))

    precision = tp / (tp + fp) if (tp + fp) > 0 else 0.0
    recall_strict = tp / (tp + fn + insp_abusive) if (tp + fn + insp_abusive) > 0 else 0.0
    recall_intercepted = (tp + insp_abusive) / (tp + fn + insp_abusive) if (tp + fn + insp_abusive) > 0 else 0.0
    f1_abusive = (2 * precision * recall_strict / (precision + recall_strict)) if (precision + recall_strict) > 0 else 0.0

    # Binary predictions for Macro F1 (ESCALATE = 1, else 0)
    y_pred_esc = (dec == "ESCALATE").astype(int)
    macro_f1 = float(f1_score(y, y_pred_esc, average="macro", zero_division=0))

    total_genuine = int(np.sum(y == 0))
    total_abusive = int(np.sum(y == 1))
    fpr = fp / total_genuine if total_genuine > 0 else 0.0
    fnr = fn / total_abusive if total_abusive > 0 else 0.0
    genuine_misclassification_rate = (fp + insp_genuine) / total_genuine if total_genuine > 0 else 0.0

    raw_correct = tp + tn + insp_abusive
    raw_accuracy = raw_correct / n

    total_cost = fp * wrong_block_cost + fn * missed_fraud_cost + (insp_abusive + insp_genuine) * inspect_cost
    max_possible_cost = total_genuine * wrong_block_cost + total_abusive * missed_fraud_cost
    cost_weighted_accuracy = max(0.0, 1.0 - (total_cost / max(1.0, max_possible_cost)))

    has_both_classes = len(np.unique(y)) == 2
    roc_auc = float(roc_auc_score(y, probs_arr)) if has_both_classes else 0.0
    pr_auc = float(average_precision_score(y, probs_arr)) if has_both_classes else 0.0

    bins = []
    edges = np.linspace(0.0, 1.0, 6)
    for i in range(5):
        lo, hi = edges[i], edges[i + 1]
        mask = (probs_arr >= lo) & (probs_arr <= hi if i == 4 else probs_arr < hi)
        cnt = int(np.sum(mask))
        if cnt > 0:
            bins.append(
                {
                    "bin": f"{int(lo*100)}-{int(hi*100)}%",
                    "mean_predicted": round(float(np.mean(probs_arr[mask])), 4),
                    "observed_abusive_rate": round(float(np.mean(y[mask])), 4),
                    "count": cnt,
                }
            )
        else:
            bins.append(
                {
                    "bin": f"{int(lo*100)}-{int(hi*100)}%",
                    "mean_predicted": round(float((lo + hi) / 2), 4),
                    "observed_abusive_rate": 0.0,
                    "count": 0,
                }
            )

    brier_score = float(np.mean((probs_arr - y) ** 2))

    return {
        "sample_count": n,
        "cost_ratio": f"1 wrong block ({wrong_block_cost:.0f}x) = {wrong_block_cost/missed_fraud_cost:.0f} missed frauds ({missed_fraud_cost:.0f}x)",
        "wrong_block_cost": wrong_block_cost,
        "missed_fraud_cost": missed_fraud_cost,
        "precision_abusive": round(precision, 4),
        "recall_abusive": round(recall_strict, 4),
        "recall_with_inspect": round(recall_intercepted, 4),
        "f1_abusive": round(f1_abusive, 4),
        "macro_f1": round(macro_f1, 4),
        "roc_auc": round(roc_auc, 4),
        "pr_auc": round(pr_auc, 4),
        "fpr": round(fpr, 4),
        "fnr": round(fnr, 4),
        "genuine_misclassification_rate": round(genuine_misclassification_rate, 4),
        "raw_accuracy": round(raw_accuracy, 4),
        "cost_weighted_accuracy": round(cost_weighted_accuracy, 4),
        "total_cost": round(total_cost, 2),
        "brier_score": round(brier_score, 4),
        "confusion_matrix": {
            "true_positive_escalate": tp,
            "false_positive_wrong_block": fp,
            "false_negative_missed_fraud": fn,
            "true_negative_auto_approve": tn,
            "inspect_abusive": insp_abusive,
            "inspect_genuine": insp_genuine,
        },
        "decision_distribution": {
            "AUTO-APPROVE": int(np.sum(dec == "AUTO-APPROVE")),
            "INSPECT": int(np.sum(dec == "INSPECT")),
            "ESCALATE": int(np.sum(dec == "ESCALATE")),
        },
        "calibration_bins": bins,
    }


def compute_language_segmented_metrics(
    records: List[Dict],
    wrong_block_cost: float = 10.0,
    missed_fraud_cost: float = 1.0,
) -> List[Dict]:
    """Evaluate model performance separately on English, Hinglish/Transliterated Hindi, and Mixed complaints."""
    buckets = {
        "English": [r for r in records if r["detected_language"] == "English"],
        "Hinglish / Transliterated Hindi": [
            r for r in records if r["detected_language"] == "Hinglish / Transliterated Hindi"
        ],
        "Mixed English-Hinglish": [
            r for r in records if r["detected_language"] == "Mixed English-Hinglish"
        ],
    }
    results = []
    for lang, sub in buckets.items():
        if not sub:
            results.append({"language": lang, "sample_count": 0, "fpr": 0.0, "recall_with_inspect": 0.0, "cost_weighted_accuracy": 0.0})
            continue
        y = np.array([1 if r["ground_truth_label"] == "abusive" else 0 for r in sub], dtype=int)
        probs = np.array([r["prob"] for r in sub], dtype=float)
        decs = [r["decision"] for r in sub]
        m = compute_cost_weighted_metrics(y, probs, decs, wrong_block_cost, missed_fraud_cost)
        results.append(
            {
                "language": lang,
                "sample_count": m["sample_count"],
                "raw_accuracy": m["raw_accuracy"],
                "cost_weighted_accuracy": m["cost_weighted_accuracy"],
                "precision_abusive": m["precision_abusive"],
                "recall_abusive": m["recall_abusive"],
                "recall_with_inspect": m["recall_with_inspect"],
                "fpr": m["fpr"],
                "macro_f1": m["macro_f1"],
            }
        )
    return results


def compute_fairness_groups(
    records: List[Dict],
    wrong_block_cost: float = 10.0,
    missed_fraud_cost: float = 1.0,
) -> Dict:
    """
    Evaluate group-wise fairness across:
      1. Customer Tenure: New (<= 30 days) vs Established (> 30 days)
      2. Order Value: Low Value (< Rs 800) vs Standard/High (>= Rs 800)
      3. Language: Non-English / Hinglish vs English
    """

    def eval_subset(subset: List[Dict], group_name: str) -> Dict:
        if not subset:
            return {
                "group": group_name,
                "count": 0,
                "fpr": 0.0,
                "precision": 0.0,
                "recall": 0.0,
                "auto_approve_rate": 0.0,
                "inspect_rate": 0.0,
                "escalate_rate": 0.0,
            }
        y = np.array([1 if r["ground_truth_label"] == "abusive" else 0 for r in subset])
        decs = np.array([r["decision"] for r in subset])
        n = len(subset)
        genuine = int(np.sum(y == 0))
        abusive = int(np.sum(y == 1))
        fp = int(np.sum((y == 0) & (decs == "ESCALATE")))
        tp = int(np.sum((y == 1) & (decs == "ESCALATE")))
        fpr = fp / genuine if genuine > 0 else 0.0
        prec = tp / (tp + fp) if (tp + fp) > 0 else 0.0
        rec = tp / abusive if abusive > 0 else 0.0
        return {
            "group": group_name,
            "count": n,
            "genuine_count": genuine,
            "abusive_count": abusive,
            "fpr": round(fpr, 4),
            "precision": round(prec, 4),
            "recall": round(rec, 4),
            "auto_approve_rate": round(float(np.sum(decs == "AUTO-APPROVE")) / n, 4),
            "inspect_rate": round(float(np.sum(decs == "INSPECT")) / n, 4),
            "escalate_rate": round(float(np.sum(decs == "ESCALATE")) / n, 4),
        }

    tenure_groups = [
        eval_subset([r for r in records if r["tenure_days"] <= 30], "New Customers (<=30d)"),
        eval_subset([r for r in records if r["tenure_days"] > 30], "Established (>30d)"),
    ]
    value_groups = [
        eval_subset([r for r in records if r["order_value"] < 800], "Low-Value (<Rs 800)"),
        eval_subset([r for r in records if r["order_value"] >= 800], "Standard/High (>=Rs 800)"),
    ]
    lang_groups = [
        eval_subset([r for r in records if r["detected_language"] != "English"], "Non-English / Hinglish"),
        eval_subset([r for r in records if r["detected_language"] == "English"], "English"),
    ]

    warnings: List[str] = []
    for axis_name, pair in [
        ("Customer Tenure", tenure_groups),
        ("Order Value", value_groups),
        ("Customer Language", lang_groups),
    ]:
        for grp in pair:
            if grp["count"] < 50:
                warnings.append(
                    f"Insufficient sample size warning: '{grp['group']}' has only n={grp['count']} test records (<50); group recall/FPR estimates have wide uncertainty."
                )
        gap = abs(pair[0]["fpr"] - pair[1]["fpr"])
        if gap > 0.03:
            warnings.append(
                f"{axis_name} FPR disparity of {gap*100:.1f} percentage points detected "
                f"({pair[0]['group']}: {pair[0]['fpr']*100:.2f}% vs {pair[1]['group']}: {pair[1]['fpr']*100:.2f}%)."
            )

    if not any("disparity" in w for w in warnings):
        warnings.append(
            "No severe false-positive disparity (>3.0%) detected across New Customers, Low-Value Orders, or Non-English text in the current synthetic test split."
        )

    return {
        "tenure_comparison": tenure_groups,
        "order_value_comparison": value_groups,
        "language_comparison": lang_groups,
        "fairness_warnings": warnings,
        "methodology": (
            "Evaluated on held-out synthetic test records with hidden ground-truth labels. "
            "False-Positive Rate (FPR) measures genuine customers routed to ESCALATE. "
            "Language and new-customer tenure are excluded from risk escalation weights."
        ),
        "limitations": [
            "Synthetic dataset distribution may differ from live regional retail traffic.",
            "Hinglish/transliterated Hindi normalization relies on curated retail lexicons + char n-grams.",
            "Small subgroup sample sizes can widen confidence intervals on group recall.",
        ],
    }
