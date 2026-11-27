import os
import joblib
import numpy as np
import pandas as pd
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import FoodLog, LabReport, SymptomAssessment, User

router = APIRouter(prefix="/ml", tags=["Nutritional Deficiency Prediction"])

# Path to the trained Random Forest multi-label model file
MODEL_PATH = os.path.join(
    os.path.dirname(os.path.dirname(__file__)), "ml_models", "deficiency_model.pkl"
)


# Updates the ML probability score using Bayes' Theorem when blood lab data is available
def bayesian_update(prior_prob: float, lab_low: bool, lab_available: bool) -> float:
    if not lab_available:
        return prior_prob
    # Higher likelihood if lab marker is below normal threshold
    likelihood_if_deficient = 0.88 if lab_low else 0.15
    likelihood_if_healthy = 0.12 if lab_low else 0.85
    numerator = prior_prob * likelihood_if_deficient
    denominator = numerator + (1.0 - prior_prob) * likelihood_if_healthy
    return round(numerator / denominator, 4) if denominator > 0 else prior_prob


# Main prediction endpoint: combines food diary, symptoms, and lab values
@router.get("/predict/{user_id}")
def predict_deficiencies(user_id: int, db: Session = Depends(get_db)):
    if not os.path.exists(MODEL_PATH):
        raise HTTPException(
            status_code=500,
            detail="Trained ML model not found. Please run ml_workspace/train_model.py first.",
        )

    # Fetch user profile, food logs, latest symptoms, and latest blood report
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    logs = db.query(FoodLog).filter(FoodLog.user_id == user_id).all()
    symptom = (
        db.query(SymptomAssessment)
        .filter(SymptomAssessment.user_id == user_id)
        .order_by(SymptomAssessment.id.desc())
        .first()
    )
    lab = (
        db.query(LabReport)
        .filter(LabReport.user_id == user_id)
        .order_by(LabReport.id.desc())
        .first()
    )

    # Calculate daily average nutrient intake from logged meals
    n_days = max(len(set(x.log_date for x in logs)), 1)
    avg_cal = sum(x.calories for x in logs) / n_days if logs else 1800.0
    avg_pro = sum(x.protein_g for x in logs) / n_days if logs else 50.0
    avg_iron = sum(x.iron_mg for x in logs) / n_days if logs else 9.0
    avg_calc = sum(x.calcium_mg for x in logs) / n_days if logs else 600.0
    avg_vitd = sum(x.vitamin_d_iu for x in logs) / n_days if logs else 250.0
    avg_b12 = sum(x.vitamin_b12_mcg for x in logs) / n_days if logs else 1.8

    # Prepare feature vector matching the model training columns
    features_dict = {
        "age": user.age or 28,
        "gender_female": 1 if (user.gender or "").lower() == "female" else 0,
        "calories": avg_cal,
        "protein_g": avg_pro,
        "iron_mg": avg_iron,
        "calcium_mg": avg_calc,
        "vitamin_d_iu": avg_vitd,
        "vitamin_b12_mcg": avg_b12,
        "fatigue_score": symptom.fatigue_score if symptom else 1,
        "hair_loss_score": symptom.hair_loss_score if symptom else 0,
        "skin_issues_score": symptom.skin_issues_score if symptom else 0,
        "muscle_weakness_score": symptom.muscle_weakness_score if symptom else 1,
        "mood_changes_score": symptom.mood_changes_score if symptom else 0,
    }

    # Load model artifact and SHAP explainers
    artifact = joblib.load(MODEL_PATH)
    model = artifact["model"]
    feature_cols = artifact["features"]
    target_cols = artifact["targets"]
    explainers = artifact["explainers"]

    X_input = pd.DataFrame([features_dict])[feature_cols]
    probas = model.predict_proba(X_input)

    predictions = []
    for idx, nutrient in enumerate(target_cols):
        # Extract base probability of deficiency from Random Forest classifier
        raw_prob = float(probas[idx][0][1]) if probas[idx].shape[1] > 1 else float(probas[idx][0][0])
        raw_prob = min(max(raw_prob, 0.05), 0.95)

        # Check clinical thresholds if blood report is available
        lab_available = False
        lab_low = False
        if lab:
            if nutrient == "Iron" and (lab.iron is not None or lab.hemoglobin is not None):
                lab_available = True
                lab_low = (lab.iron is not None and lab.iron < 60) or (lab.hemoglobin is not None and lab.hemoglobin < 12.0)
            elif nutrient == "Vitamin_D" and lab.vitamin_d is not None:
                lab_available = True
                lab_low = lab.vitamin_d < 30.0
            elif nutrient == "Vitamin_B12" and lab.vitamin_b12 is not None:
                lab_available = True
                lab_low = lab.vitamin_b12 < 200.0
            elif nutrient == "Calcium" and lab.calcium is not None:
                lab_available = True
                lab_low = lab.calcium < 8.5

        # Refine risk score with Bayesian updating
        final_prob = bayesian_update(raw_prob, lab_low, lab_available)
        risk_score = round(final_prob * 100, 1)

        # Compute SHAP values to explain top 3 factors driving this prediction
        shap_vals = explainers[nutrient].shap_values(X_input)
        if isinstance(shap_vals, list):
            sv = shap_vals[1][0]
        elif len(np.array(shap_vals).shape) == 3:
            sv = np.array(shap_vals)[0, :, 1]
        else:
            sv = np.array(shap_vals)[0]

        top_indices = np.argsort(np.abs(sv))[::-1][:3]
        top_factors = [
            {
                "factor": feature_cols[i],
                "value": round(float(X_input.iloc[0, i]), 2),
                "impact": round(float(sv[i]), 4),
            }
            for i in top_indices
        ]

        severity = "High" if risk_score >= 70 else ("Moderate" if risk_score >= 40 else "Low")

        predictions.append({
            "nutrient": nutrient,
            "risk_score_percent": risk_score,
            "severity": severity,
            "bayesian_lab_applied": lab_available,
            "confidence_level": "High (Lab + Dietary + Symptoms)" if lab_available else "Medium (Dietary + Symptoms)",
            "top_contributing_factors": top_factors,
        })

    # Sort nutrients from highest deficiency risk to lowest
    predictions.sort(key=lambda x: x["risk_score_percent"], reverse=True)

    return {
        "user_id": user_id,
        "lab_report_used": lab is not None,
        "deficiency_predictions": predictions,
    }