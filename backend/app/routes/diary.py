from datetime import date
from typing import Optional
import requests
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import FoodLog, User
from ..schemas import FoodLogCreate

router = APIRouter(prefix="/diary", tags=["Food Diary & Nutrient Calculation"])

# Indian & daily food nutrition database (per 100g)
INDIAN_FOOD_DB = [
    {
        "food_name": "Chapati / Roti (Whole Wheat)",
        "source": "Indian Nutrition Catalog",
        "calories_per_100g": 297.0,
        "protein_per_100g": 11.0,
        "carbs_per_100g": 55.0,
        "fats_per_100g": 3.7,
        "iron_mg_per_100g": 3.6,
        "calcium_mg_per_100g": 42.0,
        "vitamin_d_iu_per_100g": 0.0,
        "vitamin_b12_mcg_per_100g": 0.0,
    },
    {
        "food_name": "Steamed White Rice (Chawal)",
        "source": "Indian Nutrition Catalog",
        "calories_per_100g": 130.0,
        "protein_per_100g": 2.7,
        "carbs_per_100g": 28.2,
        "fats_per_100g": 0.3,
        "iron_mg_per_100g": 0.8,
        "calcium_mg_per_100g": 10.0,
        "vitamin_d_iu_per_100g": 0.0,
        "vitamin_b12_mcg_per_100g": 0.0,
    },
    {
        "food_name": "Dal Tadka (Yellow Lentils)",
        "source": "Indian Nutrition Catalog",
        "calories_per_100g": 148.0,
        "protein_per_100g": 7.8,
        "carbs_per_100g": 20.5,
        "fats_per_100g": 4.2,
        "iron_mg_per_100g": 2.9,
        "calcium_mg_per_100g": 32.0,
        "vitamin_d_iu_per_100g": 0.0,
        "vitamin_b12_mcg_per_100g": 0.0,
    },
    {
        "food_name": "Palak Paneer",
        "source": "Indian Nutrition Catalog",
        "calories_per_100g": 165.0,
        "protein_per_100g": 9.4,
        "carbs_per_100g": 6.2,
        "fats_per_100g": 11.5,
        "iron_mg_per_100g": 2.6,
        "calcium_mg_per_100g": 145.0,
        "vitamin_d_iu_per_100g": 8.0,
        "vitamin_b12_mcg_per_100g": 0.3,
    },
    {
        "food_name": "Rajma Masala (Kidney Beans)",
        "source": "Indian Nutrition Catalog",
        "calories_per_100g": 140.0,
        "protein_per_100g": 8.1,
        "carbs_per_100g": 21.0,
        "fats_per_100g": 2.8,
        "iron_mg_per_100g": 2.8,
        "calcium_mg_per_100g": 38.0,
        "vitamin_d_iu_per_100g": 0.0,
        "vitamin_b12_mcg_per_100g": 0.0,
    },
    {
        "food_name": "Chole / Chickpea Curry",
        "source": "Indian Nutrition Catalog",
        "calories_per_100g": 164.0,
        "protein_per_100g": 8.9,
        "carbs_per_100g": 24.5,
        "fats_per_100g": 4.1,
        "iron_mg_per_100g": 3.1,
        "calcium_mg_per_100g": 49.0,
        "vitamin_d_iu_per_100g": 0.0,
        "vitamin_b12_mcg_per_100g": 0.0,
    },
    {
        "food_name": "Poha (Flattened Rice)",
        "source": "Indian Nutrition Catalog",
        "calories_per_100g": 158.0,
        "protein_per_100g": 3.2,
        "carbs_per_100g": 28.0,
        "fats_per_100g": 3.8,
        "iron_mg_per_100g": 4.5,
        "calcium_mg_per_100g": 18.0,
        "vitamin_d_iu_per_100g": 0.0,
        "vitamin_b12_mcg_per_100g": 0.0,
    },
    {
        "food_name": "Idli (Steamed Rice & Urad)",
        "source": "Indian Nutrition Catalog",
        "calories_per_100g": 156.0,
        "protein_per_100g": 4.9,
        "carbs_per_100g": 31.0,
        "fats_per_100g": 1.1,
        "iron_mg_per_100g": 1.2,
        "calcium_mg_per_100g": 24.0,
        "vitamin_d_iu_per_100g": 0.0,
        "vitamin_b12_mcg_per_100g": 0.0,
    },
    {
        "food_name": "Masala Dosa",
        "source": "Indian Nutrition Catalog",
        "calories_per_100g": 168.0,
        "protein_per_100g": 3.9,
        "carbs_per_100g": 25.4,
        "fats_per_100g": 5.6,
        "iron_mg_per_100g": 1.5,
        "calcium_mg_per_100g": 22.0,
        "vitamin_d_iu_per_100g": 0.0,
        "vitamin_b12_mcg_per_100g": 0.0,
    },
    {
        "food_name": "Dahi / Curd (Plain)",
        "source": "Indian Nutrition Catalog",
        "calories_per_100g": 98.0,
        "protein_per_100g": 3.5,
        "carbs_per_100g": 4.7,
        "fats_per_100g": 7.0,
        "iron_mg_per_100g": 0.2,
        "calcium_mg_per_100g": 149.0,
        "vitamin_d_iu_per_100g": 25.0,
        "vitamin_b12_mcg_per_100g": 0.5,
    },
    {
        "food_name": "Aloo Paratha",
        "source": "Indian Nutrition Catalog",
        "calories_per_100g": 210.0,
        "protein_per_100g": 4.8,
        "carbs_per_100g": 31.5,
        "fats_per_100g": 7.2,
        "iron_mg_per_100g": 1.9,
        "calcium_mg_per_100g": 26.0,
        "vitamin_d_iu_per_100g": 0.0,
        "vitamin_b12_mcg_per_100g": 0.0,
    },
    {
        "food_name": "Chicken Curry (Home Style)",
        "source": "Indian Nutrition Catalog",
        "calories_per_100g": 175.0,
        "protein_per_100g": 18.5,
        "carbs_per_100g": 4.5,
        "fats_per_100g": 9.2,
        "iron_mg_per_100g": 1.4,
        "calcium_mg_per_100g": 20.0,
        "vitamin_d_iu_per_100g": 18.0,
        "vitamin_b12_mcg_per_100g": 0.6,
    },
    {
        "food_name": "Paneer (Cottage Cheese)",
        "source": "Indian Nutrition Catalog",
        "calories_per_100g": 265.0,
        "protein_per_100g": 18.3,
        "carbs_per_100g": 1.2,
        "fats_per_100g": 20.8,
        "iron_mg_per_100g": 0.2,
        "calcium_mg_per_100g": 208.0,
        "vitamin_d_iu_per_100g": 12.0,
        "vitamin_b12_mcg_per_100g": 0.4,
    },
    {
        "food_name": "Toned Milk (Doodh)",
        "source": "Indian Nutrition Catalog",
        "calories_per_100g": 62.0,
        "protein_per_100g": 3.2,
        "carbs_per_100g": 4.8,
        "fats_per_100g": 3.4,
        "iron_mg_per_100g": 0.05,
        "calcium_mg_per_100g": 120.0,
        "vitamin_d_iu_per_100g": 45.0,
        "vitamin_b12_mcg_per_100g": 0.5,
    },
    {
        "food_name": "Palak (Spinach) Sabzi",
        "source": "Indian Nutrition Catalog",
        "calories_per_100g": 28.0,
        "protein_per_100g": 2.9,
        "carbs_per_100g": 3.6,
        "fats_per_100g": 0.5,
        "iron_mg_per_100g": 2.7,
        "calcium_mg_per_100g": 99.0,
        "vitamin_d_iu_per_100g": 0.0,
        "vitamin_b12_mcg_per_100g": 0.0,
    },
]


