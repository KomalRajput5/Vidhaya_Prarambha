from app.ml.feature_extractor import extract_features
from app.ml.ml_inference import StudentRiskModel
from app.models import Observation

obs = Observation(
    attention_behavior="He is struggling to pay attention",
    reading_behavior="Excellent at reading",
    writing_behavior="Poor writing skills, unable to hold pencil",
    instruction_behavior="Good at following simple instructions",
    social_behavior="Great at making friends"
)

features = extract_features([obs], [])
print(f"Extracted features: {features}")

model = StudentRiskModel()
score = model.predict_risk(features)
print(f"Predicted Risk Score: {score}")
