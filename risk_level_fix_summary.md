# Summary: Missing Risk Level Bug Fix

## Issue Description
In the "AI Analysis Report" modal on the frontend, the risk level was only showing as "Score: X" instead of "Low", "Medium", or "High Risk". The phrase like "Risk Level: (Score: 0.00)" was completely missing the textual risk level indicator (e.g. low, medium, high).

## Root Cause Analysis
1.  **Frontend Inspection (`AnalysisResultModal.jsx`)**: The frontend maps `result.risk_level` to display the "low", "medium", or "high" string, and uses `result.risk_score` for the numeric score.
2.  **Schema Inspection (`schemas.py`)**: The `Analysis` payload expects a `risk_level` field, but it was not present on the SQLAlchemy `models.Analysis` object or it was returning `null`.
3.  **LLM Service (`llm_service.py`)**: The GROQ AI service *does* generate and return a `risk_level` correctly in its JSON response.
4.  **Backend Route (`routes_analysis.py`)**: When the analysis was generated and saved to the database via `models.Analysis(...)`, the `risk_level` map received from the LLM was **not being passed** into the database insert.
5.  **Database Model (`models.py`) & Database Schema**: The `Analysis` model and the `analyses` table in the SQLite database (`vidhya_prarambh.db`) were **missing the `risk_level` (and `challenges`) columns** entirely.

Because the `risk_level` was not stored in the database, any old API calls or fetched histories of the analyses would return missing/null `risk_level` strings, causing the frontend UI to display `Risk Level: (Score: 0.00)`.

## Resolution Steps Taken
1.  **Updated `models.py`**:
    *   Added the `risk_level = Column(String, nullable=True)` to the `Analysis` SQLAlchemy model.
    *   Added the `challenges = Column(Text, nullable=True)` to the `Analysis` SQLAlchemy model to keep it aligned with the LLM API responses.
2.  **Updated `routes_analysis.py`**:
    *   Modified the `auto_analyze` function to extract `analysis_result.get("risk_level")` and `analysis_result.get("challenges")` and explicitly pass them when creating the `db_analysis` record before saving to the database.
3.  **Database Migration (`migrate_analysis_db.py`)**:
    *   Created and executed a Python script using SQLite3 to safely run `ALTER TABLE analyses ADD COLUMN ...` statements.
    *   This successfully added `risk_level` and `challenges` text columns to the local `vidhya_prarambh.db` without wiping existing records.

## Next Steps
*   **Generate New Report**: The frontend will now correctly show "low", "medium", or "high" words properly colored when you generate a *new* AI Analysis Report for a child.
*   *Note: Since previous analyses in the database did not have a `risk_level` saved, they will still show no text for the level. Only new generations going forward will display the Level string correctly.*
