# Vidhya Prarambh: AI-Powered Early Detection & Personalized Support System

## 1. Project Overview
**Vidhya Prarambh** is a comprehensive full-stack application designed to help teachers and parents track, analyze, and support the developmental progress of children aged 4-12. The platform bridges the gap between home and school by providing a unified system for logging behavioral observations, which are then analyzed using Machine Learning (ML) and Large Language Models (LLM) to detect potential risks early and provide personalized, actionable recommendations.

## 2. Technology Stack
*   **Frontend**: React.js with Vite, styled using Tailwind CSS. 
*   **Backend**: Python with FastAPI framework.
*   **Database**: SQLite with SQLAlchemy ORM.
*   **AI/ML Integration**: 
    *   **Machine Learning**: Scikit-Learn (SVM Model) for predicting statistical risk scores based on feature extraction.
    *   **LLM Service**: Groq API (Llama 3.1) for generating natural language insights, explanations, and distinct recommendations for both teachers and parents.

## 3. Core Entities & Roles
*   **Teachers**: Can add students, log daily classroom observations (attention, reading, writing, social behavior), view class dashboards, and trigger AI analysis for specific students.
*   **Parents**: Can log daily home routines (sleep, screen time, letter recognition, following instructions), view their child's dashboard, and access recommendations tailored for home.
*   **Students**: The core entity. Both teacher observations and parent reports are tied to the student profile to create a holistic view of the child's development.

## 4. Key Features
*   **User Authentication**: JWT-based secure login and registration with distinct role-based access control (RBAC) for `teacher` and `parent`.
*   **Student Management**: Teachers can add students to their classroom and link them to parent accounts via email.
*   **Observation & Routine Logging**: 
    *   *Teachers* log qualitative classroom observations.
    *   *Parents* log quantitative and qualitative home routine reports.
*   **Dual-Engine AI Analysis Pipeline**:
    1.  **Feature Extraction & ML Inference**: Aggregates the last 5 teacher observations and 5 parent routines to extract numerical features, passing them through an SVM model to calculate a statistical `risk_score` (Low, Medium, or High).
    2.  **LLM Contextualization**: Combines the textual logs with the ML `risk_score` into a carefully crafted prompt sent to an LLM. The LLM returns a structured JSON containing a human-readable `explanation`, `key_indicators`, `challenges`, and separate `teacher_recommendations` and `parent_recommendations`.
*   **Interactive Dashboards**: 
    *   *Teacher Dashboard*: Overview of all students, quick access to log observations, and alerts for pending analyses.
    *   *Parent Dashboard*: Focused view on their specific child, allowing ongoing logging of home routines and viewing the latest AI insights.

## 5. System Architecture
1.  **FastAPI Backend** acts as the core controller, handling business logic, database queries (SQLAlchemy), auth verification, and orchestrating the AI pipeline.
2.  **React Frontend** communicates with the FastAPI layer via RESTful API endpoints.
3.  **Database layer** strictly enforces relations (e.g., An `Observation` belongs to a `Student` and a `Teacher`).
4.  **AI Layer** operates synchronously upon user request, feeding combined database records into the local ML model and the external Groq API, then saving the synthesized report back to the database (`analyses` table).

## 6. Recent Enhancements
*   **Schema Refinements**: Added explicit `risk_level` and `challenges` fields to the `Analysis` database model to ensure the UI correctly displays the categorized risk textual label instead of just a raw score.
*   **Parent Routine Migration**: Formatted the `ParentRoutine` database table to capture detailed boolean/categorical behaviors (e.g., `follows_two_step_instructions`, `recognizes_letters`) instead of just generic metrics.

## 7. Future Roadmap / Potential Extensions
*   **Automated Scheduled Analysis**: Implementing background tasks (e.g., Celery or APScheduler) to run weekly reports automatically without manual trigger.
*   **Progress Tracking**: Visualizing historical risk scores over time via charts on the dashboards.
*   **Multi-Lingual Support**: Translating the LLM-generated reports into different native languages based on user preferences.
