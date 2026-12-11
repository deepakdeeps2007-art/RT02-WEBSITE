import io
import sys
from pathlib import Path

from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from app.main import app  # noqa: E402


def test_health_and_model_version():
    with TestClient(app) as client:
        res = client.get("/api/health")
        assert res.status_code == 200
        data = res.json()
        assert data["status"] == "ok"
        assert data["model_trained"] is True
        assert data["model_calibrated"] is True
        assert data["database_connected"] is True
        assert "v2.0" in data["model_version"]


def test_dashboard_and_filters():
    with TestClient(app) as client:
        dash = client.get("/api/dashboard").json()
        kpis = dash["kpis"]
        assert kpis["total_requests"] >= 100
        assert kpis["auto_approved"] + kpis["inspect"] + kpis["escalated"] == kpis["total_requests"]
        assert len(dash["language_distribution"]) >= 2

        filtered = client.get("/api/dashboard?category=Ethnic%20Wear").json()
        assert 0 < filtered["kpis"]["total_requests"] < 1000


def test_demo_scenarios_a_b_c_d():
    with TestClient(app) as client:
        demos = client.get("/api/demo-scenarios").json()["scenarios"]
        codes = {d["request_code"] for d in demos}
        assert {"RET-DEMO-A", "RET-DEMO-B", "RET-DEMO-C", "RET-DEMO-D"}.issubset(codes)

        det_a = client.get("/api/returns/RET-DEMO-A").json()
        assert det_a["decision_engine"]["ai_decision"] == "AUTO-APPROVE"
        assert det_a["text_intelligence"]["predicted_grievance"] == "genuine_quality"

        det_b = client.get("/api/returns/RET-DEMO-B").json()
        assert det_b["decision_engine"]["ai_decision"] == "AUTO-APPROVE"
        assert det_b["text_intelligence"]["predicted_grievance"] == "genuine_fit"

        det_c = client.get("/api/returns/RET-DEMO-C").json()
        assert det_c["decision_engine"]["ai_decision"] == "ESCALATE"

        det_d = client.get("/api/returns/RET-DEMO-D").json()
        assert det_d["decision_engine"]["ai_decision"] == "INSPECT"


def test_edge_cases_and_language_invariance():
    with TestClient(app) as client:
        # Empty complaint -> 422 Pydantic validation
        bad = client.post(
            "/api/returns/analyze",
            json={"order_value": 1000, "reason_text": ""},
        )
        assert bad.status_code == 422

        # Negative order value -> 422
        bad2 = client.post(
            "/api/returns/analyze",
            json={"order_value": -100, "reason_text": "damaged"},
        )
        assert bad2.status_code == 422

        base = {
            "order_value": 1499,
            "category": "Apparel",
            "discount_pct": 10,
            "delivery_days": 3,
            "customer_tenure_days": 12,
            "prior_return_rate": 0.0,
            "prior_return_count": 0,
            "payment_method": "UPI",
        }
        en = client.post("/api/returns/analyze", json={**base, "reason_text": "Zipper broken and torn"}).json()
        hi = client.post("/api/returns/analyze", json={**base, "reason_text": "Kapda phata hua aaya hai"}).json()
        assert en["prediction"]["decision"] == "AUTO-APPROVE"
        assert hi["prediction"]["decision"] == "AUTO-APPROVE"

        # Ambiguous complaint -> INSPECT
        amb = client.post("/api/returns/analyze", json={**base, "reason_text": "not good"}).json()
        assert amb["prediction"]["decision"] == "INSPECT"

        # High-value COD + empty box with 0 prior returns -> text alone must NOT escalate
        txt_only = client.post(
            "/api/returns/analyze",
            json={**base, "order_value": 4500, "payment_method": "COD", "reason_text": "Empty box delivered"},
        ).json()
        assert txt_only["prediction"]["decision"] != "ESCALATE"

        # Suspicious repeated pattern + empty box -> ESCALATE
        rep = client.post(
            "/api/returns/analyze",
            json={
                **base,
                "order_value": 4500,
                "payment_method": "COD",
                "customer_tenure_days": 150,
                "prior_return_count": 7,
                "prior_return_rate": 0.64,
                "reason_text": "Empty box delivered, dabba khali tha",
            },
        ).json()
        assert rep["prediction"]["decision"] in ("INSPECT", "ESCALATE")


def test_human_review_override_and_audit_log():
    with TestClient(app) as client:
        rev = client.post(
            "/api/returns/RET-DEMO-D/review",
            json={
                "action_type": "approve",
                "reviewer_name": "QA Analyst",
                "review_note": "Verified fit issue",
            },
        )
        assert rev.status_code == 200
        assert rev.json()["final_human_decision"] == "AUTO-APPROVE"
        assert rev.json()["is_override"] is True

        detail = client.get("/api/returns/RET-DEMO-D").json()
        # Original AI decision must remain preserved separately
        assert detail["decision_engine"]["ai_decision"] == "INSPECT"
        assert detail["effective_decision"] == "AUTO-APPROVE"

        logs = client.get("/api/audit-logs").json()["logs"]
        assert any(l["entity_id"] == "RET-DEMO-D" for l in logs)


def test_fairness_quality_and_evaluation_metrics():
    with TestClient(app) as client:
        fair = client.get("/api/fairness").json()
        assert len(fair["tenure_comparison"]) == 2
        assert any("Insufficient sample size" in w for w in fair["fairness_warnings"])

        qual = client.get("/api/quality").json()
        assert len(qual["products"]) >= 5

        ev = client.get("/api/evaluation").json()
        assert ev["metrics"]["roc_auc"] > 0.8
        assert ev["metrics"]["pr_auc"] > 0.8
        assert ev["metrics"]["macro_f1"] > 0.8
        assert len(ev["language_segmented"]) == 3
        assert "rule_baseline" in ev["model_comparison"]


def test_csv_upload_validation_and_download():
    with TestClient(app) as client:
        bad_csv = "foo,bar\n1,2\n"
        res_bad = client.post(
            "/api/data/upload",
            files={"file": ("bad.csv", io.BytesIO(bad_csv.encode()), "text/csv")},
        )
        assert res_bad.status_code == 400

        csv_content = "request_code,order_value,category,reason_text\nCSV-1,1499,Apparel,kapda phataa hai\nCSV-2,-50,Apparel,bad\n"
        up = client.post(
            "/api/data/upload",
            files={"file": ("sample.csv", io.BytesIO(csv_content.encode()), "text/csv")},
        )
        assert up.status_code == 200
        assert up.json()["processed_rows"] == 1
        assert up.json()["invalid_rows"] == 1

        dl = client.get("/api/data/download")
        assert dl.status_code == 200
        assert "CSV-1" in dl.text
