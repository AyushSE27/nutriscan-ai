from datetime import date
from typing import Optional
from pydantic import BaseModel, EmailStr


class UserSignup(BaseModel):
    name: str
    email: EmailStr
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class HealthProfileUpdate(BaseModel):
    age: Optional[int] = None
    gender: Optional[str] = None
    weight_kg: Optional[float] = None
    height_cm: Optional[float] = None
    medical_conditions: Optional[str] = None
    dietary_restrictions: Optional[str] = None
    health_goals: Optional[str] = None


class FoodLogCreate(BaseModel):
    user_id: int
    log_date: Optional[date] = None
    meal_type: str
    food_name: str
    portion_grams: float
    calories_per_100g: Optional[float] = None
    protein_per_100g: Optional[float] = None
    carbs_per_100g: Optional[float] = None
    fats_per_100g: Optional[float] = None
    iron_mg_per_100g: Optional[float] = None
    calcium_mg_per_100g: Optional[float] = None
    vitamin_d_iu_per_100g: Optional[float] = None
    vitamin_b12_mcg_per_100g: Optional[float] = None