# Search Indian nutrition catalog first, then enrich with OpenFoodFacts results
@router.get("/search-food")
def search_food(query: str = Query(..., min_length=1)):
    q_lower = query.strip().lower()
    indian_matches = [
        item for item in INDIAN_FOOD_DB
        if q_lower in item["food_name"].lower()
    ]

    api_results = []
    try:
        url = "https://world.openfoodfacts.org/cgi/search.pl"
        params = {
            "search_terms": query.strip(),
            "search_simple": 1,
            "action": "process",
            "json": 1,
            "page_size": 5,
        }
        resp = requests.get(url, params=params, timeout=4)
        if resp.status_code == 200:
            products = resp.json().get("products", [])
            for item in products:
                name = item.get("product_name")
                nutriments = item.get("nutriments", {})
                if name:
                    api_results.append(
                        {
                            "food_name": name,
                            "source": "OpenFoodFacts",
                            "calories_per_100g": float(nutriments.get("energy-kcal_100g") or 0.0),
                            "protein_per_100g": float(nutriments.get("proteins_100g") or 0.0),
                            "carbs_per_100g": float(nutriments.get("carbohydrates_100g") or 0.0),
                            "fats_per_100g": float(nutriments.get("fat_100g") or 0.0),
                            "iron_mg_per_100g": float(nutriments.get("iron_100g") or 0.0),
                            "calcium_mg_per_100g": float(nutriments.get("calcium_100g") or 0.0),
                            "vitamin_d_iu_per_100g": float(nutriments.get("vitamin-d_100g") or 0.0),
                            "vitamin_b12_mcg_per_100g": float(nutriments.get("vitamin-b12_100g") or 0.0),
                        }
                    )
    except Exception:
        pass

    combined = indian_matches + api_results
    if not combined:
        combined = INDIAN_FOOD_DB[:6]

    return {"query": query, "results": combined}


