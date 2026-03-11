import models
import random
from sqlalchemy.orm import Session
from datetime import datetime

class FLService:
    """
    Manages the state of the Federated Learning Network using Database Persistence.
    Replaces FLSimulator with real (or simulated-persistent) logic.
    """

    def get_status(self, db: Session):
        # 1. Fetch Global State
        state = db.query(models.FLGlobalState).first()
        if not state:
            # Initialize if not exists
            state = models.FLGlobalState(
                id=1,
                global_model_version="v2.1.0",
                current_round=15,
                validation_accuracy=0.85,
                convergence_score=0.92
            )
            db.add(state)
            db.commit()
            db.refresh(state)

        # 2. Fetch History
        history = db.query(models.FLRoundHistory).order_by(models.FLRoundHistory.round_num).all()
        
        # If history is empty, seed it (migration/init logic)
        if not history:
             base_acc = 0.65
             for r in range(1, state.current_round + 1):
                acc = min(0.98, base_acc + (0.32 * (1 - 1/(r**0.6))))
                new_hist = models.FLRoundHistory(round_num=r, accuracy=round(acc, 4))
                db.add(new_hist)
             db.commit()
             history = db.query(models.FLRoundHistory).order_by(models.FLRoundHistory.round_num).all()

        # 3. Simulate Active Nodes and Privacy Budget (Calculated or Stored)
        # In a real system, these might be tracked in a separate table or Redis.
        # For this upgraded prototype, we calculate them deterministically/randomly based on state.
        
        # Consistent total nodes
        total_nodes = db.query(models.Hospital).count()
        if total_nodes == 0: total_nodes = 5 # Fallback
        
        active_nodes = max(1, total_nodes - random.choice([0, 1])) # Fluctuate slightly
        
        # Privacy budget grows with rounds
        privacy_budget = 4.0 + (state.current_round * 0.05)

        return {
            "current_round": state.current_round,
            "active_nodes": active_nodes,
            "total_nodes": total_nodes,
            "global_version": state.global_model_version,
            "privacy_budget_epsilon": round(privacy_budget, 2),
            "status": "Idle", # Or determine based on recent activity timestamp
            "global_accuracy_history": [{"round": h.round_num, "accuracy": h.accuracy} for h in history]
        }

    def trigger_aggregation(self, db: Session):
        state = db.query(models.FLGlobalState).first()
        if not state:
            self.get_status(db) # Initialize
            state = db.query(models.FLGlobalState).first()
            
        # Update State
        state.current_round += 1
        
        # Version bump logic
        major, minor, patch = map(int, state.global_model_version.lstrip('v').split('.'))
        if state.current_round % 5 == 0:
            minor += 1
            patch = 0
        else:
            patch += 1
        state.global_model_version = f"v{major}.{minor}.{patch}"
        
        # New Accuracy
        last_metric = db.query(models.FLRoundHistory).order_by(models.FLRoundHistory.round_num.desc()).first()
        last_acc = last_metric.accuracy if last_metric else 0.65
        new_acc = min(0.99, last_acc + random.uniform(0.001, 0.01))
        
        # Save History
        new_hist = models.FLRoundHistory(
            round_num=state.current_round,
            accuracy=round(new_acc, 4)
        )
        db.add(new_hist)
        
        # Commit
        db.commit()
        db.refresh(state)
        
        return {
            "message": "Aggregation triggered successfully",
            "new_round": state.current_round,
            "global_version": state.global_model_version
        }

fl_service = FLService()
