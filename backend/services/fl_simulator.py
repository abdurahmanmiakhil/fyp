
import random
import time

class FLSimulator:
    """
    Simulates the state of a Federated Learning Network.
    Manages global model versions, rounds, and privacy budget.
    """
    
    def __init__(self):
        self.state = {
            "current_round": 15,
            "global_version": "v2.1.0",
            "active_nodes": 4,
            "total_nodes": 5,
            "privacy_budget_spent": 4.2,
            "status": "Idle",  # Idle, Training, Aggregating
            "last_update": time.time()
        }
        self.history = []
        self._generate_mock_history()

    def _generate_mock_history(self):
        """Generates a consistent accuracy curve for the dashboard."""
        base_acc = 0.65
        for r in range(1, self.state["current_round"] + 1):
            # Logarithmic growth simulation
            acc = min(0.98, base_acc + (0.32 * (1 - 1/(r**0.6))))
            acc += random.uniform(-0.005, 0.005) # Less noise
            self.history.append({"round": r, "accuracy": round(acc, 4)})

    def get_status(self):
        """Returns the current simulated state of the FL network."""
        # Dynamic status simulation
        if random.random() > 0.7:
             self.state["status"] = "Training"
        elif random.random() > 0.8:
             self.state["status"] = "Aggregating"
        else:
             self.state["status"] = "Idle"
             
        # Mock privacy budget consumption based on activity
        if self.state["status"] != "Idle":
            self.state["privacy_budget_spent"] += 0.01

        return {
            "current_round": self.state["current_round"],
            "active_nodes": self.state["active_nodes"],
            "total_nodes": self.state["total_nodes"],
            "global_version": self.state["global_version"],
            "privacy_budget_epsilon": round(self.state["privacy_budget_spent"], 2),
            "status": self.state["status"],
            "accuracy_history": self.history
        }

    def trigger_aggregation(self):
        """Simulates a FedAvg aggregation round."""
        self.state["status"] = "Aggregating"
        self.state["current_round"] += 1
        self.state["privacy_budget_spent"] += round(random.uniform(0.1, 0.3), 2)
        
        # Version bump
        major, minor, patch = map(int, self.state["global_version"].lstrip('v').split('.'))
        if self.state["current_round"] % 5 == 0:
            minor += 1
            patch = 0
        else:
            patch += 1
        self.state["global_version"] = f"v{major}.{minor}.{patch}"
        
        # Update history
        new_acc = self.history[-1]["accuracy"] + random.uniform(0.001, 0.01)
        new_acc = min(0.99, new_acc)
        self.history.append({"round": self.state["current_round"], "accuracy": round(new_acc, 4)})
        
        return {
            "message": "Aggregation triggered successfully",
            "new_round": self.state["current_round"],
            "global_version": self.state["global_version"]
        }

fl_service = FLSimulator()
