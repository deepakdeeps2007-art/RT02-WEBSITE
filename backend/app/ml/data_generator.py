import json
import random
from datetime import datetime, timedelta, timezone
from typing import Dict, List, Tuple

PRODUCT_CATALOG: List[Dict] = [
    {
        "sku": "SKU-KUR-101",
        "name": "Aarav Festive Cotton Kurta",
        "category": "Ethnic Wear",
        "sub_category": "Kurtas",
        "price": 1499.0,
        "size_chart": {"S": "Chest 38\"", "M": "Chest 40\"", "L": "Chest 42\"", "XL": "Chest 44\""},
        "fit_notes": "Chest runs ~1.5 inches smaller than standard Indian sizing",
        "total_orders": 640,
        "fit_issue_bias": 0.42,
        "quality_issue_bias": 0.12,
    },
    {
        "sku": "SKU-JNS-204",
        "name": "UrbanSlim Stretch Denim Jeans",
        "category": "Apparel",
        "sub_category": "Bottomwear",
        "price": 1899.0,
        "size_chart": {"30": "Waist 30\"", "32": "Waist 32\"", "34": "Waist 34\"", "36": "Waist 36\""},
        "fit_notes": "Waist runs tight by 1 size after first wash",
        "total_orders": 780,
        "fit_issue_bias": 0.38,
        "quality_issue_bias": 0.10,
    },
    {
        "sku": "SKU-DRS-309",
        "name": "Meera Floral Georgette Midi Dress",
        "category": "Apparel",
        "sub_category": "Dresses",
        "price": 2299.0,
        "size_chart": {"S": "Bust 34\"", "M": "Bust 36\"", "L": "Bust 38\"", "XL": "Bust 40\""},
        "fit_notes": "True to size; delicate zipper seam",
        "total_orders": 520,
        "fit_issue_bias": 0.16,
        "quality_issue_bias": 0.32,
    },
    {
        "sku": "SKU-SHU-412",
        "name": "StridePro Mesh Running Sneakers",
        "category": "Footwear",
        "sub_category": "Sports Shoes",
        "price": 2799.0,
        "size_chart": {"UK7": "25.5cm", "UK8": "26.5cm", "UK9": "27.5cm", "UK10": "28.5cm"},
        "fit_notes": "Narrow toe box; consider sizing up for wide feet",
        "total_orders": 590,
        "fit_issue_bias": 0.34,
        "quality_issue_bias": 0.14,
    },
    {
        "sku": "SKU-TSH-505",
        "name": "CoreWeave Oversized Tee",
        "category": "Apparel",
        "sub_category": "Topwear",
        "price": 699.0,
        "size_chart": {"S": "Chest 40\"", "M": "Chest 42\"", "L": "Chest 44\"", "XL": "Chest 46\""},
        "fit_notes": "Relaxed oversized fit",
        "total_orders": 950,
        "fit_issue_bias": 0.14,
        "quality_issue_bias": 0.15,
    },
    {
        "sku": "SKU-SAR-608",
        "name": "Kanchipuram Art Silk Saree",
        "category": "Ethnic Wear",
        "sub_category": "Sarees",
        "price": 3499.0,
        "size_chart": {"Free": "5.5m + 0.8m blouse"},
        "fit_notes": "Free size",
        "total_orders": 340,
        "fit_issue_bias": 0.04,
        "quality_issue_bias": 0.22,
    },
    {
        "sku": "SKU-BAG-701",
        "name": "Nomad Faux-Leather Tote Bag",
        "category": "Accessories",
        "sub_category": "Bags",
        "price": 1299.0,
        "size_chart": {"OneSize": "38cm x 30cm"},
        "fit_notes": "Standard capacity",
        "total_orders": 480,
        "fit_issue_bias": 0.03,
        "quality_issue_bias": 0.28,
    },
    {
        "sku": "SKU-JKT-815",
        "name": "Alpine Quilted Winter Jacket",
        "category": "Outerwear",
        "sub_category": "Jackets",
        "price": 3999.0,
        "size_chart": {"M": "Chest 41\"", "L": "Chest 43\"", "XL": "Chest 45\""},
        "fit_notes": "Standard regular fit",
        "total_orders": 310,
        "fit_issue_bias": 0.18,
        "quality_issue_bias": 0.16,
    },
]

QUALITY_TEXTS = [
    "Zipper broken on arrival and stitching is coming apart near shoulder",
    "kapda phataa hua aaya hai aur silai bhi kharab hai",
    "Received stained shirt with colour fading on collar, very poor quality",
    "button tuta hua tha aur fabric mein chhed hai, bilkul bekar quality",
    "Sole separated on left shoe right out of the box, defective piece",
    "Stitchng defect on side seam and fabric has oil stain",
]

