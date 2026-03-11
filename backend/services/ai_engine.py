
import random

class AIEngine:
    """
    Dedicated service for handling AI-driven risk assessment, 
    clinical analysis text generation, and dynamic NLP entity extraction.
    """

    @staticmethod
    def calculate_risk(psa: float, pca3: float, age: int, notes: str):
        """
        Determinist risk calculation based on biomarkers and clinical features.
        Handles None types gracefully.
        """
        # Defaulting safely
        psa_val = psa or 0.0
        pca3_val = pca3 or 0.0
        age_val = age or 50
        notes_val = (notes or "").lower()

        # Normalization (Simulated constraints based on medical literature)
        psa_weight = min(psa_val / 10.0, 1.0)       # 10 ng/mL is high
        pca3_weight = min(pca3_val / 35.0, 1.0)     # 35 score is high risk
        age_weight = min((age_val - 40) / 40.0, 1.0) # Scale age impact from 40-80
        age_weight = max(0, age_weight)

        # Boolean factors
        symptom_weight = 0.15 if "nocturia" in notes_val or "urgency" in notes_val else 0.0

        # Weighted Sum (Fusion Logic)
        risk_score = (
            psa_weight * 0.45 +
            pca3_weight * 0.35 +
            age_weight * 0.10 +
            symptom_weight
        )
        
        # Clamp
        risk_score = max(0.0, min(risk_score, 0.99))
        
        return round(risk_score, 2), psa_weight, pca3_weight, age_weight

    @staticmethod
    def generate_clinical_analysis(psa, pca3, age, notes, risk_level):
        """
        Generates a professional clinical summary based on patient data.
        """
        parts = []
        psa_val = psa or 0.0
        pca3_val = pca3 or 0.0
        age_val = age or 0
        notes_val = (notes or "").lower()

        # 1. Biomarker Analysis
        if psa_val > 4.0:
            parts.append(f"PSA levels are elevated ({psa_val} ng/mL), exceeding the standard threshold of 4.0 ng/mL.")
        else:
            parts.append(f"PSA levels ({psa_val} ng/mL) are within the normal range.")

        if pca3_val > 25.0:
            parts.append(f"The PCA3 score ({pca3_val}) indicates a significant probability of aggressive prostate cancer.")
        
        # 2. Demographic Context
        if age_val > 65:
            parts.append("Patient age places them in a higher risk demographic for oncological progression.")

        # 3. Clinical Symptoms
        if "nocturia" in notes_val:
            parts.append("Reported symptoms of nocturia correlate with localized prostatic issues.")
        elif "hematuria" in notes_val:
            parts.append("Presence of hematuria requires immediate investigation for malignancy or infection.")

        # 4. Final Recommendation
        if risk_level == "High":
            parts.append("AI Model Conclusion: High likelihood of clinically significant prostate cancer. Urgent biopsy and mpMRI recommended.")
        elif risk_level == "Medium":
            parts.append("AI Model Conclusion: Moderate risk detected. Recommended surveillance and repeat PSA testing in 3 months.")
        else:
            parts.append("AI Model Conclusion: Low risk. Continued routine screening is advised.")

        return " ".join(parts)

    @staticmethod
    def extract_nlp_entities(psa, notes):
        """
        Simulates NLP entity extraction from clinical notes.
        """
        entities = []
        psa_val = psa or 0.0
        notes_val = (notes or "").lower()

        if "nocturia" in notes_val:
            entities.append({"text": "nocturia", "type": "SYMPTOM", "importance_score": 0.9, "meta": "Urinary symptom"})
        
        if "hematuria" in notes_val:
            entities.append({"text": "hematuria", "type": "SYMPTOM", "importance_score": 0.95, "meta": "High urgency"})

        if "family history" in notes_val:
            entities.append({"text": "family history", "type": "RISK_FACTOR", "importance_score": 0.85, "meta": "Genetic Predisposition"})

        if psa_val > 4.0:
            entities.append({"text": f"PSA {psa_val} ng/mL", "type": "BIOMARKER", "importance_score": 0.95, "meta": "Elevated"})
        else:
            entities.append({"text": "Normal PSA", "type": "BIOMARKER", "importance_score": 0.2, "meta": "Routine"})

        return entities

ai_engine = AIEngine()
