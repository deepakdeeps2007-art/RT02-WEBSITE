import json
from collections import Counter
from typing import Any, Dict, List
from sqlalchemy.orm import Session, joinedload
from ..models import Product, ReturnRequest


def compute_product_size_intelligence(db: Session) -> Dict[str, Any]:
    products = (
        db.query(Product)
        .options(joinedload(Product.return_requests).joinedload(ReturnRequest.prediction))
        .all()
    )

    product_insights: List[Dict[str, Any]] = []
    category_fit_counts: Counter = Counter()

    for prod in products:
        fit_returns = []
        complaints: Counter = Counter()

        for rr in prod.return_requests:
            is_fit = False
            fit_dir = "general_fit"
            if rr.prediction and rr.prediction.predicted_grievance == "genuine_fit":
                is_fit = True
            try:
                ts = json.loads(rr.text_signals_json or "{}")
                if ts.get("fit_score", 0) > 0:
                    is_fit = True
                    fit_dir = ts.get("fit_direction", "general_fit")
            except Exception:
                pass

            if is_fit:
                fit_returns.append(rr)
                complaints[fit_dir] += 1
                category_fit_counts[prod.category] += 1

        fit_count = len(fit_returns)
        if fit_count == 0:
            continue

        denom = prod.total_orders_count if prod.total_orders_count and prod.total_orders_count > 0 else None
        fit_rate = round(fit_count / denom, 4) if denom else None

        top_complaint, top_complaint_count = complaints.most_common(1)[0]
        recommendations: List[str] = []
        if top_complaint == "runs_small":
            summary_issue = f"Customers frequently report this item runs smaller than expected ({top_complaint_count}/{fit_count} fit returns)."
            recommendations = [
                "Add 'Runs small — consider sizing up' guidance on product page.",
                "Include garment chest/waist/hip measurements in inches and cm.",
                "Highlight model height and size worn in product gallery.",
            ]
        elif top_complaint == "runs_large":
            summary_issue = f"Customers frequently report this item runs larger/looser than expected ({top_complaint_count}/{fit_count} fit returns)."
            recommendations = [
                "Clarify relaxed/oversized vs. regular fit in product title and size chart.",
                "Add 'Runs large — consider sizing down for a closer fit' note.",
                "Provide waist and length comparison against standard Indian sizing.",
            ]
        else:
            summary_issue = f"Repeated general sizing and fit mismatch reported ({fit_count} fit returns)."
            recommendations = [
                "Add step-by-step body measurement instructions.",
                "Clarify slim vs. regular cut and fabric stretch level.",
                "Add size-comparison guidance relative to common brands.",
            ]

        product_insights.append(
            {
                "product_id": prod.id,
                "sku": prod.sku,
                "product_name": prod.name,
                "category": prod.category,
                "price": prod.price,
                "total_orders_count": denom,
                "fit_return_count": fit_count,
                "fit_return_rate": fit_rate,
                "fit_notes": prod.fit_notes,
                "complaint_breakdown": dict(complaints),
                "primary_fit_issue": summary_issue,
                "recommendations": recommendations,
            }
        )

    product_insights.sort(key=lambda x: x["fit_return_count"], reverse=True)

    return {
        "total_products_flagged": len(product_insights),
        "category_fit_summary": [
            {"category": cat, "fit_returns": cnt} for cat, cnt in category_fit_counts.most_common()
        ],
        "products": product_insights,
        "note": "All counts and fit-return rates are computed directly from stored product and return records.",
    }
