# app/models.py

from sqlalchemy import Column, Integer, String, Date, Float, Text, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from .database import Base
import datetime


# --- User Model ---
class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    role = Column(String, nullable=False)
    language_pref = Column(String, default="en")
    students = relationship("Student", back_populates="teacher")


# --- Student Model ---
class Student(Base):
    __tablename__ = "students"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    dob = Column(Date, nullable=True)
    age = Column(Integer, nullable=True)
    age_group = Column(String, nullable=True)
    class_name = Column(String, nullable=True)
    gender = Column(String, nullable=True)
    teacher_id = Column(Integer, ForeignKey("users.id"))
    parent_email = Column(String, nullable=True)
    roll_number = Column(String, nullable=True)  # Added
    parent_mobile = Column(String, nullable=True)  # Added
    notes = Column(Text, nullable=True)
    teacher = relationship("User", back_populates="students")
    observations = relationship("Observation", back_populates="student")
    routines = relationship("Routine", back_populates="student")
    parent_routines = relationship("ParentRoutine", back_populates="student")
    analyses = relationship("Analysis", back_populates="student")


# --- Routine Models ---
class Routine(Base):
    __tablename__ = "routines"
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False)
    title = Column(String, nullable=False)
    description = Column(String, nullable=True)
    day = Column(String, nullable=False)
    time = Column(String, nullable=False)
    student = relationship("Student", back_populates="routines")


class ParentRoutine(Base):
    __tablename__ = "parent_routines"
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False)
    parent_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    date = Column(Date, default=datetime.date.today)
    recognizes_letters = Column(String, nullable=True)
    identifies_beginning_sounds = Column(String, nullable=True)
    struggles_to_speak_clearly = Column(String, nullable=True)
    recognizes_numbers = Column(String, nullable=True)
    counts_objects_accurately = Column(String, nullable=True)
    follows_two_step_instructions = Column(String, nullable=True)
    forgets_instructions_quickly = Column(String, nullable=True)
    stays_focused_15_minutes = Column(String, nullable=True)
    has_consistent_sleep_schedule = Column(String, nullable=True)
    seems_tired_or_low_energy = Column(String, nullable=True)
    parent_notes = Column(Text, nullable=True)
    student = relationship("Student", back_populates="parent_routines")


# --- Analysis Model ---
class Analysis(Base):
    __tablename__ = "analyses"
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False)
    model_version = Column(String, nullable=True)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    risk_level = Column(String, nullable=True)
    risk_score = Column(Float, nullable=True)
    challenges = Column(Text, nullable=True)
    flags = Column(Text, nullable=True)
    explanations = Column(Text, nullable=True)
    recommendations = Column(Text, nullable=True)
    next_steps = Column(Text, nullable=True)
    student = relationship("Student", back_populates="analyses")


# --- Observation Model (UPDATED) ---
class Observation(Base):
    __tablename__ = "observations"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False)
    teacher_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    date = Column(Date, default=datetime.date.today)

    # --- NEW BEHAVIOR-BASED COLUMNS ---
    activity_conducted = Column(String, nullable=True)
    attention_behavior = Column(Text, nullable=True)
    instruction_behavior = Column(Text, nullable=True)
    reading_behavior = Column(Text, nullable=True)
    writing_behavior = Column(Text, nullable=True)
    social_behavior = Column(Text, nullable=True)

    notes = Column(Text, nullable=True)

    student = relationship("Student", back_populates="observations")