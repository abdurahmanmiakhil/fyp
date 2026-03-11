
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import models
import auth
import database

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=models.Token)
def register(user: models.UrologistCreate, db: Session = Depends(database.get_db)):
    # Normalize email
    user.email = user.email.lower()
    
    db_user = db.query(models.Urologist).filter(models.Urologist.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = auth.get_password_hash(user.password)
    new_user = models.Urologist(
        full_name=user.full_name,
        hospital_name=user.hospital_name,
        license_number=user.license_number,
        email=user.email,
        password_hash=hashed_password
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    access_token = auth.create_access_token(data={"sub": new_user.email, "role": new_user.role})
    return {"access_token": access_token, "token_type": "bearer"}

from sqlalchemy import func

@router.post("/login", response_model=models.Token)
def login(user: models.UrologistLogin, db: Session = Depends(database.get_db)):
    print(f"Login attempt for: {user.email}")
    # Normalize email
    normalized_email = user.email.lower()
    
    # Case insensitive query
    db_user = db.query(models.Urologist).filter(func.lower(models.Urologist.email) == normalized_email).first()
    print(f"User found: {bool(db_user)}")
    
    if not db_user:
        print("User not found in DB")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    verification = auth.verify_password(user.password, db_user.password_hash)
    print(f"Password verification result: {verification}")
    
    if not verification:
        print("Password verification failed")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token = auth.create_access_token(data={"sub": db_user.email, "role": db_user.role})
    return {"access_token": access_token, "token_type": "bearer"}