FIT_TEXTS = [
    "Ordered M size as per chart but chest is too tight, runs small",
    "kamar se bahut tight hai aur lambai bhi chhota hai",
    "Size L feels like M, shoulders are very tight and sleeves short",
    "fitting sahi nahi hai, waist bahut loose hai",
    "Shoe toe box is too narrow, UK8 feels like UK7, does not fit",
    "Size chart says 40 chest but actual kurta is much smaller",
]

WRONG_ITEM_TEXTS = [
    "Received completely different colour and wrong size XL instead of M",
    "galat item bhej diya hai, maine blue kurta mangaya tha black aaya",
    "Package had a different product than what I ordered",
    "wrong product delivered, alag rang aur galat size hai",
    "Ordered denim jeans but received cotton chinos instead",
]

ABUSIVE_TEXTS = [
    "Empty box delivered, nothing inside package when opened",
    "dabba khali tha, andar kuch nahi tha sirf patthar nikla",
    "Already wore it once, function over now returning because fit ok",
    "Box khali aaya hai, refund jaldi karo",
    "Product not needed anymore after wedding over, tag missing",
    "Empty package received, soap bar inside instead of jacket",
    "Want refund immediately, item not as expected after event over",
]

AMBIGUOUS_TEXTS = [
    "not good",
    "return karna hai",
    "nahi chahiye",
    "issue",
    "bad",
    "ok nahi hai",
]

PAYMENT_METHODS = ["UPI", "Card", "COD", "NetBanking", "Wallet"]


