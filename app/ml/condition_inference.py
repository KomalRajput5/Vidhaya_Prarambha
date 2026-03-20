import joblib
import numpy as np
import pandas as pd
import os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(__file__)))
CLASSIFIER_PATH = os.path.join(BASE_DIR, "condition_classifier.pkl")
RECOMMENDER_PATH = os.path.join(BASE_DIR, "recommendation_model.pkl")

class ConditionPipeline:
    def __init__(self):
        self.classifier = joblib.load(CLASSIFIER_PATH)
        self.recommender = joblib.load(RECOMMENDER_PATH)
        self.condition_labels = [
            "ADHD",
            "Dyslexia",
            "Dysgraphia",
            "Dyscalculia",
            "Dyspraxia",
            "Autism Spectrum Disorder"
        ]
        self.recommendation_labels = [
            "phonics_training",
            "reading_support",
            "handwriting_practice",
            "attention_training",
            "motor_skill_training",
            "structured_routine",
            "social_skill_support"
        ]

    def predict(self, observations: list):
        if not observations:
            return {}, {}

        # -------------------------
        # MODEL 1 → Disorder Prediction
        # -------------------------
        probabilities = self.classifier.predict_proba(observations)
        avg_prob = np.mean(probabilities, axis=0)
        
        labels = [str(label) for label in self.classifier.classes_]
        avg_prob = [float(prob) for prob in avg_prob]
        
        condition_results = dict(zip(labels, avg_prob))
        condition_results = dict(sorted(condition_results.items(), key=lambda x: x[1], reverse=True))

        # -------------------------
        # MODEL 2 → Recommendation Prediction
        # -------------------------
        condition_vector_data = {label: [condition_results.get(label, 0.0)] for label in self.condition_labels}
        condition_vector = pd.DataFrame(condition_vector_data)

        # Force column order based on self.condition_labels
        condition_vector = condition_vector[self.condition_labels]
        
        recommendations = self.recommender.predict(condition_vector)[0]
        recommendations = [float(r) for r in recommendations]
        
        recommendation_results = dict(zip(self.recommendation_labels, recommendations))
        recommendation_results = dict(sorted(recommendation_results.items(), key=lambda x: x[1], reverse=True))

        return condition_results, recommendation_results
