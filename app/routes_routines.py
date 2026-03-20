# app/routes_routines.py

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app import models, schemas, database
from app.auth import get_current_user

# The prefix will be set in main.py, so we remove it here to avoid double prefixes
router = APIRouter(
    prefix="/routines",
    tags=["Routines"]
)


# ✅ Create a routine (For Teachers)
@router.post("/", response_model=schemas.RoutineOut)
def create_routine(
        routine_in: schemas.RoutineCreate,
        db: Session = Depends(database.get_db),
        current_user: dict = Depends(get_current_user)
):
    # Authorization: Only teachers can create routines
    if current_user["role"] != "teacher":
        raise HTTPException(status_code=403, detail="Not authorized to create routines")

    # Verification: Check if the student exists and belongs to this teacher
    student = db.query(models.Student).filter(
        models.Student.id == routine_in.student_id,
        models.Student.teacher_id == current_user["user_id"]
    ).first()

    if not student:
        raise HTTPException(status_code=404, detail="Student not found or not assigned to this teacher")

    # Create the new routine object
    db_routine = models.Routine(**routine_in.dict())

    db.add(db_routine)
    db.commit()
    db.refresh(db_routine)
    return db_routine


# ✅ Get all routines for a specific student (Securely)
@router.get("/student/{student_id}", response_model=List[schemas.RoutineOut])
def get_routines_for_student(
        student_id: int,
        db: Session = Depends(database.get_db),
        current_user: dict = Depends(get_current_user)
):
    # Verification: Check if the user has access to this student's data
    student = db.query(models.Student).filter(models.Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    # Authorization check for both the teacher and the assigned parent
    is_teacher_authorized = (current_user["role"] == "teacher" and student.teacher_id == current_user["user_id"])
    is_parent_authorized = (current_user["role"] == "parent" and student.parent_email == current_user["email"])
    is_admin_authorized = (current_user["role"] == "admin")

    if not (is_teacher_authorized or is_parent_authorized or is_admin_authorized):
        raise HTTPException(status_code=403, detail="Not authorized to view these routines")

    # Query for the routines for only that specific student
    routines = db.query(models.Routine).filter(models.Routine.student_id == student_id).all()
    return routines


# ✅ Delete a routine (Securely for Teachers)
@router.delete("/{routine_id}", status_code=204)
def delete_routine(
        routine_id: int,
        db: Session = Depends(database.get_db),
        current_user: dict = Depends(get_current_user)
):
    # Authorization: Only teachers can delete routines
    if current_user["role"] != "teacher":
        raise HTTPException(status_code=403, detail="Not authorized to delete routines")

    # Find the routine
    routine = db.query(models.Routine).filter(models.Routine.id == routine_id).first()
    if not routine:
        # Return 204 No Content even if not found, to prevent leaking information
        return

    # Verification: Check if this routine belongs to a student of this teacher
    student = db.query(models.Student).filter(
        models.Student.id == routine.student_id,
        models.Student.teacher_id == current_user["user_id"]
    ).first()

    if not student:
        raise HTTPException(status_code=403, detail="Not authorized to delete this routine")

    db.delete(routine)
    db.commit()
    return {"ok": True}  # Return a success indicator