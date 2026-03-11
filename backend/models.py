from sqlalchemy import Column, String, Boolean, ForeignKey, Integer, TIMESTAMP, func, Float, Text
from sqlalchemy import Uuid
from sqlalchemy.orm import relationship
from database import Base
import uuid
from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

# --- SQLAlchemy Models ---

class Urologist(Base):
    __tablename__ = "urologists"

    id = Column(Uuid, primary_key=True, default=uuid.uuid4)
    full_name = Column(String, nullable=False)
    hospital_name = Column(String, nullable=False)
    license_number = Column(String, unique=True, nullable=False)
    email = Column(String, unique=True, nullable=False)
    password_hash = Column(String, nullable=False)
    is_verified = Column(Boolean, default=False)
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now())
    
    # New Fields for RBAC
    role = Column(String, default="urologist") # 'admin' or 'urologist'
    hospital_id = Column(Uuid, ForeignKey("hospitals.id"), nullable=True) # Link to topology

class Hospital(Base):
    __tablename__ = "hospitals"
    
    id = Column(Uuid, primary_key=True, default=uuid.uuid4)
    name = Column(String, nullable=False)
    location = Column(String, nullable=False)
    mobile_app_url = Column(String, nullable=True)
    weightage = Column(Float, default=1.0)
    is_active = Column(Boolean, default=True)
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now())

class Announcement(Base):
    __tablename__ = "announcements"
    
    id = Column(Uuid, primary_key=True, default=uuid.uuid4)
    title = Column(String, nullable=False)
    content = Column(Text, nullable=False)
    created_by = Column(Uuid, ForeignKey("urologists.id"))
    is_active = Column(Boolean, default=True)
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now())
    
    # Relationship
    author = relationship("Urologist")

class FLGlobalState(Base):
    __tablename__ = "fl_global_state"
    
    id = Column(Integer, primary_key=True) # Singleton: ID 1
    global_model_version = Column(String, default="v1.0.0")
    current_round = Column(Integer, default=0)
    validation_accuracy = Column(Float, default=0.0)
    convergence_score = Column(Float, default=0.0)
    last_updated = Column(TIMESTAMP(timezone=True), server_default=func.now(), onupdate=func.now())

class FLRoundHistory(Base):
    __tablename__ = "fl_round_history"
    
    id = Column(Uuid, primary_key=True, default=uuid.uuid4)
    round_num = Column(Integer, nullable=False)
    accuracy = Column(Float, nullable=False)
    timestamp = Column(TIMESTAMP(timezone=True), server_default=func.now())

class PatientMetadata(Base):
    __tablename__ = "patient_metadata"

    patient_id = Column(String, primary_key=True)
    age = Column(Integer)
    gender = Column(String)
    medical_history = Column(Text)
    assigned_urologist_id = Column(Uuid, ForeignKey("urologists.id"))
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now())
    
    # Relationships
    urologist = relationship("Urologist")

class Case(Base):
    __tablename__ = "cases"

    id = Column(Uuid, primary_key=True, default=uuid.uuid4)
    patient_id = Column(String, ForeignKey("patient_metadata.patient_id"))
    urologist_id = Column(Uuid, ForeignKey("urologists.id"))
    status = Column(String, default='pending')
    is_deleted = Column(Boolean, default=False) # Soft delete
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now())

class Biomarker(Base):
    __tablename__ = "biomarkers"

    id = Column(Uuid, primary_key=True, default=uuid.uuid4)
    case_id = Column(Uuid, ForeignKey("cases.id"))
    file_path = Column(String, nullable=False)
    file_type = Column(String, nullable=False)
    description = Column(String)
    psa_level = Column(Float, nullable=True)
    pca3_score = Column(Float, nullable=True)
    tmprss2_erg_score = Column(Float, nullable=True)
    uploaded_at = Column(TIMESTAMP(timezone=True), server_default=func.now())

class ClinicalNote(Base):
    __tablename__ = "clinical_notes"

    id = Column(Uuid, primary_key=True, default=uuid.uuid4)
    case_id = Column(Uuid, ForeignKey("cases.id"))
    content = Column(Text, nullable=False)
    is_deidentified = Column(Boolean, default=False)
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now())

class ClinicalDecision(Base):
    __tablename__ = "clinical_decisions"

    id = Column(Uuid, primary_key=True, default=uuid.uuid4)
    case_id = Column(Uuid, ForeignKey("cases.id"))
    urologist_id = Column(Uuid, ForeignKey("urologists.id"))
    decision_note = Column(Text, nullable=False)
    prescription = Column(String, nullable=True)
    referral = Column(String, nullable=True)
    follow_up_date = Column(String, nullable=True)
    agreed_with_ai = Column(Boolean, nullable=False)
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now())


# --- Pydantic Schemas ---

class UrologistCreate(BaseModel):
    full_name: str
    hospital_name: str
    license_number: str
    email: EmailStr
    password: str
    role: Optional[str] = "urologist"

class UrologistLogin(BaseModel):
    email: EmailStr
    password: str

class UrologistResponse(BaseModel):
    id: uuid.UUID
    full_name: str
    email: EmailStr
    role: str
    hospital_name: str
    
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

class HospitalCreate(BaseModel):
    name: str
    location: str
    mobile_app_url: Optional[str] = None
    weightage: float = 1.0

class HospitalResponse(BaseModel):
    id: uuid.UUID
    name: str
    location: str
    mobile_app_url: Optional[str]
    weightage: float
    is_active: bool
    
    class Config:
        from_attributes = True

class AnnouncementCreate(BaseModel):
    title: str
    content: str
    is_active: bool = True

class AnnouncementResponse(BaseModel):
    id: uuid.UUID
    title: str
    content: str
    created_at: datetime
    is_active: bool
    author_name: Optional[str] = None
    
    class Config:
        from_attributes = True

class DashboardSummaryResponse(BaseModel):
    total_cases: int
    total_users: int
    processed_decisions: int
    recent_cases: List[dict] # Simplified for summary
    announcements_count: int

class CaseResponse(BaseModel):
    case_id: uuid.UUID
    status: str
    message: str

class Feature(BaseModel):
    name: str
    weight: float

class Entity(BaseModel):
    text: str
    importance_score: float

class ResultResponse(BaseModel):
    case_id: uuid.UUID
    fusion_score: float
    risk_level: str
    confidence_level: float
    biomarker_features: List[Feature]
    nlp_entities: List[Entity]
    summary: str
    status: str

class FLStatusResponse(BaseModel):
    active_nodes: int
    total_nodes: int
    current_round: int
    global_version: str
    privacy_budget_epsilon: float
    status: str
    global_accuracy_history: List[dict] # {round: int, accuracy: float}

class AggregationResponse(BaseModel):
    message: str
    new_round: int
    global_version: str

class ClinicalDecisionCreate(BaseModel):
    case_id: uuid.UUID
    decision_note: str
    prescription: Optional[str] = None
    referral: Optional[str] = None
    follow_up_date: Optional[str] = None
    agreed_with_ai: bool

class ClinicalDecisionResponse(BaseModel):
    id: uuid.UUID
    case_id: uuid.UUID
    urologist_id: uuid.UUID
    decision_note: str
    prescription: Optional[str]
    referral: Optional[str]
    follow_up_date: Optional[str]
    agreed_with_ai: bool
    created_at: datetime
    status: str = "verified"

    class Config:
        from_attributes = True

class CaseListResponse(BaseModel):
    id: uuid.UUID
    patient_id: str
    status: str
    created_at: int
    age: Optional[int]
    gender: Optional[str]
