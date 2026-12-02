import json
from datetime import datetime, timedelta, timezone
import numpy as np
from sqlalchemy.orm import Session

from ..models import (
    AuditLog,
    Customer,
    ModelEvaluationRun,
    ModelPrediction,
    Order,
    Product,
    ReturnRequest,
    ReviewAction,
)
from ..ml.decision_engine import decision_engine


DEMO_PRODUCTS = [
    {
        "sku": "RTQ-KUR-101",
        "name": "Aaravya Embroidered Cotton Kurti",
        "category": "Ethnic Wear",
        "sub_category": "Kurti",
        "price": 1499.0,
        "fit_notes": "Slim-cut bodice; customers frequently report tight fit around bust/shoulders",
        "total_orders_count": 210,
        "size_chart": {"S": "Bust 34 in", "M": "Bust 36 in", "L": "Bust 38 in", "XL": "Bust 40 in"},
    },
    {
        "sku": "RTQ-DNM-204",
        "name": "UrbanStride Slim Tapered Denim",
        "category": "Bottomwear",
        "sub_category": "Jeans",
        "price": 1899.0,
        "fit_notes": "Mid-rise slim tapered; waist runs ~0.5 inch smaller than standard",
        "total_orders_count": 185,
        "size_chart": {"30": "Waist 30 in", "32": "Waist 32 in", "34": "Waist 34 in", "36": "Waist 36 in"},
    },
    {
        "sku": "RTQ-DRS-309",
        "name": "VelvetAura Festive Wrap Dress",
        "category": "Western Wear",
        "sub_category": "Dresses",
        "price": 4299.0,
        "fit_notes": "Regular fit with tie waist",
        "total_orders_count": 95,
        "size_chart": {"S": "Chest 34 in", "M": "Chest 36 in", "L": "Chest 38 in"},
    },
    {
        "sku": "RTQ-SHT-412",
        "name": "LinenCraft Mandarin Collar Shirt",
        "category": "Men's Tops",
        "sub_category": "Casual Shirts",
        "price": 1299.0,
        "fit_notes": "Relaxed fit; sleeves run slightly long",
        "total_orders_count": 260,
        "size_chart": {"M": "Chest 40 in", "L": "Chest 42 in", "XL": "Chest 44 in"},
    },
    {
        "sku": "RTQ-TSH-518",
        "name": "CoreFit Oversized Graphic Tee",
        "category": "Men's Tops",
        "sub_category": "T-Shirts",
        "price": 699.0,
        "fit_notes": "Oversized drop-shoulder silhouette",
        "total_orders_count": 420,
        "size_chart": {"S": "Chest 40 in", "M": "Chest 42 in", "L": "Chest 44 in"},
    },
    {
        "sku": "RTQ-SAR-603",
        "name": "ZariWeave Banarasi Silk Blend Saree",
        "category": "Ethnic Wear",
        "sub_category": "Sarees",
        "price": 5499.0,
        "fit_notes": "Free size 5.5m with 0.8m unstitched blouse",
        "total_orders_count": 78,
        "size_chart": {"Free Size": "5.5m Saree + 0.8m Blouse"},
    },
    {
        "sku": "RTQ-FOT-715",
        "name": "StrideLite Mesh Running Sneakers",
        "category": "Footwear",
        "sub_category": "Sneakers",
        "price": 2499.0,
        "fit_notes": "Narrow toe-box; customers often size up",
        "total_orders_count": 160,
        "size_chart": {"UK7": "25.5 cm", "UK8": "26.5 cm", "UK9": "27.5 cm", "UK10": "28.5 cm"},
    },
    {
        "sku": "RTQ-JKT-822",
        "name": "MonsoonShield Hooded Windcheater",
        "category": "Outerwear",
        "sub_category": "Jackets",
        "price": 2199.0,
        "fit_notes": "Regular layering fit",
        "total_orders_count": 140,
        "size_chart": {"M": "Chest 41 in", "L": "Chest 43 in", "XL": "Chest 45 in"},
    },
]


