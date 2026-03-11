
from fastapi import APIRouter, Depends
import models
import auth
from services.fl_service import fl_service
import database
from sqlalchemy.orm import Session

router = APIRouter(prefix="/api/fl", tags=["Federated Learning"])

@router.get("/status", response_model=models.FLStatusResponse)
def get_fl_status(db: Session = Depends(database.get_db), current_user: models.Urologist = Depends(auth.get_current_user)):
    return fl_service.get_status(db)

@router.get("/accuracy-history")
def get_accuracy_history(db: Session = Depends(database.get_db), current_user: models.Urologist = Depends(auth.get_current_user)):
    history = db.query(models.FLRoundHistory).order_by(models.FLRoundHistory.round_num.asc()).all()
    return [
        {"round": h.round_num, "accuracy": h.accuracy, "timestamp": h.timestamp}
        for h in history
    ]

@router.post("/aggregate", response_model=models.AggregationResponse)
def trigger_aggregation(db: Session = Depends(database.get_db), current_user: models.Urologist = Depends(auth.get_current_user)):
    return fl_service.trigger_aggregation(db)
