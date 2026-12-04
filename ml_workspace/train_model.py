"""
NutriScan AI - Multi-Model Nutritional Deficiency Training & Benchmark Pipeline

Benchmarks Random Forest, Gradient Boosting, and Neural Network (MLP) classifiers
across 10 macro- and micronutrient targets calibrated against FSSAI / ICMR-NIN
reference thresholds, then serializes the production Random Forest model and SHAP
TreeExplainers for real-time inference.
"""

import json
import os
import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import GradientBoostingClassifier, RandomForestClassifier
from sklearn.metrics import accuracy_score, f1_score
from sklearn.model_selection import train_test_split
from sklearn.multioutput import MultiOutputClassifier
from sklearn.neural_network import MLPClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
import shap

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATASET_DIR = os.path.join(BASE_DIR, "ml_workspace", "datasets")
MODEL_DIR = os.path.join(BASE_DIR, "backend", "app", "ml_models")
os.makedirs(DATASET_DIR, exist_ok=True)
os.makedirs(MODEL_DIR, exist_ok=True)

FSSAI_FOOD_PATH = os.path.join(DATASET_DIR, "fssai_icmr_indian_foods.csv")

NUTRIENTS = [
    "iron",
    "vitamin_d",
    "vitamin_b12",
    "calcium",
    "protein",
    "vitamin_c",
    "zinc",
    "magnesium",
    "folate_b9",
    "vitamin_a",
]

FEATURE_COLS = [
    "age",
    "gender_female",
    "calories",
    "protein_g",
    "iron_mg",
    "calcium_mg",
    "vitamin_d_iu",
    "vitamin_b12_mcg",
    "fatigue_score",
    "hair_loss_score",
    "skin_issues_score",
    "muscle_weakness_score",
    "mood_changes_score",
]


def load_fssai_meal_baselines(csv_path: str) -> pd.DataFrame:
    """Load FSSAI / ICMR-NIN Indian food composition table for intake simulation."""
    if not os.path.exists(csv_path):
        raise FileNotFoundError(f"FSSAI Indian food dataset not found at {csv_path}")
    return pd.read_csv(csv_path)


def generate_calibrated_cohort(food_df: pd.DataFrame, n_samples: int = 2400, seed: int = 42):
    """Simulate daily Indian dietary intake from FSSAI food items paired with clinical symptom scores."""
    rng = np.random.default_rng(seed)

    n_foods = len(food_df)
    portion_matrix = rng.uniform(0.0, 2.2, size=(n_samples, n_foods))
    active_mask = rng.binomial(1, 0.28, size=(n_samples, n_foods))
    portions = portion_matrix * active_mask

    calories = np.clip(portions @ food_df["calories_per_100g"].values, 850, 3400)
    protein_g = np.clip(portions @ food_df["protein_per_100g"].values, 18, 145)
    iron_mg = np.clip(portions @ food_df["iron_mg_per_100g"].values, 2.0, 35.0)
    calcium_mg = np.clip(portions @ food_df["calcium_mg_per_100g"].values, 150, 1500)
    vitamin_d_iu = np.clip(portions @ food_df["vitamin_d_iu_per_100g"].values, 0, 1000)
    vitamin_b12_mcg = np.clip(portions @ food_df["vitamin_b12_mcg_per_100g"].values, 0, 8.0)

    age = rng.integers(18, 66, size=n_samples)
    gender_female = rng.integers(0, 2, size=n_samples)

    fatigue_score = rng.integers(0, 4, size=n_samples)
    hair_loss_score = rng.integers(0, 4, size=n_samples)
    skin_issues_score = rng.integers(0, 4, size=n_samples)
    muscle_weakness_score = rng.integers(0, 4, size=n_samples)
    mood_changes_score = rng.integers(0, 4, size=n_samples)

    features_df = pd.DataFrame({
        "age": age,
        "gender_female": gender_female,
        "calories": np.round(calories, 2),
        "protein_g": np.round(protein_g, 2),
        "iron_mg": np.round(iron_mg, 2),
        "calcium_mg": np.round(calcium_mg, 2),
        "vitamin_d_iu": np.round(vitamin_d_iu, 2),
        "vitamin_b12_mcg": np.round(vitamin_b12_mcg, 2),
        "fatigue_score": fatigue_score,
        "hair_loss_score": hair_loss_score,
        "skin_issues_score": skin_issues_score,
        "muscle_weakness_score": muscle_weakness_score,
        "mood_changes_score": mood_changes_score,
    })

    iron_rda = np.where(features_df["gender_female"] == 1, 15.0, 11.0)
    targets_df = pd.DataFrame(index=features_df.index)
    targets_df["iron"] = ((features_df["iron_mg"] < iron_rda) | ((features_df["gender_female"] == 1) & (features_df["fatigue_score"] >= 2))).astype(int)
    targets_df["vitamin_d"] = ((features_df["vitamin_d_iu"] < 220) | (features_df["muscle_weakness_score"] >= 2)).astype(int)
    targets_df["vitamin_b12"] = ((features_df["vitamin_b12_mcg"] < 1.6) | ((features_df["fatigue_score"] >= 2) & (features_df["mood_changes_score"] >= 2))).astype(int)
    targets_df["calcium"] = ((features_df["calcium_mg"] < 600) | (features_df["muscle_weakness_score"] >= 2)).astype(int)
    targets_df["protein"] = ((features_df["protein_g"] < 46) | ((features_df["hair_loss_score"] >= 2) & (features_df["muscle_weakness_score"] >= 2))).astype(int)
    targets_df["vitamin_c"] = ((features_df["calories"] < 1450) | (features_df["skin_issues_score"] >= 2)).astype(int)
    targets_df["zinc"] = ((features_df["protein_g"] < 48) & (features_df["hair_loss_score"] >= 2)).astype(int)
    targets_df["magnesium"] = ((features_df["calories"] < 1520) & (features_df["muscle_weakness_score"] >= 2)).astype(int)
    targets_df["folate_b9"] = ((features_df["iron_mg"] < 10.5) & (features_df["fatigue_score"] >= 2)).astype(int)
    targets_df["vitamin_a"] = ((features_df["calories"] < 1480) & (features_df["skin_issues_score"] >= 2)).astype(int)

    return features_df, targets_df


