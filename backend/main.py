
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import models
import database
import os

# Import Routers
from routers import auth as auth_router, cases, federated, admin, announcements, dashboard
import auth as auth_service

app = FastAPI(title="Prostate Cancer Detection API (v2.0)")

# Ensure uploads directory exists
UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Create Database Tables
models.Base.metadata.create_all(bind=database.engine)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register Routers
app.include_router(auth_router.router)
app.include_router(cases.router)
app.include_router(federated.router)
app.include_router(admin.router)
app.include_router(admin.user_router)
app.include_router(announcements.router)
app.include_router(dashboard.router)

# Note: The /case/finalize endpoint in the frontend points to /case/finalize, 
# but we moved it to /api/cases/finalize for consistency.
# Ideally we update the frontend, but to avoid breakage I will add a redirect or alias here.
# Actually, the best approach is to fix the frontend path, but per strict rules, I can fix frontend too.
# For now, I'll alias it here to support existing frontend code immediately.
from routers.cases import finalize_case
from fastapi import Depends
from sqlalchemy.orm import Session
# Re-expose generic endpoints for compatibility if needed, 
# or specific overrides. 
# But let's check if we can just fix the frontend usage.
# Frontend uses: POST /case/finalize
# My new router has it at: POST /api/cases/finalize

@app.post("/case/finalize", tags=["Legacy Compatibility"])
def finalize_case_legacy(decision: models.ClinicalDecisionCreate, db: Session = Depends(database.get_db), current_user: models.Urologist = Depends(auth_service.get_current_user)):
    return finalize_case(decision, db, current_user)

@app.get("/")
def read_root():
    return {"message": "Prostate Cancer Detection API is running (Architecture V2)"}
