from datetime import date, datetime
from sqlalchemy import Column, Date, DateTime, Float, ForeignKey, Integer, String
from sqlalchemy.orm import relationship
from .database import Base


# Table 1: Users - Stores login credentials and personal health profile
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)

    # Personal health & dietary details
    age = Column(Integer, nullable=True)
    gender = Column(String, nullable=True)
    weight_kg = Column(Float, nullable=True)
    height_cm = Column(Float, nullable=True)
    medical_conditions = Column(String, nullable=True)
    dietary_restrictions = Column(String, nullable=True)
    health_goals = Column(String, nullable=True)

    # Relationships linking user to their logs, symptoms, and lab reports
    food_logs = relationship("FoodLog", back_populates="user")
    symptoms = relationship("SymptomAssessment", back_populates="user")
    lab_reports = relationship("LabReport", back_populates="user")


# Table 2: FoodLog - Stores daily meals and calculated nutrient totals
class FoodLog(Base):
    __tablename__ = "food_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    log_date = Column(Date, default=date.today, nullable=False)
    meal_type = Column(String, nullable=False)  # Breakfast, Lunch, Dinner, Snack
    food_name = Column(String, nullable=False)
    portion_grams = Column(Float, nullable=False)

    # Macro & Micronutrients calculated according to portion size
    calories = Column(Float, default=0.0)
    protein_g = Column(Float, default=0.0)
    carbs_g = Column(Float, default=0.0)
    fats_g = Column(Float, default=0.0)
    iron_mg = Column(Float, default=0.0)
    calcium_mg = Column(Float, default=0.0)
    vitamin_d_iu = Column(Float, default=0.0)
    vitamin_b12_mcg = Column(Float, default=0.0)

    user = relationship("User", back_populates="food_logs")


# Table 3: SymptomAssessment - Stores user-reported deficiency symptoms (0 to 3 scale)
class SymptomAssessment(Base):
    __tablename__ = "symptom_assessments"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    assessment_date = Column(Date, default=date.today, nullable=False)

    # Severity scale: 0 = None, 1 = Mild, 2 = Moderate, 3 = Severe
    fatigue_score = Column(Integer, default=0)
    hair_loss_score = Column(Integer, default=0)
    skin_issues_score = Column(Integer, default=0)
    muscle_weakness_score = Column(Integer, default=0)
    mood_changes_score = Column(Integer, default=0)
    notes = Column(String, nullable=True)

    user = relationship("User", back_populates="symptoms")


# Table 4: LabReport - Stores blood test lab values and uploaded report file path
class LabReport(Base):
    __tablename__ = "lab_reports"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    test_date = Column(Date, default=date.today, nullable=False)
    uploaded_at = Column(DateTime, default=datetime.utcnow)

    # Key clinical blood markers
    hemoglobin = Column(Float, nullable=True)
    vitamin_d = Column(Float, nullable=True)
    vitamin_b12 = Column(Float, nullable=True)
    iron = Column(Float, nullable=True)
    calcium = Column(Float, nullable=True)
    report_file_path = Column(String, nullable=True)

    user = relationship("User", back_populates="lab_reports")