import os
from pathlib import Path
from pydantic import BaseModel

BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseModel):
    app_name: str = "RETURNIQ"
    app_version: str = "1.0.0"
    event_name: str = "ZENITH'26 – The AI Voyage"
    domain: str = "Retail"
    problem_id: str = "RT-02"
    database_url: str = os.getenv("DATABASE_URL", f"sqlite:///{(BASE_DIR / 'returniq.db').as_posix()}")
    cors_origins: list[str] = os.getenv(
        "CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000"
    ).split(",")
    wrong_block_cost: float = float(os.getenv("WRONG_BLOCK_COST", "10.0"))
    missed_fraud_cost: float = float(os.getenv("MISSED_FRAUD_COST", "1.0"))
    auto_approve_threshold: float = float(os.getenv("AUTO_APPROVE_THRESHOLD", "0.4167"))
    escalate_threshold: float = float(os.getenv("ESCALATE_THRESHOLD", "0.9694"))
    demo_mode: bool = os.getenv("DEMO_MODE", "true").lower() == "true"


settings = Settings()
