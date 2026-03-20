# app/schemas.py

from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import date, datetime

# ---------- User Schemas ----------
class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: str

class UserOut(BaseModel):
    id: int
    name: str
    email: EmailStr
    role: str

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    user_id: int
class LoginForm(BaseModel):
    email: EmailStr
    password: str

# ---------- Student Schemas ----------
class StudentCreate(BaseModel):
    name: str
    dob: Optional[date] = None
    age: Optional[int] = None
    age_group: Optional[str] = None
    class_name: Optional[str] = None
    gender: Optional[str] = None
    parent_email: Optional[EmailStr] = None
    roll_number: Optional[str] = None
    parent_mobile: Optional[str] = None
    notes: Optional[str] = None

class Student(BaseModel):
    id: int
    name: str
    dob: Optional[date] = None
    age: Optional[int] = None
    age_group: Optional[str] = None
    class_name: Optional[str] = None
    gender: Optional[str] = None
    parent_email: Optional[EmailStr] = None
    roll_number: Optional[str] = None
    parent_mobile: Optional[str] = None
    notes: Optional[str] = None

    class Config:
        from_attributes = True

# ---------- Routine Schemas ----------
class RoutineCreate(BaseModel):
    student_id: int
    title: str
    description: Optional[str] = None
    day: str
    time: str

class RoutineOut(RoutineCreate):
    id: int

    class Config:
        from_attributes = True

# ---------- Parent Routine Schemas ----------
class ParentRoutineCreate(BaseModel):
    student_id: int
    date: Optional[date] = None
    arrival_time: Optional[str] = None
    homework_minutes: Optional[int] = None
    screen_minutes: Optional[int] = None
    sleep_hours: Optional[float] = None
    snacks: Optional[str] = None
    notes: Optional[str] = None

# ---------- Analysis Schemas ----------
class AnalysisCreate(BaseModel):
    student_id: int
    model_version: Optional[str] = None
    risk_score: Optional[float] = None
    flags: Optional[str] = None
    explanations: Optional[str] = None
    recommendations: Optional[str] = None
    next_steps: Optional[str] = None

class Analysis(AnalysisCreate):
    id: int
    timestamp: datetime

    class Config:
        from_attributes = True

# --- Observation Schemas (UPDATED) ---
class ObservationBase(BaseModel):
    activity_conducted: Optional[str] = None
    attention_behavior: Optional[str] = None
    instruction_behavior: Optional[str] = None
    reading_behavior: Optional[str] = None
    writing_behavior: Optional[str] = None
    social_behavior: Optional[str] = None
    notes: Optional[str] = None

class ObservationCreate(ObservationBase):
    student_id: int

class ObservationOut(ObservationBase):
    id: int
    student_id: int
    teacher_id: int
    date: date

    class Config:
        from_attributes = True

# In app/schemas.py

# --- ADD THESE NEW SCHEMAS ---
class ParentRoutineBase(BaseModel):
    recognizes_letters: Optional[str] = None
    identifies_beginning_sounds: Optional[str] = None
    struggles_to_speak_clearly: Optional[str] = None
    recognizes_numbers: Optional[str] = None
    counts_objects_accurately: Optional[str] = None
    follows_two_step_instructions: Optional[str] = None
    forgets_instructions_quickly: Optional[str] = None
    stays_focused_15_minutes: Optional[str] = None
    has_consistent_sleep_schedule: Optional[str] = None
    seems_tired_or_low_energy: Optional[str] = None
    parent_notes: Optional[str] = None

class ParentRoutineCreate(ParentRoutineBase):
    student_id: int

class ParentRoutineOut(ParentRoutineBase):
    id: int
    student_id: int
    parent_id: int
    date: date

    class Config:
        from_attributes = True

# --- UPDATE THE ANALYSIS SCHEMAS ---
class AnalysisBase(BaseModel):
    risk_level: Optional[str] = None
    risk_score: Optional[float] = None
    challenges: Optional[str] = None
    # Combined fields matching DB
    flags: Optional[str] = None # JSON string
    explanations: Optional[str] = None 
    recommendations: Optional[str] = None # JSON string
    next_steps: Optional[str] = None # JSON string
    
    # Keep these for backward compat if needed, but they won't be populated by ORM
    teacher_recommendations: Optional[str] = None 
    parent_recommendations: Optional[str] = None 
    key_indicators: Optional[str] = None
    confidence_score: Optional[float] = None
    explanation: Optional[str] = None

class AnalysisCreate(AnalysisBase):
    student_id: int

class AnalysisOut(AnalysisBase):
    id: int
    student_id: int
    timestamp: Optional[datetime] = None # Matched DB model name

    class Config:
        from_attributes = True