import joblib
import numpy as np
import pandas as pd

# Load models
classifier = joblib.load("condition_classifier.pkl")
recommender = joblib.load("recommendation_model.pkl")

print("Enter teacher/parent observations.")
print("Type 'done' when finished.\n")

observations = []

while True:

    obs = input("Enter observation: ")

    if obs.lower() == "done":
        break

    observations.append(obs)

if len(observations) == 0:
    print("No observations entered.")
    exit()

# -------------------------
# MODEL 1 → Disorder Prediction
# -------------------------

probabilities = classifier.predict_proba(observations)

avg_prob = np.mean(probabilities, axis=0)

labels = classifier.classes_

condition_results = dict(zip(labels, avg_prob))

condition_results = dict(sorted(condition_results.items(),
                                key=lambda x: x[1],
                                reverse=True))

print("\nLearning Difficulty Risk Scores:\n")

for cond, prob in condition_results.items():
    print(f"{cond}: {prob:.2f}")

# -------------------------
# MODEL 2 → Recommendation Prediction
# -------------------------

# convert to dataframe for model input
condition_vector = pd.DataFrame(
    [[
        condition_results["ADHD"],
        condition_results["Dyslexia"],
        condition_results["Dysgraphia"],
        condition_results["Dyscalculia"],
        condition_results["Dyspraxia"],
        condition_results["Autism Spectrum Disorder"]
    ]],
    columns=[
        "ADHD",
        "Dyslexia",
        "Dysgraphia",
        "Dyscalculia",
        "Dyspraxia",
        "Autism Spectrum Disorder"
    ]
)

recommendations = recommender.predict(condition_vector)[0]

recommendation_labels = [
    "phonics_training",
    "reading_support",
    "handwriting_practice",
    "attention_training",
    "motor_skill_training",
    "structured_routine",
    "social_skill_support"
]

recommendation_results = dict(zip(recommendation_labels, recommendations))

recommendation_results = dict(sorted(recommendation_results.items(),
                                     key=lambda x: x[1],
                                     reverse=True))

print("\nRecommended Educational Support:\n")

for rec, score in recommendation_results.items():
    print(f"{rec}: {score:.2f}")