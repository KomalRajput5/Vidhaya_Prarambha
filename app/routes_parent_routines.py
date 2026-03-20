# app/routes_parent_routines.py

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from . import models, schemas, database, auth
from datetime import date

router = APIRouter(
    prefix="/parent-routines",
    tags=["Parent Routines"]
)


@router.post("/", response_model=schemas.ParentRoutineOut)
def create_parent_routine(
        routine: schemas.ParentRoutineCreate,
        db: Session = Depends(database.get_db),
        current_user: dict = Depends(auth.get_current_user)
):
    # Authorization: Only parents can create these routines
    if current_user.get("role") != "parent":
        raise HTTPException(status_code=403, detail="Not authorized")

    # Verification: Check if the student is linked to this parent
    student = db.query(models.Student).filter(
        models.Student.id == routine.student_id,
        models.Student.parent_email == current_user.get("email")
    ).first()

    if not student:
        raise HTTPException(status_code=404, detail="Child not found or not linked to this parent")

    db_routine = models.ParentRoutine(
        **routine.dict(),
        parent_id=current_user.get("user_id"),
        date=date.today()
    )

    db.add(db_routine)
    db.commit()
    db.refresh(db_routine)
    return db_routine


@router.get("/student/{student_id}", response_model=List[schemas.ParentRoutineOut])
def get_routines_for_student(
        student_id: int,
        db: Session = Depends(database.get_db),
        current_user: dict = Depends(auth.get_current_user)
):
    # This endpoint can be accessed by both the teacher and the linked parent
    student = db.query(models.Student).filter(models.Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    is_teacher = (current_user.get("role") == "teacher" and student.teacher_id == current_user.get("user_id"))
    is_parent = (current_user.get("role") == "parent" and student.parent_email == current_user.get("email"))
    is_admin = (current_user.get("role") == "admin")

    if not (is_teacher or is_parent or is_admin):
        raise HTTPException(status_code=403, detail="Not authorized to view this data")

    routines = db.query(models.ParentRoutine).filter(models.ParentRoutine.student_id == student_id).order_by(
        models.ParentRoutine.date.desc()).all()
    return routines