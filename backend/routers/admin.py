from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import models
import database
import auth
from typing import List
import uuid


# Main Admin Router
router = APIRouter(prefix="/api/admin", tags=["Admin"])
# User Management Router (Direct access as requested)
user_router = APIRouter(prefix="/api/users", tags=["Users"])

@user_router.get("", response_model=List[models.UrologistResponse])
def get_all_users(db: Session = Depends(database.get_db), current_admin: models.Urologist = Depends(auth.get_current_admin)):
    users = db.query(models.Urologist).all()
    return users


@router.delete("/users/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(user_id: uuid.UUID, db: Session = Depends(database.get_db), current_admin: models.Urologist = Depends(auth.get_current_admin)):
    user = db.query(models.Urologist).filter(models.Urologist.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Optional: Prevent deleting self
    if user.id == current_admin.id:
        raise HTTPException(status_code=400, detail="Cannot delete your own admin account")

    db.delete(user)
    db.commit()
    return None

# --- Hospital Topology ---

@router.get("/hospitals", response_model=List[models.HospitalResponse])
def get_hospitals(db: Session = Depends(database.get_db)):
    # Public endpoint for topology visualization
    return db.query(models.Hospital).all()

@router.post("/hospitals", response_model=models.HospitalResponse)
def create_hospital(hospital: models.HospitalCreate, db: Session = Depends(database.get_db), current_admin: models.Urologist = Depends(auth.get_current_admin)):
    new_hospital = models.Hospital(**hospital.dict())
    db.add(new_hospital)
    db.commit()
    db.refresh(new_hospital)
    return new_hospital

@router.put("/hospitals/{hospital_id}/weight", response_model=models.HospitalResponse)
def update_hospital_weight(hospital_id: uuid.UUID, weight: float, db: Session = Depends(database.get_db), current_admin: models.Urologist = Depends(auth.get_current_admin)):
    hospital = db.query(models.Hospital).filter(models.Hospital.id == hospital_id).first()
    if not hospital:
        raise HTTPException(status_code=404, detail="Hospital not found")
    
    hospital.weightage = weight
    db.commit()
    db.refresh(hospital)
    return hospital