# Automatically calculates calories & nutrients from food per-100g profile and portion grams
@router.post("/log-food")
def log_food(payload: FoodLogCreate, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == payload.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    matched = next(
        (f for f in INDIAN_FOOD_DB if f["food_name"].lower() == payload.food_name.strip().lower()),
        None,
    )

    factor = payload.portion_grams / 100.0
    cal_100 = payload.calories_per_100g if payload.calories_per_100g is not None else (matched["calories_per_100g"] if matched else 120.0)
    pro_100 = payload.protein_per_100g if payload.protein_per_100g is not None else (matched["protein_per_100g"] if matched else 4.0)
    carb_100 = payload.carbs_per_100g if payload.carbs_per_100g is not None else (matched["carbs_per_100g"] if matched else 18.0)
    fat_100 = payload.fats_per_100g if payload.fats_per_100g is not None else (matched["fats_per_100g"] if matched else 3.0)
    iron_100 = payload.iron_mg_per_100g if payload.iron_mg_per_100g is not None else (matched["iron_mg_per_100g"] if matched else 1.5)
    calc_100 = payload.calcium_mg_per_100g if payload.calcium_mg_per_100g is not None else (matched["calcium_mg_per_100g"] if matched else 35.0)
    vitd_100 = payload.vitamin_d_iu_per_100g if payload.vitamin_d_iu_per_100g is not None else (matched["vitamin_d_iu_per_100g"] if matched else 0.0)
    b12_100 = payload.vitamin_b12_mcg_per_100g if payload.vitamin_b12_mcg_per_100g is not None else (matched["vitamin_b12_mcg_per_100g"] if matched else 0.0)

    log_entry = FoodLog(
        user_id=payload.user_id,
        log_date=payload.log_date or date.today(),
        meal_type=payload.meal_type,
        food_name=payload.food_name.strip(),
        portion_grams=payload.portion_grams,
        calories=round(cal_100 * factor, 2),
        protein_g=round(pro_100 * factor, 2),
        carbs_g=round(carb_100 * factor, 2),
        fats_g=round(fat_100 * factor, 2),
        iron_mg=round(iron_100 * factor, 2),
        calcium_mg=round(calc_100 * factor, 2),
        vitamin_d_iu=round(vitd_100 * factor, 2),
        vitamin_b12_mcg=round(b12_100 * factor, 2),
    )
    db.add(log_entry)
    db.commit()
    db.refresh(log_entry)

    return {
        "message": "Food logged and nutrients automatically calculated",
        "log_id": log_entry.id,
        "calculated_nutrients": {
            "calories": log_entry.calories,
            "protein_g": log_entry.protein_g,
            "carbs_g": log_entry.carbs_g,
            "fats_g": log_entry.fats_g,
            "iron_mg": log_entry.iron_mg,
            "calcium_mg": log_entry.calcium_mg,
            "vitamin_d_iu": log_entry.vitamin_d_iu,
            "vitamin_b12_mcg": log_entry.vitamin_b12_mcg,
        },
    }


@router.get("/daily-summary/{user_id}")
def daily_summary(user_id: int, target_date: Optional[date] = None, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    query_date = target_date or date.today()
    logs = (
        db.query(FoodLog)
        .filter(FoodLog.user_id == user_id, FoodLog.log_date == query_date)
        .all()
    )

    totals = {
        "calories": round(sum(x.calories for x in logs), 2),
        "protein_g": round(sum(x.protein_g for x in logs), 2),
        "carbs_g": round(sum(x.carbs_g for x in logs), 2),
        "fats_g": round(sum(x.fats_g for x in logs), 2),
        "iron_mg": round(sum(x.iron_mg for x in logs), 2),
        "calcium_mg": round(sum(x.calcium_mg for x in logs), 2),
        "vitamin_d_iu": round(sum(x.vitamin_d_iu for x in logs), 2),
        "vitamin_b12_mcg": round(sum(x.vitamin_b12_mcg for x in logs), 2),
    }

    return {
        "user_id": user_id,
        "date": str(query_date),
        "entries_count": len(logs),
        "daily_totals": totals,
        "logs": [
            {
                "id": x.id,
                "meal_type": x.meal_type,
                "food_name": x.food_name,
                "portion_grams": x.portion_grams,
                "calories": x.calories,
            }
            for x in logs
        ],
    }