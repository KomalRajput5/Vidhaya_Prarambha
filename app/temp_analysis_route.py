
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
    else:
        raise HTTPException(status_code=403, detail="Not authorized")

    analyses = (
        db.query(models.Analysis)
        .filter(models.Analysis.student_id == student_id)
        .order_by(models.Analysis.timestamp.desc())  # Assuming timestamp exists, need to check models
        .all()
    )

    return analyses
