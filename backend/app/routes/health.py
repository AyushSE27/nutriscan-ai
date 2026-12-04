import os
import shutil
from datetime import date
from typing import Optional
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from pydantic import BaseModel
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import LabReport, SymptomAssessment, User

router = APIRouter(prefix="/health", tags=["Symptoms & Blood Test Reports"])

# Folder where uploaded blood test report files (PDF/images) are stored
UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)


# Request schema for symptom assessment scores (0 = None to 3 = Severe)
class SymptomCreate(BaseModel):
    user_id: int
    assessment_date: Optional[date] = None
    fatigue_score: int = 0
    hair_loss_score: int = 0
    skin_issues_score: int = 0
    muscle_weakness_score: int = 0
    mood_changes_score: int = 0
    notes: Optional[str] = None


# Saves user symptom scores in the database
@router.post("/symptoms")
def submit_symptoms(payload: SymptomCreate, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == payload.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    record = SymptomAssessment(
        user_id=payload.user_id,
        assessment_date=payload.assessment_date or date.today(),
        fatigue_score=payload.fatigue_score,
        hair_loss_score=payload.hair_loss_score,
        skin_issues_score=payload.skin_issues_score,
        muscle_weakness_score=payload.muscle_weakness_score,
        mood_changes_score=payload.mood_changes_score,
        notes=payload.notes,
    )
    db.add(record)
    db.commit()
    db.refresh(record)

    return {
        "message": "Symptom assessment saved successfully",
        "assessment_id": record.id,
        "date": str(record.assessment_date),
    }


# Saves structured blood test lab values and optional report file
@router.post("/lab-report")
def upload_lab_report(
    user_id: int = Form(...),
    test_date: Optional[date] = Form(None),
    hemoglobin: Optional[float] = Form(None),
    vitamin_d: Optional[float] = Form(None),
    vitamin_b12: Optional[float] = Form(None),
    iron: Optional[float] = Form(None),
    calcium: Optional[float] = Form(None),
    file: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    saved_path = None
    if file and file.filename:
        safe_name = f"user_{user_id}_{file.filename}"
        saved_path = os.path.join(UPLOAD_DIR, safe_name)
        with open(saved_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

    report = LabReport(
        user_id=user_id,
        test_date=test_date or date.today(),
        hemoglobin=hemoglobin,
        vitamin_d=vitamin_d,
        vitamin_b12=vitamin_b12,
        iron=iron,
        calcium=calcium,
        report_file_path=saved_path,
    )
    db.add(report)
    db.commit()
    db.refresh(report)

    return {
        "message": "Blood test report saved successfully",
        "report_id": report.id,
        "file_saved": saved_path is not None,
        "values": {
            "hemoglobin": report.hemoglobin,
            "vitamin_d": report.vitamin_d,
            "vitamin_b12": report.vitamin_b12,
            "iron": report.iron,
            "calcium": report.calcium,
        },
    }

import os
from fastapi import UploadFile, File

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "uploaded_labs")
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/upload-lab-file")
async def upload_lab_report_file(user_id: int = Form(...), file: UploadFile = File(...)):
    """Store uploaded blood test report PDF or image file for clinical record keeping."""
    safe_name = f"user_{user_id}_{os.path.basename(file.filename)}"
    dest_path = os.path.join(UPLOAD_DIR, safe_name)
    content = await file.read()
    with open(dest_path, "wb") as f:
        f.write(content)
    return {"message": "Lab report file uploaded successfully", "filename": safe_name, "size_bytes": len(content)}