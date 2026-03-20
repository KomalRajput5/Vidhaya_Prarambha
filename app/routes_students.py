from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app import schemas, models, database
from app.auth import get_current_user

router = APIRouter(
    prefix="/students",
    tags=["Students"]
)

get_db = database.get_db


# =========================
# CREATE STUDENT (Teacher)
# =========================
@router.post("", response_model=schemas.Student)
def create_student(
    student_in: schemas.StudentCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if current_user["role"] != "teacher":
        raise HTTPException(status_code=403, detail="Only teachers can create students")

    new_student = models.Student(
        name=student_in.name,
        dob=student_in.dob,
        age=student_in.age,
        age_group=student_in.age_group,
        class_name=student_in.class_name,
        gender=student_in.gender,
        parent_email=student_in.parent_email,
        roll_number=student_in.roll_number,
        parent_mobile=student_in.parent_mobile,
        notes=student_in.notes,
        teacher_id=current_user["user_id"]
    )

    db.add(new_student)
    db.commit()
    db.refresh(new_student)
    return new_student


# =========================
# LIST STUDENTS
# =========================
@router.get("", response_model=List[schemas.Student])
def list_students(
    age_group: str | None = None,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    query = db.query(models.Student)

    if current_user["role"] == "teacher":
        query = query.filter(models.Student.teacher_id == current_user["user_id"])
    elif current_user["role"] == "parent":
        query = query.filter(models.Student.parent_email == current_user["email"])
    elif current_user["role"] == "admin":
        pass  # Admin can see all students
    else:
        raise HTTPException(status_code=403, detail="Not authorized")

    if age_group:
        query = query.filter(models.Student.age_group == age_group)

    return query.all()


# =========================
# GET SINGLE STUDENT
# =========================
@router.get("/{student_id}", response_model=schemas.Student)
def get_student(
    student_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    student = db.query(models.Student).filter(models.Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    if current_user["role"] == "teacher" and student.teacher_id != current_user["user_id"]:
        raise HTTPException(status_code=403, detail="Not authorized to access this student")
    elif current_user["role"] == "parent" and student.parent_email != current_user["email"]:
        raise HTTPException(status_code=403, detail="Not authorized to access this student")
    elif current_user["role"] not in ["teacher", "parent", "admin"]:
        raise HTTPException(status_code=403, detail="Not authorized to access this student")

    return student


# =========================
# UPDATE STUDENT (Teacher)
# =========================
@router.put("/{student_id}", response_model=schemas.Student)
def update_student(
    student_id: int,
    student_in: schemas.StudentCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if current_user["role"] != "teacher":
        raise HTTPException(status_code=403, detail="Only teachers can update students")

    student = (
        db.query(models.Student)
        .filter(
            models.Student.id == student_id,
            models.Student.teacher_id == current_user["user_id"]
        )
        .first()
    )

    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    student.name = student_in.name
    student.dob = student_in.dob
    student.age = student_in.age
    student.age_group = student_in.age_group
    student.class_name = student_in.class_name
    student.gender = student_in.gender
    student.parent_email = student_in.parent_email
    student.roll_number = student_in.roll_number
    student.parent_mobile = student_in.parent_mobile
    student.notes = student_in.notes

    db.commit()
    db.refresh(student)
    return student


# =========================
# DELETE STUDENT (Teacher)
# =========================
@router.delete("/{student_id}")
def delete_student(
    student_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if current_user["role"] != "teacher":
        raise HTTPException(status_code=403, detail="Only teachers can delete students")

    student = (
        db.query(models.Student)
        .filter(
            models.Student.id == student_id,
            models.Student.teacher_id == current_user["user_id"]
        )
        .first()
    )

    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    db.delete(student)
    db.commit()
    return {"detail": "Student deleted successfully"}


# =========================
# FILTER BY AGE GROUP
# =========================
@router.get("/age-group/{age_group}", response_model=List[schemas.Student])
def get_students_by_age_group(
    age_group: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    if age_group not in ["4-7", "8-12"]:
        raise HTTPException(status_code=400, detail="Age group must be '4-7' or '8-12'")

    query = db.query(models.Student).filter(models.Student.age_group == age_group)

    if current_user["role"] == "teacher":
        query = query.filter(models.Student.teacher_id == current_user["user_id"])
    elif current_user["role"] == "parent":
        query = query.filter(models.Student.parent_email == current_user["email"])
    elif current_user["role"] == "admin":
        pass  # Admin can see all
    else:
        raise HTTPException(status_code=403, detail="Not authorized")

    return query.all()