def generate_synthetic_dataset(n_records: int = 1200, seed: int = 42) -> Tuple[List[Dict], List[Dict]]:
    """
    Generate realistic synthetic RT-02 return records + 4 mandatory demo scenarios.
    Returns (catalog, records).
    """
    rng = random.Random(seed)
    now = datetime.now(timezone.utc)
    records: List[Dict] = []

    # 4 Mandatory Demonstration Scenarios (A, B, C, D)
    demo_scenarios = [
        {
            "request_code": "RET-DEMO-A",
            "customer_ext_id": "CUST-DEMO-101",
            "customer_name": "Ananya R. (Demo)",
            "tenure_days": 240,
            "prior_order_count": 9,
            "prior_return_count": 1,
            "prior_return_rate": 0.11,
            "segment": "Regular",
            "sku": "SKU-DRS-309",
            "order_value": 2299.0,
            "discount_used": True,
            "discount_pct": 10.0,
            "delivery_days": 3,
            "payment_method": "UPI",
            "ordered_size": "M",
            "reason_text": "Kapda phata hua aaya hai sleeve ke paas.",
            "ground_truth_label": "genuine_quality",
            "is_demo": True,
            "demo_scenario": "Scenario A - Genuine Damaged Product",
            "created_at": now - timedelta(hours=3),
        },
        {
            "request_code": "RET-DEMO-B",
            "customer_ext_id": "CUST-DEMO-102",
            "customer_name": "Karthik M. (Demo)",
            "tenure_days": 18,
            "prior_order_count": 2,
            "prior_return_count": 0,
            "prior_return_rate": 0.0,
            "segment": "New",
            "sku": "SKU-KUR-101",
            "order_value": 1499.0,
            "discount_used": False,
            "discount_pct": 0.0,
            "delivery_days": 4,
            "payment_method": "Card",
            "ordered_size": "L",
            "reason_text": "Size is too tight. It does not fit properly.",
            "ground_truth_label": "genuine_fit",
            "is_demo": True,
            "demo_scenario": "Scenario B - Genuine Fit Complaint (New Customer)",
            "created_at": now - timedelta(hours=5),
        },
        {
            "request_code": "RET-DEMO-C",
            "customer_ext_id": "CUST-DEMO-103",
            "customer_name": "Rohan V. (Demo)",
            "tenure_days": 145,
            "prior_order_count": 11,
            "prior_return_count": 7,
            "prior_return_rate": 0.64,
            "segment": "High-Frequency",
            "sku": "SKU-JKT-815",
            "order_value": 3999.0,
            "discount_used": True,
            "discount_pct": 40.0,
            "delivery_days": 2,
            "payment_method": "COD",
            "ordered_size": "XL",
            "reason_text": "Empty box delivered, dabba khali tha and tag missing.",
            "ground_truth_label": "abusive",
            "is_demo": True,
            "demo_scenario": "Scenario C - Suspicious Repeated Return Behaviour",
            "created_at": now - timedelta(hours=7),
        },
        {
            "request_code": "RET-DEMO-D",
            "customer_ext_id": "CUST-DEMO-104",
            "customer_name": "Priya S. (Demo)",
            "tenure_days": 95,
            "prior_order_count": 5,
            "prior_return_count": 2,
            "prior_return_rate": 0.40,
            "segment": "Standard",
            "sku": "SKU-TSH-505",
            "order_value": 699.0,
            "discount_used": True,
            "discount_pct": 15.0,
            "delivery_days": 5,
            "payment_method": "UPI",
            "ordered_size": "M",
            "reason_text": "Return karna hai, not good.",
            "ground_truth_label": "genuine_fit",
            "is_demo": True,
            "demo_scenario": "Scenario D - Ambiguous Return Request",
            "created_at": now - timedelta(hours=9),
        },
    ]
    records.extend(demo_scenarios)

    # Generate remaining synthetic records
    for i in range(n_records - len(demo_scenarios)):
        prod = rng.choice(PRODUCT_CATALOG)
        roll = rng.random()
        # ~14% abusive, ~26% quality, ~38% fit, ~22% wrong_item (with SKU-specific biases)
        if roll < 0.14:
            label = "abusive"
        elif roll < 0.14 + prod["fit_issue_bias"]:
            label = "genuine_fit"
        elif roll < 0.14 + prod["fit_issue_bias"] + prod["quality_issue_bias"]:
            label = "genuine_quality"
        else:
            label = "genuine_wrong_item"

        tenure_days = rng.randint(3, 30) if rng.random() < 0.24 else rng.randint(31, 720)
        if label == "abusive":
            prior_orders = rng.randint(5, 22)
            prior_returns = rng.randint(max(3, int(prior_orders * 0.40)), prior_orders)
            payment = rng.choices(["COD", "UPI", "Card"], weights=[0.55, 0.25, 0.20])[0]
            discount_pct = rng.choice([20.0, 30.0, 40.0, 50.0])
            # 15% of abusive cases use plausible-sounding excuses (realistic ambiguity)
            reason = rng.choice(FIT_TEXTS + QUALITY_TEXTS) if rng.random() < 0.15 else rng.choice(ABUSIVE_TEXTS)
            order_val = prod["price"] * rng.uniform(0.9, 1.4)
        else:
            prior_orders = rng.randint(1, 3) if tenure_days <= 30 else rng.randint(2, 20)
            # 5% of genuine established customers also have higher prior return counts (e.g. sizing issues)
            if tenure_days > 30 and prior_orders >= 4 and rng.random() < 0.05:
                prior_returns = rng.randint(3, min(5, prior_orders))
            else:
                prior_returns = rng.randint(0, min(2, prior_orders))
            payment = rng.choice(PAYMENT_METHODS)
            discount_pct = rng.choice([0.0, 0.0, 10.0, 15.0, 20.0])
            order_val = prod["price"] * rng.uniform(0.85, 1.15)
            if rng.random() < 0.06:
                reason = rng.choice(AMBIGUOUS_TEXTS)
            elif label == "genuine_quality":
                reason = rng.choice(QUALITY_TEXTS)
            elif label == "genuine_fit":
                reason = rng.choice(FIT_TEXTS)
            else:
                reason = rng.choice(WRONG_ITEM_TEXTS)

        prior_rate = round(prior_returns / max(1, prior_orders), 3)
        days_ago = rng.randint(0, 29)
        hours_ago = rng.randint(0, 23)
        created_at = now - timedelta(days=days_ago, hours=hours_ago)
        sizes = list(prod["size_chart"].keys())

        records.append(
            {
                "request_code": f"RET-{10000 + i}",
                "customer_ext_id": f"CUST-{2000 + (i % 450)}",
                "customer_name": f"Customer #{2000 + (i % 450)}",
                "tenure_days": tenure_days,
                "prior_order_count": prior_orders,
                "prior_return_count": prior_returns,
                "prior_return_rate": prior_rate,
                "segment": "New" if tenure_days <= 30 else ("High-Frequency" if prior_rate >= 0.45 else "Regular"),
                "sku": prod["sku"],
                "order_value": round(order_val, 2),
                "discount_used": discount_pct > 0,
                "discount_pct": discount_pct,
                "delivery_days": rng.randint(2, 8),
                "payment_method": payment,
                "ordered_size": rng.choice(sizes),
                "reason_text": reason,
                "ground_truth_label": label,
                "is_demo": True,
                "demo_scenario": None,
                "created_at": created_at,
            }
        )

    return PRODUCT_CATALOG, records
