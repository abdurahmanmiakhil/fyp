from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
import database
import models
import auth
from typing import List

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])

@router.get("/summary", response_model=models.DashboardSummaryResponse)
def get_dashboard_summary(db: Session = Depends(database.get_db), current_user: models.Urologist = Depends(auth.get_current_user)):
    
    # 1. Total Cases (Not deleted)
    total_cases = db.query(models.Case).filter(models.Case.is_deleted == False).count()
    
    # 2. Total Users
    total_users = db.query(models.Urologist).count()
    
    # 3. High Risk Count (Based on processed results which are stored... where? 
    # For now, we simulate or query if results are stored. 
    # Current models don't seem to store 'risk_level' directly on Case, but maybe in a Result table?
    # Checking models.py, there is NO Result table linked to Case for risk persistence yet.
    # We will use a placeholder or check Status='completed' as proxy for processed?
    # Or just count 'completed' cases.
    # Let's count high risk from a hypothetical fetch or just return 0 for now as it wasn't strictly defined in schema.
    # Wait, `ResultResponse` has risk_level. But where is it saved? 
    # `ClinicalDecision` has `agreed_with_ai`.
    # I'll count ClinicalDecisions as "Processed Cases".
    # 3. Processed Decisions (Clinical Decisions)
    processed_decisions = db.query(models.ClinicalDecision).count()

    # 4. Announcements
    announcements_count = db.query(models.Announcement).filter(models.Announcement.is_active == True).count()
    
    # 5. Recent Cases (reusing logic but simplified)
    recent_cases_orm = db.query(models.Case).filter(models.Case.is_deleted == False).order_by(models.Case.created_at.desc()).limit(5).all()
    recent_cases = []
    for c in recent_cases_orm:
        patient = db.query(models.PatientMetadata).filter(models.PatientMetadata.patient_id == c.patient_id).first()
        recent_cases.append({
            "id": c.id, # UUID
            "patient_id": c.patient_id,
            "status": c.status,
            "created_at": int(c.created_at.timestamp()), # Timestamp
            "gender": patient.gender if patient else "Unknown"
        })

    return {
        "total_cases": total_cases,
        "total_users": total_users,
        "processed_decisions": processed_decisions,
        "announcements_count": announcements_count,
        "recent_cases": recent_cases
    }
