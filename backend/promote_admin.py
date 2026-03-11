
from sqlalchemy.orm import Session
from database import SessionLocal, engine
import models
import auth  # Assume auth.py exposes get_password_hash
import uuid

# Ensure tables exist (will create if missing, won't update existing unless deleted)
models.Base.metadata.create_all(bind=engine)

def promote_user(email: str, password: str = "password123"):
    db: Session = SessionLocal()
    try:
        user = db.query(models.Urologist).filter(models.Urologist.email == email).first()
        if not user:
            print(f"User {email} not found. Creating new admin user...")
            hashed_password = auth.get_password_hash(password)
            new_user = models.Urologist(
                id=uuid.uuid4(),
                full_name="System Admin",
                hospital_name="MedVision Admin Center",
                license_number="ADMIN-SYS-001",
                email=email,
                password_hash=hashed_password,
                role="admin",
                is_verified=True
            )
            db.add(new_user)
            db.commit()
            print(f"Created new ADMIN user: {email} / {password}")
        else:
            print(f"Found user: {user.full_name}, Current Role: {user.role}")
            if user.role != "admin":
                user.role = "admin"
                db.commit()
                print(f"Update: User {email} promoted to ADMIN.")
            else:
                print(f"User {email} is already ADMIN.")
                
    except Exception as e:
        print(f"Error: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    promote_user("admin_test@medvision.com")
