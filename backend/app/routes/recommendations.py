"""
NutriScan AI - Personalized Diet Recommendations, 7-Day Meal Planner & Progress API

Maps multi-label deficiency risk scores and dietary restrictions to targeted Indian
food sources, step-by-step recipes, supplement guidance, a 7-day meal schedule, and
4/8/12-week longitudinal risk score projections.
"""

import json
import os
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from .. import models
from .predict import predict_deficiencies

router = APIRouter(prefix="/recommendations", tags=["Recommendations & Meal Planner"])

NUTRIENT_GUIDANCE = {
    "iron": {
        "foods_veg": ["Palak Chana Dal", "Poha with Lemon & Peanuts", "Roasted Chana & Jaggery", "Rajma Masala", "Beetroot & Pomegranate"],
        "foods_nonveg": ["Lean Chicken Curry", "Boiled Eggs", "Palak Chana Dal", "Poha with Lemon"],
        "supplement": "Elemental Iron (60 mg) paired with Vitamin C (500 mg) post-lunch if serum ferritin or hemoglobin is below clinical reference range.",
        "recipe": {
            "title": "Iron-Rich Palak Chana Dal Tadka with Lemon",
            "prep_time": "25 mins",
            "ingredients": "1 cup soaked chana dal, 2 cups chopped spinach (palak), 1 tomato, ginger-garlic, cumin, turmeric, 1 tbsp lemon juice.",
            "steps": "1. Pressure cook chana dal with turmeric for 3 whistles. 2. Saute cumin, garlic, ginger, and tomato; fold in chopped palak for 3 mins. 3. Simmer dal with palak for 5 mins and finish with fresh lemon juice to enhance non-heme iron absorption."
        }
    },
    "vitamin_d": {
        "foods_veg": ["Fortified Toned Milk (Doodh)", "Sun-Exposed Mushrooms", "Fortified Dahi & Paneer", "Ragi Malt"],
        "foods_nonveg": ["Whole Boiled Eggs", "Rohu / Salmon Fish Curry", "Fortified Milk & Curd"],
        "supplement": "Cholecalciferol (Vitamin D3) 60,000 IU once weekly for 8 weeks alongside 20 mins morning sun exposure (8–10 AM).",
        "recipe": {
            "title": "Garlic Mushroom & Paneer Stir-Fry",
            "prep_time": "15 mins",
            "ingredients": "150g sliced button mushrooms, 100g paneer cubes, 4 cloves garlic, crushed black pepper, 1 tsp mustard/olive oil.",
            "steps": "1. Expose sliced mushrooms to sunlight for 15 mins prior to cooking. 2. Saute garlic in oil and toss mushrooms on high heat for 4 mins. 3. Fold in paneer cubes and black pepper; cook 2 mins and serve warm."
        }
    },
    "vitamin_b12": {
        "foods_veg": ["Fresh Dahi / Buttermilk (Chaas)", "Paneer & Fortified Toned Milk", "Idli / Fermented Batter", "Fortified Cereals"],
        "foods_nonveg": ["Whole Eggs (2/day)", "Home-Style Chicken Curry", "Fish & Curd"],
        "supplement": "Methylcobalamin (Vitamin B12) 1500 mcg daily after breakfast, particularly advised for vegetarian diets.",
        "recipe": {
            "title": "Probiotic Curd Rice with Tempered Urad Dal",
            "prep_time": "15 mins",
            "ingredients": "1 cup cooked rice, 1 cup fresh curd (dahi), 1 tsp urad dal, mustard seeds, curry leaves, grated carrot.",
            "steps": "1. Mash cooked rice lightly and cool to room temperature. 2. Whisk fresh curd and fold into rice with grated carrot and salt. 3. Temper mustard seeds, urad dal, and curry leaves; pour over curd rice."
        }
    },
    "calcium": {
        "foods_veg": ["Ragi (Finger Millet) Roti", "Paneer & Plain Dahi", "Til (Sesame) & Jaggery", "Palak & Amaranth Sabzi"],
        "foods_nonveg": ["Paneer & Curd", "Ragi Roti", "Eggs & Fortified Milk"],
        "supplement": "Calcium Citrate Malate (500 mg) with Vitamin D3, spaced at least 2 hours apart from iron supplements.",
        "recipe": {
            "title": "Ragi & Roasted Sesame (Til) Calcium Roti",
            "prep_time": "20 mins",
            "ingredients": "1 cup ragi flour, 1/2 cup whole wheat flour, 1 tbsp roasted white sesame seeds, warm water, 1 tsp ghee.",
            "steps": "1. Combine ragi flour, wheat flour, roasted sesame seeds, and a pinch of salt. 2. Knead into a soft dough with warm water and rest 10 mins. 3. Roll gently, cook on medium tawa with a light brush of ghee, and serve with curd."
        }
    },
    "protein": {
        "foods_veg": ["Moong Dal & Paneer Chilla", "Soya Chunks Pulao", "Rajma / Chole + Sprouts", "Paneer Bhurji"],
        "foods_nonveg": ["Grilled / Home-Style Chicken", "Egg Whites + Whole Egg", "Soya Chunks & Dal"],
        "supplement": "Whey or Plant Pea-Rice Protein Isolate (20–25g serving) if daily protein intake remains below 0.8–1.0g/kg body weight.",
        "recipe": {
            "title": "High-Protein Moong Dal & Paneer Chilla",
            "prep_time": "20 mins",
            "ingredients": "1 cup soaked yellow moong dal, 80g grated paneer, chopped onion, coriander, green chili, cumin.",
            "steps": "1. Blend soaked moong dal with ginger and cumin into a smooth batter. 2. Spread thin crepes on a lightly greased tawa and roast until golden. 3. Stuff with spiced grated paneer and fold."
        }
    }
}

