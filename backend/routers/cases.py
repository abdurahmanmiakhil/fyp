
from fastapi import APIRouter, Depends, HTTPException, File, UploadFile, Form
from sqlalchemy.orm import Session
import uuid
import os
import shutil
import models
import auth
import database
from services.ai_engine import ai_engine

router = APIRouter(prefix="/api/cases", tags=["Cases"])

UPLOAD_DIR = "uploads"

@router.post("/submit", response_model=models.CaseResponse)
async def submit_case(
    patient_id: str = Form(...),
    age: int = Form(...),
    gender: str = Form(...),
    medical_history: str = Form(...),
    clinical_notes: str = Form(...),
    is_deidentified: bool = Form(...),
    psa_level: float = Form(None),
    pca3_score: float = Form(None),
    tmprss2_erg_score: float = Form(None),
    biomarker_file: UploadFile = File(...),
    current_user: models.Urologist = Depends(auth.get_current_user),
    db: Session = Depends(database.get_db)
):
    if not is_deidentified:
        raise HTTPException(status_code=400, detail="You must confirm that data is de-identified.")

    # 1. Create/Update Patient Metadata
    patient = db.query(models.PatientMetadata).filter(models.PatientMetadata.patient_id == patient_id).first()
    if not patient:
        patient = models.PatientMetadata(
            patient_id=patient_id,
            age=age,
            gender=gender,
            medical_history=medical_history,
            assigned_urologist_id=current_user.id
        )
        db.add(patient)
        db.commit()
    
    # 2. Create Case
    new_case = models.Case(
        patient_id=patient_id,
        urologist_id=current_user.id,
        status="processing" 
    )
    db.add(new_case)
    db.commit()
    db.refresh(new_case)

    # 3. Handle File Upload
    file_extension = biomarker_file.filename.split(".")[-1]
    file_name = f"{new_case.id}_{uuid.uuid4()}.{file_extension}"
    file_path = os.path.join(UPLOAD_DIR, file_name)
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(biomarker_file.file, buffer)
    
    # 4. Save Biomarker Record
    biomarker = models.Biomarker(
        case_id=new_case.id,
        file_path=file_path,
        file_type="csv" if file_extension in ["csv", "xlsx"] else "image",
        description="Uploaded via web interface",
        psa_level=psa_level,
        pca3_score=pca3_score,
        tmprss2_erg_score=tmprss2_erg_score
    )
    db.add(biomarker)

    # 5. Save Clinical Notes
    note = models.ClinicalNote(
        case_id=new_case.id,
        content=clinical_notes,
        is_deidentified=True
    )
    db.add(note)
    
    db.commit()

    return {"case_id": new_case.id, "status": "processing", "message": "Case submitted successfully"}

@router.get("", response_model=list[models.CaseListResponse])
def get_cases(skip: int = 0, limit: int = 100, db: Session = Depends(database.get_db), current_user: models.Urologist = Depends(auth.get_current_user)):
    cases = db.query(models.Case).filter(models.Case.is_deleted == False).order_by(models.Case.created_at.desc()).offset(skip).limit(limit).all()
    
    results = []
    for case in cases:
        patient = db.query(models.PatientMetadata).filter(models.PatientMetadata.patient_id == case.patient_id).first()
        results.append({
            "id": case.id,
            "patient_id": case.patient_id,
            "status": case.status,
            "created_at": int(case.created_at.timestamp()) if case.created_at else None,
            "age": patient.age if patient else None,
            "gender": patient.gender if patient else None
        })
    return results

@router.get("/recent", response_model=dict)
def get_recent_cases(limit: int = 5, db: Session = Depends(database.get_db), current_user: models.Urologist = Depends(auth.get_current_user)):
    cases = db.query(models.Case).filter(models.Case.is_deleted == False).order_by(models.Case.created_at.desc()).limit(limit).all()
    
    results = []
    for case in cases:
        patient = db.query(models.PatientMetadata).filter(models.PatientMetadata.patient_id == case.patient_id).first()
        results.append({
            "id": str(case.id),
            "patient_id": case.patient_id,
            "status": case.status,
            "created_at": int(case.created_at.timestamp()) if case.created_at else None,
            "age": patient.age if patient else None,
            "gender": patient.gender if patient else None
        })
    return {"cases": results}