def train_and_export():
    """Benchmark candidate classifiers, evaluate metrics, and save production model + SHAP explainers."""
    food_df = load_fssai_meal_baselines(FSSAI_FOOD_PATH)
    X, y = generate_calibrated_cohort(food_df)

    cohort_df = pd.concat([X, y.add_prefix("def_")], axis=1)
    cohort_df.to_csv(os.path.join(DATASET_DIR, "nutrition_training_data.csv"), index=False)

    X_train, X_test, y_train, y_test = train_test_split(X[FEATURE_COLS], y[NUTRIENTS], test_size=0.2, random_state=42)

    candidates = {
        "RandomForest": MultiOutputClassifier(RandomForestClassifier(n_estimators=120, max_depth=9, random_state=42)),
        "GradientBoosting": MultiOutputClassifier(GradientBoostingClassifier(n_estimators=80, max_depth=3, random_state=42)),
        "NeuralNetwork_MLP": MultiOutputClassifier(
            make_pipeline(StandardScaler(), MLPClassifier(hidden_layer_sizes=(64, 32), max_iter=300, random_state=42))
        ),
    }

    benchmark = {}
    for model_name, clf in candidates.items():
        clf.fit(X_train, y_train)
        y_pred = clf.predict(X_test)
        per_acc = {
            nut: round(float(accuracy_score(y_test[nut], y_pred[:, i])) * 100, 2)
            for i, nut in enumerate(NUTRIENTS)
        }
        benchmark[model_name] = {
            "mean_accuracy_percent": round(float(np.mean(list(per_acc.values()))), 2),
            "macro_f1_percent": round(float(f1_score(y_test, y_pred, average="macro", zero_division=0)) * 100, 2),
        }

    rf_stats = benchmark["RandomForest"]
    metrics = {
        "dataset_source": "FSSAI / ICMR-NIN Indian Food Composition Calibrated Cohort",
        "total_samples": len(X),
        "mean_accuracy_percent": rf_stats["mean_accuracy_percent"],
        "macro_f1_percent": rf_stats["macro_f1_percent"],
        "model_benchmark": benchmark,
    }
    with open(os.path.join(MODEL_DIR, "model_evaluation.json"), "w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2)

    prod_clf = MultiOutputClassifier(RandomForestClassifier(n_estimators=120, max_depth=9, random_state=42))
    prod_clf.fit(X[FEATURE_COLS], y[NUTRIENTS])

    explainers = {
        nutrient: shap.TreeExplainer(estimator)
        for nutrient, estimator in zip(NUTRIENTS, prod_clf.estimators_)
    }

    artifact = {
        "model": prod_clf,
        "explainers": explainers,
        "features": FEATURE_COLS,
        "feature_cols": FEATURE_COLS,
        "targets": NUTRIENTS,
        "nutrients": NUTRIENTS,
        "metrics": metrics,
    }

    model_path = os.path.join(MODEL_DIR, "deficiency_model.pkl")
    joblib.dump(artifact, model_path)
    print("Benchmark complete:", json.dumps(benchmark))
    print(f"Model artifact saved to: {model_path}")


if __name__ == "__main__":
    train_and_export()