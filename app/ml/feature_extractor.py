from typing import List
from app.models import Observation, ParentRoutine


def extract_features(
    observations: List[Observation],
    parent_routines: List[ParentRoutine]
):
    # Default to a neutral score of 3 for all 9 fields
    features = {
        "phonological_awareness": 3,
        "letter_recognition": 3,
        "number_recognition": 3,
        "counting_skill": 3,
        "working_memory": 3,
        "attention_span": 3,
        "fine_motor_skill": 3,
        "language_clarity": 3,
        "following_instructions": 3
    }
    
    if not observations:
        return list(features.values())

    recent_obs = observations[0]
    
    # Simple mapping helper
    def map_score(text):
        if not text: return 3
        t = text.lower()
        if "struggle" in t or "poor" in t or "bad" in t or "low" in t or "issue" in t:
            return 2
        if "severe" in t or "cannot" in t or "unable" in t:
            return 1
        if "excellent" in t or "great" in t or "high" in t or "very good" in t:
            return 5
        if "good" in t or "better" in t or "improved" in t:
            return 4
        return 3

    if recent_obs.reading_behavior:
        score = map_score(recent_obs.reading_behavior)
        features["phonological_awareness"] = score
        features["letter_recognition"] = score
        features["language_clarity"] = score
        
    if recent_obs.writing_behavior:
        score = map_score(recent_obs.writing_behavior)
        features["number_recognition"] = score
        features["counting_skill"] = score
        features["fine_motor_skill"] = score

    if recent_obs.attention_behavior:
        score = map_score(recent_obs.attention_behavior)
        features["attention_span"] = score
        
    if recent_obs.instruction_behavior:
        score = map_score(recent_obs.instruction_behavior)
        features["following_instructions"] = score
        features["working_memory"] = score

    return list(features.values())
