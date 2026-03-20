import pandas as pd
import joblib

from sklearn.multioutput import MultiOutputRegressor
from sklearn.linear_model import LinearRegression

# load dataset
df = pd.read_csv("recommendation_dataset.csv")

# input features (condition probabilities)
X = df[[
    "ADHD",
    "Dyslexia",
    "Dysgraphia",
    "Dyscalculia",
    "Dyspraxia",
    "Autism Spectrum Disorder"
]]

# output targets (recommendation scores)
y = df[[
    "phonics_training",
    "reading_support",
    "handwriting_practice",
    "attention_training",
    "motor_skill_training",
    "structured_routine",
    "social_skill_support"
]]

# create model
model = MultiOutputRegressor(LinearRegression())

# train model
model.fit(X, y)

# save model
joblib.dump(model, "recommendation_model.pkl")

print("Recommendation model trained successfully!")