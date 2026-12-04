from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import Base, engine
from . import models
from .routes import auth, diary, health, predict, recommendations

# Automatically create all SQLite tables on startup
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="NutriScan AI API",
    description="AI-Powered Nutrition Intelligence System for Health Assessment & Deficiency Detection"
)

# Enable CORS so the React frontend can communicate with FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API route modules
app.include_router(auth.router)     # User registration, login & health profile
app.include_router(diary.router)    # Food search, meal logging & daily nutrient totals
app.include_router(health.router)   # Symptom assessment & blood test report upload
app.include_router(predict.router)  # ML deficiency detection & SHAP explainability


@app.get("/")
def root():
    return {
        "status": "running",
        "service": "NutriScan AI Backend"
    }
app.include_router(recommendations.router)
