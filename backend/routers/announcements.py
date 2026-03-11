from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import models
import database
import auth
from typing import List
import uuid

router = APIRouter(prefix="/api/announcements", tags=["Announcements"])

@router.get("", response_model=List[models.AnnouncementResponse])
def get_announcements(db: Session = Depends(database.get_db)):
    # Fetch active announcements for everyone, all for admins? 
    # Spec says "Show only active announcements to non-admin users"
    # Ideally we check user role, but this is a public endpoint often.
    # Let's return all active ones by default.
    return db.query(models.Announcement).filter(models.Announcement.is_active == True).order_by(models.Announcement.created_at.desc()).all()

@router.get("/all", response_model=List[models.AnnouncementResponse])
def get_all_announcements(db: Session = Depends(database.get_db), current_admin: models.Urologist = Depends(auth.get_current_admin)):
    # Admin only: see everything including inactive
    return db.query(models.Announcement).order_by(models.Announcement.created_at.desc()).all()

@router.post("", response_model=models.AnnouncementResponse)
def create_announcement(announcement: models.AnnouncementCreate, db: Session = Depends(database.get_db), current_admin: models.Urologist = Depends(auth.get_current_admin)):
    new_announcement = models.Announcement(
        **announcement.dict(),
        created_by=current_admin.id
    )
    db.add(new_announcement)
    db.commit()
    db.refresh(new_announcement)
    return new_announcement

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_announcement(id: uuid.UUID, db: Session = Depends(database.get_db), current_admin: models.Urologist = Depends(auth.get_current_admin)):
    announcement = db.query(models.Announcement).filter(models.Announcement.id == id).first()
    if not announcement:
        raise HTTPException(status_code=404, detail="Announcement not found")
    
    db.delete(announcement)
    db.commit()
    return None

@router.put("/{id}", response_model=models.AnnouncementResponse)
def update_announcement(id: uuid.UUID, announcement: models.AnnouncementCreate, db: Session = Depends(database.get_db), current_admin: models.Urologist = Depends(auth.get_current_admin)):
    db_announcement = db.query(models.Announcement).filter(models.Announcement.id == id).first()
    if not db_announcement:
        raise HTTPException(status_code=404, detail="Announcement not found")
    
    db_announcement.title = announcement.title
    db_announcement.content = announcement.content
    db_announcement.is_active = announcement.is_active
    
    db.commit()
    db.refresh(db_announcement)
    return db_announcement