MANDATORY_DEMO_SCENARIOS = [
    {
        "request_code": "RET-DEMO-001",
        "demo_scenario": "Scenario 1 — Genuine Damaged Product",
        "customer": {"ext": "CUST-D001", "name": "Ananya R.", "tenure": 145, "orders": 9, "returns": 1, "rate": 0.11, "seg": "Regular"},
        "product_sku": "RTQ-KUR-101",
        "order": {"ext": "ORD-9001", "value": 1499.0, "disc_used": True, "disc_pct": 15.0, "deliv": 4, "pay": "UPI", "size": "M"},
        "reason_text": "Kapda phata hua aaya hai sleeve ke paas and stitching is broken near collar.",
        "ground_truth": "genuine_quality",
    },
    {
        "request_code": "RET-DEMO-002",
        "demo_scenario": "Scenario 2 — Genuine Size Complaint",
        "customer": {"ext": "CUST-D002", "name": "Rohan M.", "tenure": 22, "orders": 1, "returns": 0, "rate": 0.0, "seg": "New Customer"},
        "product_sku": "RTQ-DNM-204",
        "order": {"ext": "ORD-9002", "value": 1899.0, "disc_used": False, "disc_pct": 0.0, "deliv": 3, "pay": "Card", "size": "32"},
        "reason_text": "32 size bahut chhota hai waist se tight hai, size chart se match nahi karta.",
        "ground_truth": "genuine_fit",
    },
    {
        "request_code": "RET-DEMO-003",
        "demo_scenario": "Scenario 3 — Potentially Suspicious Repeated Returns",
        "customer": {"ext": "CUST-D003", "name": "Vikram K.", "tenure": 210, "orders": 10, "returns": 7, "rate": 0.70, "seg": "High-Return"},
        "product_sku": "RTQ-SAR-603",
        "order": {"ext": "ORD-9003", "value": 5499.0, "disc_used": True, "disc_pct": 50.0, "deliv": 2, "pay": "COD", "size": "Free Size"},
        "reason_text": "dabba khali tha nothing inside box, already function over.",
        "ground_truth": "abusive",
    },
    {
        "request_code": "RET-DEMO-004",
        "demo_scenario": "Scenario 4 — Ambiguous Grievance",
        "customer": {"ext": "CUST-D004", "name": "Meera S.", "tenure": 65, "orders": 4, "returns": 1, "rate": 0.25, "seg": "Standard"},
        "product_sku": "RTQ-TSH-518",
        "order": {"ext": "ORD-9004", "value": 699.0, "disc_used": True, "disc_pct": 10.0, "deliv": 5, "pay": "UPI", "size": "L"},
        "reason_text": "not good",
        "ground_truth": "genuine_quality",
    },
]


