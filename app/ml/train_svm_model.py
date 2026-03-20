import pandas as pd
import joblib
from sklearn.model_selection import train_test_split
from sklearn.svm import SVC
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.metrics import classification_report

# Load synthetic dataset
df = pd.read_csv("synthetic_student_risk_data.csv")

X = df.drop(columns=["label"])
y = df["label"]

# Train-test split
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

# SVM Pipeline
pipeline = Pipeline([
    ("scaler", StandardScaler()),
    ("svm", SVC(
        kernel="linear",
        probability=True,
        class_weight="balanced",
        random_state=42
    ))
])

# Train
pipeline.fit(X_train, y_train)

# Evaluate
y_pred = pipeline.predict(X_test)
print("📊 MODEL EVALUATION")
print(classification_report(y_test, y_pred))

# Save model
joblib.dump(pipeline, "risk_model.pkl")
print("✅ SVM model saved as risk_model.pkl")
