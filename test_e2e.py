"""
NutriScan AI - End-to-End Pipeline & API Verification Script
"""

import json
import os
import sys

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ROOT_DIR, "backend"))

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def main():
    # 1. Verify root & OpenAPI health
    res = client.get("/")
    assert res.status_code == 200, f"Root check failed: {res.status_code}"

    # 2. Verify ML model & benchmark artifacts exist
    model_path = os.path.join(ROOT_DIR, "backend", "app", "ml_models", "deficiency_model.pkl")
    eval_path = os.path.join(ROOT_DIR, "backend", "app", "ml_models", "model_evaluation.json")
    assert os.path.exists(model_path), "Missing deficiency_model.pkl"
    assert os.path.exists(eval_path), "Missing model_evaluation.json"

    with open(eval_path, "r", encoding="utf-8") as f:
        eval_data = json.load(f)
    assert "model_benchmark" in eval_data, "Missing model_benchmark in evaluation report"

    # 3. Verify food search endpoint
    search_res = client.get("/diary/search-food?query=dal")
    assert search_res.status_code == 200, f"Food search failed: {search_res.status_code}"

    print("E2E VERIFICATION PASSED: Backend routes, food search, and ML benchmark artifacts are healthy.")

if __name__ == "__main__":
    main()