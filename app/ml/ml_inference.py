import joblib
import os

MODEL_PATH = os.path.join(os.path.dirname(__file__), "risk2_model.pkl")

class StudentRiskModel:
    def __init__(self):
        if not os.path.exists(MODEL_PATH):
            raise FileNotFoundError("risk2_model.pkl not found.")
        self.model = joblib.load(MODEL_PATH)

    def predict_risk(self, feature_vector):
        """
        feature_vector: List[float] of length 9
        Returns: risk_score (0, 1, or 2)
        """
        prediction = self.model.predict([feature_vector])[0]
        return float(prediction)
