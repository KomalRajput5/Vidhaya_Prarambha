# app/routes_analysis.py (FINAL CORRECTED VERSION)

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
import json
from . import models, schemas, database, auth
from .llm_service import LLMEarlyDetectionService
from app.ml.condition_inference import ConditionPipeline
from app.ml.condition_inference import ConditionPipeline

router = APIRouter(
    prefix="/analysis",
    tags=["Analysis"]
)
llm_service = LLMEarlyDetectionService()
condition_pipeline = ConditionPipeline()



@router.post("/auto/{student_id}")
def auto_analyze(  # Removed async, not needed for this version
        student_id: int,
        db: Session = Depends(database.get_db),
        current_user: dict = Depends(auth.get_current_user)
):
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Only admins can generate reports")

    student = db.query(models.Student).filter(models.Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    # Fetch BOTH data sources
    teacher_obs = db.query(models.Observation).filter(models.Observation.student_id == student_id).order_by(
        models.Observation.date.desc()).limit(5).all()
    parent_routines = db.query(models.ParentRoutine).filter(models.ParentRoutine.student_id == student_id).order_by(
        models.ParentRoutine.date.desc()).limit(5).all()
    # ---------------- OLD ML (REMOVED) ----------------
    # ml_risk_score is now derived from the highest probability condition
    # to maintain compatibility with the database schema
    ml_risk_score = 0.0

    if not teacher_obs and not parent_routines:
        raise HTTPException(status_code=400, detail="No data found to analyze.")

    # ---------------- TEXT EXTRACTION FOR NEW ML PIPELINE ----------------
    observations_text = []

    for obs in teacher_obs:
        if obs.activity_conducted: observations_text.append(f"Activity conducted: {obs.activity_conducted}")
        if obs.attention_behavior: observations_text.append(f"Attention: {obs.attention_behavior}")
        if obs.instruction_behavior: observations_text.append(f"Instructions: {obs.instruction_behavior}")
        if obs.reading_behavior: observations_text.append(f"Reading: {obs.reading_behavior}")
        if obs.writing_behavior: observations_text.append(f"Writing: {obs.writing_behavior}")
        if obs.social_behavior: observations_text.append(f"Social: {obs.social_behavior}")
        if obs.notes: observations_text.append(f"Teacher notes: {obs.notes}")

    for r in parent_routines:
        if r.recognizes_letters: observations_text.append(f"Recognizes letters: {r.recognizes_letters}")
        if r.identifies_beginning_sounds: observations_text.append(f"Identifies beginning sounds: {r.identifies_beginning_sounds}")
        if r.struggles_to_speak_clearly: observations_text.append(f"Struggles to speak clearly: {r.struggles_to_speak_clearly}")
        if r.recognizes_numbers: observations_text.append(f"Recognizes numbers: {r.recognizes_numbers}")
        if r.counts_objects_accurately: observations_text.append(f"Counts objects accurately: {r.counts_objects_accurately}")
        if r.follows_two_step_instructions: observations_text.append(f"Follows two step instructions: {r.follows_two_step_instructions}")
        if r.forgets_instructions_quickly: observations_text.append(f"Forgets instructions quickly: {r.forgets_instructions_quickly}")
        if r.stays_focused_15_minutes: observations_text.append(f"Stays focused 15 minutes: {r.stays_focused_15_minutes}")
        if r.has_consistent_sleep_schedule: observations_text.append(f"Has consistent sleep schedule: {r.has_consistent_sleep_schedule}")
        if r.seems_tired_or_low_energy: observations_text.append(f"Seems tired or low energy: {r.seems_tired_or_low_energy}")
        if r.parent_notes: observations_text.append(f"Parent notes: {r.parent_notes}")

    # ---------------- NEW ML CONDITIONS & RECOMMENDATIONS ----------------
    condition_results, recommendation_results = condition_pipeline.predict(observations_text)
    
    # Calculate a composite score based on max probability found for DB compatibility
    if condition_results:
        ml_risk_score = float(max(condition_results.values()))
    else:
        ml_risk_score = 0.0

    try:
        student_data = {"name": student.name, "age": student.age}

        # --- THIS IS THE FIX ---
        # Call the new, comprehensive analysis function
        analysis_result = llm_service.analyze_student_data(
            student_data,
            teacher_obs,
            parent_routines,
            condition_results,
            recommendation_results
        )

        if analysis_result.get("risk_level") == "error":
            raise HTTPException(status_code=502, detail=analysis_result.get("explanation", "LLM Analysis failed due to an API error."))

        db_analysis = models.Analysis(
            student_id=student_id,
            model_version="svm-v1 + llm-v2.1",
            risk_level=analysis_result.get("risk_level"),
            risk_score=ml_risk_score,
            challenges=analysis_result.get("challenges"),
            flags=json.dumps(analysis_result.get("key_indicators", [])),
            explanations=analysis_result.get("explanation"),
            recommendations=json.dumps({
                "teacher": analysis_result.get("teacher_recommendations", []),
                "parent": analysis_result.get("parent_recommendations", [])
            }),
            next_steps=json.dumps(analysis_result.get("next_steps", []))
        )


        db.add(db_analysis)
        db.commit()
        db.refresh(db_analysis)

        # We need to return the raw data, not the DB object, for the modal
        return analysis_result

    except Exception as e:
        db.rollback()
        print(f"CRITICAL ERROR in Analysis: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# (The GET /analysis endpoint can be removed for now to simplify)

# ======================================================
# GET ANALYSIS HISTORY (Teacher / Parent)
# ======================================================
@router.get("/student/{student_id}", response_model=List[schemas.AnalysisOut])
def get_student_analysis(
    student_id: int,
    db: Session = Depends(database.get_db),
    current_user: dict = Depends(auth.get_current_user)
):
    student = db.query(models.Student).filter(models.Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    if current_user["role"] == "teacher":
        if student.teacher_id != current_user["user_id"]:
            raise HTTPException(status_code=403, detail="Not authorized")
    elif current_user["role"] == "parent":
        if student.parent_email != current_user["email"]:
            raise HTTPException(status_code=403, detail="Not authorized")
    elif current_user["role"] == "admin":
        pass
    else:
        raise HTTPException(status_code=403, detail="Not authorized")

    analyses = (
        db.query(models.Analysis)
        .filter(models.Analysis.student_id == student_id)
        .order_by(models.Analysis.timestamp.desc())
        .all()
    )

    return analyses