def seed_database(db: Session, force: bool = False) -> dict:
    existing = db.query(ReturnRequest).count()
    if existing > 0 and not force:
        return {"seeded": False, "reason": "Database already contains return requests", "count": existing}

    if force:
        db.query(ReviewAction).delete()
        db.query(ModelPrediction).delete()
        db.query(ReturnRequest).delete()
        db.query(Order).delete()
        db.query(Customer).delete()
        db.query(Product).delete()
        db.query(ModelEvaluationRun).delete()
        db.query(AuditLog).delete()
        db.commit()

    now = datetime.now(timezone.utc)
    rng = np.random.default_rng(42)

    # 1. Seed Products
    sku_to_prod = {}
    for p in DEMO_PRODUCTS:
        prod = Product(
            sku=p["sku"],
            name=p["name"],
            category=p["category"],
            sub_category=p["sub_category"],
            price=p["price"],
            size_chart_json=json.dumps(p["size_chart"]),
            fit_notes=p["fit_notes"],
            total_orders_count=p["total_orders_count"],
        )
        db.add(prod)
        db.flush()
        sku_to_prod[p["sku"]] = prod

    # 2. Seed Mandatory 4 Demo Scenarios
    for idx, sc in enumerate(MANDATORY_DEMO_SCENARIOS):
        c_info = sc["customer"]
        cust = Customer(
            external_id=c_info["ext"],
            name_masked=c_info["name"],
            tenure_days=c_info["tenure"],
            prior_order_count=c_info["orders"],
            prior_return_count=c_info["returns"],
            prior_return_rate=c_info["rate"],
            segment=c_info["seg"],
        )
        db.add(cust)
        db.flush()

        prod = sku_to_prod[sc["product_sku"]]
        o_info = sc["order"]
        order = Order(
            external_id=o_info["ext"],
            customer_id=cust.id,
            product_id=prod.id,
            order_value=o_info["value"],
            discount_used=o_info["disc_used"],
            discount_pct=o_info["disc_pct"],
            delivery_days=o_info["deliv"],
            payment_method=o_info["pay"],
            ordered_size=o_info["size"],
            order_date=now - timedelta(days=idx + 3),
        )
        db.add(order)
        db.flush()

        analysis = decision_engine.analyze(
            order_value=o_info["value"],
            product_category=prod.category,
            discount_pct=o_info["disc_pct"],
            delivery_days=o_info["deliv"],
            payment_method=o_info["pay"],
            customer_tenure_days=c_info["tenure"],
            prior_return_rate=c_info["rate"],
            prior_return_count=c_info["returns"],
            reason_text=sc["reason_text"],
        )

        rr = ReturnRequest(
            request_code=sc["request_code"],
            order_id=order.id,
            customer_id=cust.id,
            product_id=prod.id,
            reason_text=sc["reason_text"],
            detected_language=analysis["detected_language"],
            text_signals_json=json.dumps(analysis["text_analysis"]),
            is_demo=True,
            demo_scenario=sc["demo_scenario"],
            ground_truth_label=sc["ground_truth"],
            created_at=now - timedelta(hours=(idx + 1) * 3),
        )
        db.add(rr)
        db.flush()

        pred = ModelPrediction(
            return_request_id=rr.id,
            decision=analysis["decision"],
            risk_score=analysis["risk_score"],
            confidence_score=analysis["confidence_score"],
            calibrated_probability=analysis["calibrated_probability"],
            is_calibrated=analysis["is_calibrated"],
            predicted_grievance=analysis["predicted_grievance"],
            model_mode=analysis["model_mode"],
            explanation_summary=analysis["explanation_summary"],
            structured_signals_json=json.dumps(analysis["structured_signals"]),
            text_signals_json=json.dumps(analysis["text_signals"]),
            risk_factors_json=json.dumps(analysis["risk_factors"]),
            genuine_factors_json=json.dumps(analysis["genuine_factors"]),
            recommended_checks_json=json.dumps(analysis["recommended_checks"]),
            feature_contributions_json=json.dumps(analysis["feature_contributions"]),
        )
        db.add(pred)

    # 3. Seed 96 additional realistic synthetic return requests (total = 100)
    quality_reasons = [
        "zipper broken on arrival and stitching loose",
        "kapda phata hai aur daag laga hua hai",
        "colour faded after checking, poor fabric quality",
        "silai kharaab hai button toot gaya hai",
        "received damged piece with small hole near pocket",
        "fabric quality is very cheap and torn at hem",
    ]
    fit_reasons_small = [
        "size M bahut chhota hai chest se tight hai",
        "runs small compared to size chart, shoulders tight",
        "waist is too tight, need one size larger",
        "kamar se tight hai aur sleeves chhoti hai",
        "toe box is very tight, size runs small",
    ]
    fit_reasons_large = [
        "size is too loose and length is extra long",
        "L size bahut bada hai fitting sahi nahi",
        "sleeves are too long and loose around waist",
    ]
    wrong_reasons = [
        "received wrong colour, ordered black got blue",
        "galat item bhej diya maine kurti order ki thi",
        "wrong size delivered ordered M got XL",
        "different product inside parcel than ordered",
    ]
    ambiguous_reasons = [
        "nahi chahiye",
        "not good",
        "return karna hai",
        "didn't like it",
    ]
    high_scrutiny_reasons = [
        "empty box received nothing inside parcel",
        "dabba khali tha andar patthar nikla",
        "party over returning item now, tag missing",
        "already wore once for wedding returning",
    ]

    prod_list = list(sku_to_prod.values())
    for i in range(1, 97):
        is_new = rng.random() < 0.25
        tenure = int(rng.integers(3, 29)) if is_new else int(rng.integers(35, 650))
        is_abusive = rng.random() < 0.14
        if is_abusive:
            prior_orders = int(rng.integers(5, 16))
            prior_returns = int(rng.integers(4, prior_orders))
            prior_rate = round(prior_returns / prior_orders, 2)
            seg = "High-Return"
        elif is_new:
            prior_orders = int(rng.integers(1, 3))
            prior_returns = int(rng.integers(0, 2))
            prior_rate = round(prior_returns / max(1, prior_orders), 2)
            seg = "New Customer"
        else:
            prior_orders = int(rng.integers(3, 22))
            prior_returns = int(rng.integers(0, max(1, int(prior_orders * 0.28))))
            prior_rate = round(prior_returns / prior_orders, 2)
            seg = "Regular"

        cust = Customer(
            external_id=f"CUST-{1000+i}",
            name_masked=f"Customer #{1000+i}",
            tenure_days=tenure,
            prior_order_count=prior_orders,
            prior_return_count=prior_returns,
            prior_return_rate=prior_rate,
            segment=seg,
        )
        db.add(cust)
        db.flush()

        # Bias fit complaints slightly toward Kurti, Denim, Sneakers for realistic product intelligence
        if not is_abusive and rng.random() < 0.45:
            prod = sku_to_prod[str(rng.choice(["RTQ-KUR-101", "RTQ-DNM-204", "RTQ-FOT-715", "RTQ-SHT-412"]))]
        else:
            prod = prod_list[int(rng.integers(0, len(prod_list)))]

        disc_pct = float(rng.choice([0, 10, 15, 20, 30, 50])) if is_abusive else float(rng.choice([0, 10, 15, 25]))
        pay = "COD" if (is_abusive and rng.random() < 0.7) else str(rng.choice(["UPI", "Card", "COD", "NetBanking"]))
        deliv = int(rng.integers(2, 8))

        order = Order(
            external_id=f"ORD-{2000+i}",
            customer_id=cust.id,
            product_id=prod.id,
            order_value=prod.price,
            discount_used=disc_pct > 0,
            discount_pct=disc_pct,
            delivery_days=deliv,
            payment_method=pay,
            ordered_size=str(rng.choice(["S", "M", "L", "XL"])),
            order_date=now - timedelta(days=int(rng.integers(2, 28))),
        )
        db.add(order)
        db.flush()

        if is_abusive:
            txt = str(rng.choice(high_scrutiny_reasons + ambiguous_reasons))
            gt = "abusive"
        else:
            r = rng.random()
            if prod.sku in ("RTQ-KUR-101", "RTQ-DNM-204", "RTQ-FOT-715") and r < 0.55:
                txt = str(rng.choice(fit_reasons_small))
                gt = "genuine_fit"
            elif prod.sku == "RTQ-SHT-412" and r < 0.50:
                txt = str(rng.choice(fit_reasons_large))
                gt = "genuine_fit"
            elif r < 0.35:
                txt = str(rng.choice(quality_reasons))
                gt = "genuine_quality"
            elif r < 0.70:
                txt = str(rng.choice(fit_reasons_small + fit_reasons_large))
                gt = "genuine_fit"
            elif r < 0.88:
                txt = str(rng.choice(wrong_reasons))
                gt = "genuine_wrong_item"
            else:
                txt = str(rng.choice(ambiguous_reasons))
                gt = "genuine_quality"

        analysis = decision_engine.analyze(
            order_value=prod.price,
            product_category=prod.category,
            discount_pct=disc_pct,
            delivery_days=deliv,
            payment_method=pay,
            customer_tenure_days=tenure,
            prior_return_rate=prior_rate,
            prior_return_count=prior_returns,
            reason_text=txt,
        )

        rr = ReturnRequest(
            request_code=f"RET-{3000+i}",
            order_id=order.id,
            customer_id=cust.id,
            product_id=prod.id,
            reason_text=txt,
            detected_language=analysis["detected_language"],
            text_signals_json=json.dumps(analysis["text_analysis"]),
            is_demo=True,
            demo_scenario=None,
            ground_truth_label=gt,
            created_at=now - timedelta(days=int(rng.integers(0, 14)), hours=int(rng.integers(0, 23))),
        )
        db.add(rr)
        db.flush()

        pred = ModelPrediction(
            return_request_id=rr.id,
            decision=analysis["decision"],
            risk_score=analysis["risk_score"],
            confidence_score=analysis["confidence_score"],
            calibrated_probability=analysis["calibrated_probability"],
            is_calibrated=analysis["is_calibrated"],
            predicted_grievance=analysis["predicted_grievance"],
            model_mode=analysis["model_mode"],
            explanation_summary=analysis["explanation_summary"],
            structured_signals_json=json.dumps(analysis["structured_signals"]),
            text_signals_json=json.dumps(analysis["text_signals"]),
            risk_factors_json=json.dumps(analysis["risk_factors"]),
            genuine_factors_json=json.dumps(analysis["genuine_factors"]),
            recommended_checks_json=json.dumps(analysis["recommended_checks"]),
            feature_contributions_json=json.dumps(analysis["feature_contributions"]),
        )
        db.add(pred)

        # Add a few sample human reviews for realism
        if i in (3, 12, 27):
            rev = ReviewAction(
                return_request_id=rr.id,
                original_ai_decision=analysis["decision"],
                final_human_decision="AUTO-APPROVE" if analysis["decision"] == "INSPECT" else analysis["decision"],
                reviewer_name="Ops Lead (Demo)",
                action_type="override" if analysis["decision"] == "INSPECT" else "approve",
                review_note="Verified packaging note with courier; approved customer return.",
                is_override=(analysis["decision"] == "INSPECT"),
            )
            db.add(rev)

    # 4. Persist Evaluation Runs (train, validation, test) from actual model evaluation
    for split_name, ev in decision_engine.eval_runs.items():
        db.add(
            ModelEvaluationRun(
                split_name=ev.split_name,
                dataset_source=ev.dataset_source,
                sample_count=ev.sample_count,
                cost_ratio_fp_to_fn=ev.cost_ratio_fp_to_fn,
                precision_abusive=ev.precision_abusive,
                recall_abusive=ev.recall_abusive,
                f1_abusive=ev.f1_abusive,
                fpr=ev.fpr,
                fnr=ev.fnr,
                raw_accuracy=ev.raw_accuracy,
                cost_weighted_accuracy=ev.cost_weighted_accuracy,
                total_cost=ev.total_cost,
                confusion_matrix_json=json.dumps(ev.confusion_matrix),
                decision_distribution_json=json.dumps(ev.decision_distribution),
                calibration_bins_json=json.dumps(ev.calibration_bins),
                is_demo=ev.is_demo,
            )
        )

    db.add(
        AuditLog(
            entity_type="system",
            entity_id="seed_demo",
            action="initialize_demo_dataset",
            actor="system",
            details_json=json.dumps({"total_seeded_returns": 100, "demo_scenarios": 4}),
        )
    )
    db.commit()
    return {"seeded": True, "count": 100}
