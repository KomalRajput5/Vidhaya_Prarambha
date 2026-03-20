import json
import pandas as pd
import random

# condition names
conditions = [
    "ADHD",
    "Dyslexia",
    "Dysgraphia",
    "Dyscalculia",
    "Dyspraxia",
    "Autism Spectrum Disorder"
]

# recommendation strategies
recommendations = [
    "phonics_training",
    "reading_support",
    "handwriting_practice",
    "attention_training",
    "motor_skill_training",
    "structured_routine",
    "social_skill_support"
]

# JSON files containing symptoms
condition_files = [
    "adhd_full_structured.json",
    "dyslexia_structured.json",
    "dyscalculia_structured.json",
    "dysgraphia_structured.json",
    "dyspraxia_structured.json",
    "autism_structured.json"
]

dataset = []

for file in condition_files:

    with open(file, "r", encoding="utf-8") as f:
        data = json.load(f)

    condition = data["condition"]

    for symptom in data["symptoms"]:

        row = {}

        # initialize all condition probabilities
        for c in conditions:
            row[c] = 0

        # assign high probability for the main condition
        row[condition] = round(random.uniform(0.6, 0.9), 2)

        # initialize recommendation scores
        for r in recommendations:
            row[r] = round(random.uniform(0.1, 0.4), 2)

        # stronger recommendations depending on condition

        if condition == "Dyslexia":
            row["phonics_training"] = round(random.uniform(0.8, 0.95), 2)
            row["reading_support"] = round(random.uniform(0.75, 0.9), 2)

        if condition == "ADHD":
            row["attention_training"] = round(random.uniform(0.8, 0.95), 2)
            row["structured_routine"] = round(random.uniform(0.75, 0.9), 2)

        if condition == "Dysgraphia":
            row["handwriting_practice"] = round(random.uniform(0.8, 0.95), 2)

        if condition == "Dyspraxia":
            row["motor_skill_training"] = round(random.uniform(0.8, 0.95), 2)

        if condition == "Autism Spectrum Disorder":
            row["social_skill_support"] = round(random.uniform(0.8, 0.95), 2)
            row["structured_routine"] = round(random.uniform(0.75, 0.9), 2)

        dataset.append(row)

df = pd.DataFrame(dataset)

df.to_csv("recommendation_dataset.csv", index=False)

print("Recommendation dataset created successfully.")
print("Dataset size:", len(df))