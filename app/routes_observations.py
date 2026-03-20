# app/routes_observations.py

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import date


from app import models, schemas, database
from app.auth import get_current_user

router = APIRouter(
    prefix="/observations",
    tags=["Observations"]
)

get_db = database.get_db


# ======================================================
# CREATE OBSERVATION (Teacher / Admin)
# ======================================================
@router.post("/", response_model=schemas.ObservationOut)
def create_observation(
    observation: schemas.ObservationCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if current_user["role"] not in ["teacher", "admin"]:
        raise HTTPException(status_code=403, detail="Not authorized")

    student = db.query(models.Student).filter(models.Student.id == observation.student_id).first()

    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    if current_user["role"] == "teacher" and student.teacher_id != current_user["user_id"]:
        raise HTTPException(status_code=403, detail="Not authorized")

    db_observation = models.Observation(
        student_id=observation.student_id,
        teacher_id=current_user["user_id"],
        activity_conducted=observation.activity_conducted,
        attention_behavior=observation.attention_behavior,
        instruction_behavior=observation.instruction_behavior,
        reading_behavior=observation.reading_behavior,
        writing_behavior=observation.writing_behavior,
        social_behavior=observation.social_behavior,
        notes=observation.notes,
        date=date.today()
    )

    db.add(db_observation)
    db.commit()
    db.refresh(db_observation)
    return db_observation


# ======================================================
# GET OBSERVATIONS FOR A STUDENT (Teacher / Parent)
# ======================================================
@router.get("/student/{student_id}", response_model=List[schemas.ObservationOut])
def get_student_observations(
        student_id: int,
        db: Session = Depends(database.get_db),
        current_user: dict = Depends(get_current_user)

):
    # 1️⃣ Check student exists
    student = db.query(models.Student).filter(models.Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    # 2️⃣ Authorization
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

    # 3️⃣ Fetch observations
    observations = (
        db.query(models.Observation)
        .filter(models.Observation.student_id == student_id)
        .order_by(models.Observation.date.desc())
        .all()
    )

    # ✅ CRITICAL FIX: return empty list if none exist
    return observations or []



# ======================================================
# GET SINGLE OBSERVATION
# ======================================================
@router.get("/{observation_id}", response_model=schemas.ObservationOut)
def get_observation(
    observation_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    obs = db.query(models.Observation).filter(models.Observation.id == observation_id).first()
    if not obs:
        raise HTTPException(status_code=404, detail="Observation not found")

    student = db.query(models.Student).filter(models.Student.id == obs.student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    if current_user["role"] == "teacher":
        if student.teacher_id != current_user["user_id"]:
            raise HTTPException(status_code=403, detail="Not authorized")
    elif current_user["role"] == "parent":
        if student.parent_email != current_user["email"] and student.parent_email != current_user.get("username"):
            raise HTTPException(status_code=403, detail="Not authorized")
    elif current_user["role"] == "admin":
        pass
    else:
        raise HTTPException(status_code=403, detail="Not authorized")

    return obs


# ======================================================
# UPDATE OBSERVATION
# ======================================================
@router.put("/{observation_id}", response_model=schemas.ObservationOut)
def update_observation(
    observation_id: int,
    updated_obs: schemas.ObservationCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if current_user["role"] not in ["teacher", "admin"]:
        raise HTTPException(status_code=403, detail="Not authorized")

    obs = db.query(models.Observation).filter(models.Observation.id == observation_id).first()
    if not obs:
        raise HTTPException(status_code=404, detail="Observation not found")

    if current_user["role"] == "teacher" and obs.teacher_id != current_user["user_id"]:
        raise HTTPException(status_code=403, detail="Not authorized")

    for key, value in updated_obs.dict(exclude_unset=True).items():
        setattr(obs, key, value)

    db.commit()
    db.refresh(obs)
    return obs


# ======================================================
# DELETE OBSERVATION
# ======================================================
@router.delete("/{observation_id}")
def delete_observation(
    observation_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if current_user["role"] not in ["teacher", "admin"]:
        raise HTTPException(status_code=403, detail="Not authorized")

    obs = db.query(models.Observation).filter(models.Observation.id == observation_id).first()
    if not obs:
        return {"message": "Observation not found or already deleted"}

    if current_user["role"] == "teacher" and obs.teacher_id != current_user["user_id"]:
        raise HTTPException(status_code=403, detail="Not authorized")

    db.delete(obs)
    db.commit()
    return {"message": "Observation deleted successfully"}
