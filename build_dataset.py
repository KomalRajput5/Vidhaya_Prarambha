import json
import pandas as pd

dataset = []

files = [
    "adhd_full_structured.json",
    "dyslexia_structured.json",
    "dyscalculia_structured.json",
    "dysgraphia_structured.json",
    "dyspraxia_structured.json",
    "autism_structured.json"
]

for file in files:

    with open(file, "r", encoding="utf-8") as f:
        data = json.load(f)

    condition = data["condition"]

    for symptom in data["symptoms"]:

        dataset.append({
            "text": symptom["description"],
            "category": symptom["category"],
            "label": condition
        })

df = pd.DataFrame(dataset)

df.to_csv("learning_disorder_dataset.csv", index=False)

print("Dataset created successfully!")
print("Total samples:", len(df))
print(df.head())