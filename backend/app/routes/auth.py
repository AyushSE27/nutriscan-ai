import hashlib
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import User
from ..schemas import HealthProfileUpdate, UserLogin, UserSignup

router = APIRouter(prefix="/auth", tags=["Authentication & Health Profile"])


def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()


@router.post("/signup")
def signup(payload: UserSignup, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == payload.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    new_user = User(
        name=payload.name,
        email=payload.email,
        password_hash=hash_password(payload.password),
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return {
        "message": "User registered successfully",
        "user_id": new_user.id,
        "name": new_user.name,
        "email": new_user.email,
    }


@router.post("/login")
def login(payload: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()
    if not user or user.password_hash != hash_password(payload.password):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    return {
        "message": "Login successful",
        "user_id": user.id,
        "name": user.name,
    }


@router.put("/profile/{user_id}")
def update_health_profile(
    user_id: int, payload: HealthProfileUpdate, db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(user, field, value)

    db.commit()
    db.refresh(user)

    bmi = None
    if user.weight_kg and user.height_cm and user.height_cm > 0:
        height_m = user.height_cm / 100.0
        bmi = round(user.weight_kg / (height_m * height_m), 2)

    return {
        "message": "Health profile updated",
        "user_id": user.id,
        "bmi": bmi,
        "profile": {
            "age": user.age,
            "gender": user.gender,
            "weight_kg": user.weight_kg,
            "height_cm": user.height_cm,
            "medical_conditions": user.medical_conditions,
            "dietary_restrictions": user.dietary_restrictions,
            "health_goals": user.health_goals,
        },
    }


@router.get("/profile/{user_id}")
def get_health_profile(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    bmi = None
    if user.weight_kg and user.height_cm and user.height_cm > 0:
        height_m = user.height_cm / 100.0
        bmi = round(user.weight_kg / (height_m * height_m), 2)

    return {
        "user_id": user.id,
        "name": user.name,
        "email": user.email,
        "bmi": bmi,
        "profile": {
            "age": user.age,
            "gender": user.gender,
            "weight_kg": user.weight_kg,
            "height_cm": user.height_cm,
            "medical_conditions": user.medical_conditions,
            "dietary_restrictions": user.dietary_restrictions,
            "health_goals": user.health_goals,
        },
    }