@router.delete("/{case_id}", status_code=204)
def delete_case(case_id: uuid.UUID, db: Session = Depends(database.get_db), current_user: models.Urologist = Depends(auth.get_current_admin)):
    case = db.query(models.Case).filter(models.Case.id == case_id).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
    
    case.is_deleted = True
    db.commit()
    return None

@router.get("/{case_id}/results", response_model=models.ResultResponse)
def get_results(case_id: uuid.UUID, db: Session = Depends(database.get_db), current_user: models.Urologist = Depends(auth.get_current_user)):
    try:
        # 1. Fetch Data
        case = db.query(models.Case).filter(models.Case.id == case_id).first()
        if not case:
            raise HTTPException(status_code=404, detail="Case not found")
            
        biomarker = db.query(models.Biomarker).filter(models.Biomarker.case_id == case_id).first()
        patient = db.query(models.PatientMetadata).filter(models.PatientMetadata.patient_id == case.patient_id).first()
        notes = db.query(models.ClinicalNote).filter(models.ClinicalNote.case_id == case_id).first()
        
        # 2. Extract Values
        psa = biomarker.psa_level if biomarker else 0.0
        pca3 = biomarker.pca3_score if biomarker else 0.0
        age = patient.age if patient else 50
        note_content = notes.content if notes else ""
        
        # 3. AI Service Logic
        risk_score, psa_w, pca3_w, age_w = ai_engine.calculate_risk(psa, pca3, age, note_content)
        
        # 4. Determine Level
        if risk_score >= 0.75:
            risk_level = "High"
        elif risk_score >= 0.45:
            risk_level = "Medium"
        else:
            risk_level = "Low"
            
        # 5. Generate Text & Confidence
        confidence = round(0.80 + (risk_score * 0.18), 2)
        summary_text = ai_engine.generate_clinical_analysis(psa, pca3, age, note_content, risk_level)
        nlp_entities = ai_engine.extract_nlp_entities(psa, note_content)
        
        return {
            "case_id": case_id,
            "fusion_score": risk_score,
            "risk_level": risk_level,
            "confidence_level": confidence,
            "summary": summary_text,
            "biomarker_features": [
                {"name": "PSA Level", "weight": round(psa_w, 2)},
                {"name": "PCA3 Score", "weight": round(pca3_w, 2)},
                {"name": "Age", "weight": round(age_w, 2)},
                {"name": "Clinical History", "weight": 0.15}
            ],
            "nlp_entities": nlp_entities,
            "status": case.status
        }
    except Exception as e:
        print(f"ERROR: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal AI Processing Error")

@router.get("/{case_id}/decision", response_model=models.ClinicalDecisionResponse)
def get_case_decision(case_id: uuid.UUID, db: Session = Depends(database.get_db), current_user: models.Urologist = Depends(auth.get_current_user)):
    decision = db.query(models.ClinicalDecision).filter(models.ClinicalDecision.case_id == case_id).first()
    if not decision:
        raise HTTPException(status_code=404, detail="Decision not found")
    return decision

@router.post("/finalize", response_model=models.ClinicalDecisionResponse)
def finalize_case(decision: models.ClinicalDecisionCreate, db: Session = Depends(database.get_db), current_user: models.Urologist = Depends(auth.get_current_user)):
    
    # Check if case exists
    case = db.query(models.Case).filter(models.Case.id == decision.case_id).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")

    # Check if already finalized
    existing_decision = db.query(models.ClinicalDecision).filter(models.ClinicalDecision.case_id == decision.case_id).first()
    if existing_decision:
         raise HTTPException(status_code=400, detail="Case is already finalized")

    # Safety Protocol Enforcement
    if not decision.agreed_with_ai:
        raise HTTPException(status_code=400, detail="Clinician confirmation required.")

    if not decision.prescription and not decision.referral:
        raise HTTPException(status_code=400, detail="Clinical action (prescription or referral) required before finalization.")

    # 1. Save Decision to DB
    new_decision = models.ClinicalDecision(
        case_id=decision.case_id,
        urologist_id=current_user.id,
        decision_note=decision.decision_note,
        prescription=decision.prescription,
        referral=decision.referral,
        follow_up_date=decision.follow_up_date,
        agreed_with_ai=decision.agreed_with_ai
    )
    db.add(new_decision)
    
    # 2. Update Case Status
    case.status = 'verified'
    
    try:
        db.commit()
        db.refresh(new_decision)
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to save decision: {str(e)}")

    return new_decision
