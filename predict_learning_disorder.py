import joblib
import numpy as np

# load trained model
model = joblib.load("condition_classifier.pkl")

print("Enter observations from teacher/parent.")
print("Type 'done' when finished.\n")

observations = []

while True:

    obs = input("Enter observation: ")

    if obs.lower() == "done":
        break

    observations.append(obs)

# predict probabilities
probabilities = model.predict_proba(observations)

# average probabilities
avg_prob = np.mean(probabilities, axis=0)

labels = model.classes_

results = dict(zip(labels, avg_prob))

# sort results
results = dict(sorted(results.items(), key=lambda x: x[1], reverse=True))

print("\nFinal Learning Difficulty Risk Scores:\n")

for disorder, prob in results.items():
    print(f"{disorder}: {prob:.2f}")

print("\nMost likely learning difficulty:", max(results, key=results.get))