DEFAULT_GUIDANCE = {
    "foods_veg": ["Mixed Dal Tadka", "Seasonal Green Sabzi", "Amla / Citrus Fruits", "Sprouted Moong Salad"],
    "foods_nonveg": ["Boiled Eggs & Chicken", "Mixed Dal & Green Vegetables", "Seasonal Fruits"],
    "supplement": "Comprehensive Daily Multivitamin covering Zinc, Magnesium, Folate (B9), Vitamin C, and Vitamin A.",
    "recipe": {
        "title": "Micronutrient-Dense Sprouted Moong & Amla Salad",
        "prep_time": "10 mins",
        "ingredients": "1 cup steamed moong sprouts, 1 chopped amla/tomato, diced cucumber, roasted peanuts, lemon juice, chaat masala.",
        "steps": "1. Steam moong sprouts for 4 mins. 2. Toss with diced vegetables, roasted peanuts, and chopped amla. 3. Dress with fresh lemon juice and serve immediately."
    }
}

DAYS = ["Day 1 (Mon)", "Day 2 (Tue)", "Day 3 (Wed)", "Day 4 (Thu)", "Day 5 (Fri)", "Day 6 (Sat)", "Day 7 (Sun)"]


@router.get("/plan/{user_id}")
def get_personalized_plan(user_id: int, db: Session = Depends(get_db)):
    """Generate targeted food recommendations, 7-day meal plan, recipes, and longitudinal progress."""
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    pred_data = predict_deficiencies(user_id=user_id, db=db)
    predictions = pred_data.get("deficiency_predictions", [])

    sorted_preds = sorted(predictions, key=lambda x: x["risk_score_percent"], reverse=True)
    top_deficiencies = [p for p in sorted_preds if p["risk_score_percent"] >= 35][:3]
    if not top_deficiencies and sorted_preds:
        top_deficiencies = sorted_preds[:2]

    is_non_veg = "non" in (user.dietary_restrictions or "").lower()

    food_recommendations = []
    supplement_guidance = []
    recipes = []

    for item in top_deficiencies:
        nut = item["nutrient"]
        guide = NUTRIENT_GUIDANCE.get(nut, DEFAULT_GUIDANCE)
        foods = guide["foods_nonveg"] if is_non_veg else guide["foods_veg"]
        food_recommendations.append({
            "nutrient": nut.replace("_", " ").title(),
            "risk_score_percent": item["risk_score_percent"],
            "severity": item["severity"],
            "recommended_foods": foods,
        })
        supplement_guidance.append({
            "nutrient": nut.replace("_", " ").title(),
            "severity": item["severity"],
            "guidance": guide["supplement"],
        })
        recipes.append({
            "target_nutrient": nut.replace("_", " ").title(),
            **guide["recipe"],
        })

    focus_1 = food_recommendations[0]["recommended_foods"] if len(food_recommendations) > 0 else DEFAULT_GUIDANCE["foods_veg"]
    focus_2 = food_recommendations[1]["recommended_foods"] if len(food_recommendations) > 1 else DEFAULT_GUIDANCE["foods_veg"]

    breakfasts_veg = ["Poha with Peanuts & Lemon", "Moong Dal Chilla with Curd", "Ragi Idli & Sambar", "Paneer Stuffed Paratha + Dahi", "Oats & Toned Milk with Seeds", "Sprouts Upma & Amla", "Besan Chilla & Mint Chutney"]
    breakfasts_nonveg = ["2 Boiled Eggs + Whole Wheat Toast", "Omelette + Poha with Lemon", "Moong Dal Chilla + 2 Egg Whites", "Ragi Dosa + Boiled Eggs", "Paneer / Egg Bhurji + Roti", "Oats Milk + 2 Eggs", "Sprouts & Chicken Sandwich"]
    dinners_veg = ["2 Whole Wheat Roti + Palak Paneer", "Moong Khichdi with Ghee & Dahi", "2 Ragi Roti + Chana Dal", "Rajma + Steamed Rice + Salad", "Paneer Sabzi + 2 Chapati", "Mixed Dal + Bhindi + 2 Roti", "Moong Dal + Lauki Sabzi + Roti"]
    dinners_nonveg = ["Chicken Curry + 2 Whole Wheat Roti", "Palak Paneer + 2 Roti", "Grilled Chicken + Dal + Rice", "Egg Curry + 2 Ragi Roti", "Fish / Chicken Stew + Roti", "Rajma + Rice + Curd", "Chicken Tikka + Dal + 2 Roti"]

    meal_plan_7_days = []
    for i, day in enumerate(DAYS):
        b_list = breakfasts_nonveg if is_non_veg else breakfasts_veg
        d_list = dinners_nonveg if is_non_veg else dinners_veg
        meal_plan_7_days.append({
            "day": day,
            "breakfast": b_list[i % len(b_list)],
            "lunch": f"{focus_1[i % len(focus_1)]} + 2 Chapati / Rice + Salad",
            "evening_snack": f"{focus_2[i % len(focus_2)]} & Lemon Water",
            "dinner": d_list[i % len(d_list)],
        })

    # Longitudinal 4, 8, and 12-week adherence projection
    top_slice = sorted_preds[:5]
    avg_current_risk = round(
        sum(p["risk_score_percent"] for p in top_slice) / max(len(top_slice), 1),
        1,
    )
    longitudinal_progress = [
        {"stage": "Week 0 (Baseline)", "avg_risk_percent": avg_current_risk, "health_score": round(max(100 - avg_current_risk, 20), 1)},
        {"stage": "Week 4 (Early Adherence)", "avg_risk_percent": round(avg_current_risk * 0.76, 1), "health_score": round(min(100 - avg_current_risk * 0.76, 95), 1)},
        {"stage": "Week 8 (Mid-Program)", "avg_risk_percent": round(avg_current_risk * 0.52, 1), "health_score": round(min(100 - avg_current_risk * 0.52, 97), 1)},
        {"stage": "Week 12 (Target Goal)", "avg_risk_percent": round(avg_current_risk * 0.30, 1), "health_score": round(min(100 - avg_current_risk * 0.30, 99), 1)},
    ]

    eval_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "ml_models", "model_evaluation.json")
    model_metrics = {}
    if os.path.exists(eval_path):
        with open(eval_path, "r", encoding="utf-8") as f:
            model_metrics = json.load(f)

    return {
        "user_id": user_id,
        "dietary_preference": user.dietary_restrictions or "Balanced",
        "food_recommendations": food_recommendations,
        "supplement_guidance": supplement_guidance,
        "recipes": recipes,
        "meal_plan_7_days": meal_plan_7_days,
        "longitudinal_progress": longitudinal_progress,
        "model_evaluation": model_metrics,
    }