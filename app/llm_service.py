# app/llm_service.py (DEFINITIVE FINAL VERSION)

import os
import json
import requests
from typing import Dict, Any, List


class LLMEarlyDetectionService:
    def __init__(self):
        self.api_key = os.getenv("GROQ_API_KEY")
        self.base_url = "https://api.groq.com/openai/v1/chat/completions"
        if not self.api_key:
            print("⚠️ WARNING: GROQ_API_KEY not found. AI analysis will be unavailable.")
        else:
            print("✅ LLM Service: GROQ_API_KEY loaded successfully.")

    def analyze_student_data(
            self,
            student_data: Dict,
            teacher_obs: List,
            parent_routines: List,
            condition_results: Dict[str, float],
            recommendation_results: Dict[str, float]
    ) -> Dict[str, Any]:

        print(f"🔍 LLM Service: Analyzing {len(teacher_obs)} teacher obs and {len(parent_routines)} parent reports.")

        teacher_summary = self._prepare_behavioral_summary(teacher_obs)
        parent_summary = self._prepare_parent_routine_summary(parent_routines)

        prompt = self._build_comprehensive_prompt(
            student_data,
            teacher_summary,
            parent_summary,
            condition_results,
            recommendation_results
        )

        try:
            if not self.api_key:
                raise ValueError("GROQ_API_KEY is missing.")

            print("🚀 LLM Service: Making real API call to Groq...")
            response = requests.post(
                self.base_url,
                headers={"Authorization": f"Bearer {self.api_key}", "Content-Type": "application/json"},
                json={
                    "messages": [{"role": "user", "content": prompt}],
                    "model": "llama-3.1-8b-instant",
                    "temperature": 0.7,  # Higher temperature for more creative, less repetitive results
                    "max_tokens": 3000,
                    "response_format": {"type": "json_object"}
                },
                timeout=60
            )

            if response.status_code == 200:
                result = response.json()
                content = result["choices"][0]["message"]["content"]
                print("✅ LLM Service: Received successful response from Groq.")
                return self._validate_response(json.loads(content))
            else:
                raise Exception(f"API Error {response.status_code}: {response.text}")

        except Exception as e:
            print(f"❌ LLM Service: API call failed: {str(e)}")
            return self._create_api_error_response(str(e))

    # --- Helper functions to build the prompt ---

    def _prepare_behavioral_summary(self, observations: List) -> str:
        if not observations: return "No teacher observations were provided for this period."
        lines = ["TEACHER'S CLASSROOM OBSERVATIONS:"]
        for i, obs in enumerate(observations, 1):
            lines.append(f"\n--- Log {i} (Date: {obs.date}) ---")
            if obs.attention_behavior: lines.append(f"- Attention: {obs.attention_behavior}")
            if obs.instruction_behavior: lines.append(f"- Instructions: {obs.instruction_behavior}")
            if obs.reading_behavior: lines.append(f"- Reading: {obs.reading_behavior}")
            if obs.writing_behavior: lines.append(f"- Writing: {obs.writing_behavior}")
            if obs.social_behavior: lines.append(f"- Social: {obs.social_behavior}")
            if obs.notes: lines.append(f"- Teacher's Notes: \"{obs.notes}\"")
        return "\n".join(lines)

    def _prepare_parent_routine_summary(self, routines: List) -> str:
        if not routines: return "No parent reports were provided for this period."
        lines = ["PARENT'S HOME ROUTINE REPORTS:"]
        for i, r in enumerate(routines, 1):
            lines.append(f"\n--- Report {i} (Date: {r.date}) ---")
            if r.recognizes_letters: lines.append(f"- Recognizes Letters: {r.recognizes_letters}")
            if r.identifies_beginning_sounds: lines.append(f"- Identifies Beginning Sounds: {r.identifies_beginning_sounds}")
            if r.struggles_to_speak_clearly: lines.append(f"- Struggles to Speak Clearly: {r.struggles_to_speak_clearly}")
            if r.recognizes_numbers: lines.append(f"- Recognizes Numbers: {r.recognizes_numbers}")
            if r.counts_objects_accurately: lines.append(f"- Counts Objects Accurately: {r.counts_objects_accurately}")
            if r.follows_two_step_instructions: lines.append(f"- Follows Two-Step Instructions: {r.follows_two_step_instructions}")
            if r.forgets_instructions_quickly: lines.append(f"- Forgets Instructions Quickly: {r.forgets_instructions_quickly}")
            if r.stays_focused_15_minutes: lines.append(f"- Stays Focused 10-15 Min: {r.stays_focused_15_minutes}")
            if r.has_consistent_sleep_schedule: lines.append(f"- Consistent Sleep Schedule: {r.has_consistent_sleep_schedule}")
            if r.seems_tired_or_low_energy: lines.append(f"- Seems Tired/Low-Energy: {r.seems_tired_or_low_energy}")
            if r.parent_notes: lines.append(f"- Parent's Notes: \"{r.parent_notes}\"")
        return "\n".join(lines)

    # --- THE FINAL, CORRECTED, AND MOST ADVANCED PROMPT ---
    def _build_comprehensive_prompt(
            self,
            student_data,
            teacher_summary,
            parent_summary,
            condition_results,
            recommendation_results
    ):

        return f"""
        PREDICTED CONDITIONS PROBABILITIES (FROM MACHINE LEARNING):
Below are the estimated probabilities for specific learning difficulties based on user observations:
{', '.join([f"{cond}: {prob:.2f}" for cond, prob in condition_results.items()])}

        RECOMMENDED EDUCATIONAL SUPPORT STRATEGIES (FROM MACHINE LEARNING):
Below are the automated recommendation scores for specific educational strategies:
{', '.join([f"{rec}: {score:.2f}" for rec, score in recommendation_results.items()])}

        You are an expert educational psychologist who specializes in providing simple, practical advice. Your audience is a busy teacher and a concerned parent, not other academics.

        TASK: Analyze the following reports about a student for the PAST WEEK. Your entire focus is on providing a CLEAR, JARGON-FREE, and ACTIONABLE WEEKLY PROGRESS REPORT.

        STUDENT: {student_data.get('name', 'Unknown')}, Age {student_data.get('age', 'Unknown')}

        DATA FOR ANALYSIS (THIS WEEK'S OBSERVATIONS):
        {teacher_summary}
        {parent_summary}

        ANALYSIS REQUIREMENTS FOR THIS WEEKLY REPORT:
        1.  **risk_level & risk_score**: Assess the overall risk (low, medium, high).
        2.  **explanation**: Write a short, simple summary explaining the main pattern you see *this week*. Connect the school and home behavior if possible.
        3.  **key_indicators**: List the most important behaviors (from the reports) that support your conclusion for this week.
        4.  **challenges**: In simple sentences, describe the potential challenge observed this week.

        5.  **teacher_recommendations (CRITICAL):**
            -   **MUST be simple, concrete actions for the UPCOMING week.**
            -   **NO JARGON.** Instead of "Use multi-sensory phonics," say "Practice spelling words using magnetic letters or by writing them in a sand tray."

        6.  **parent_recommendations (CRITICAL):**
            -   **MUST be simple and supportive actions for the UPCOMING week.**
            -   **NO JARGON.** Instead of "Address executive function," say "Create a simple picture checklist for their morning routine."

        7.  **next_steps**: Suggest clear, collaborative next actions for the upcoming week.

        JSON RESPONSE STRUCTURE:
        {{
            "risk_level": "...",
            "risk_score": 0.XX,
            "explanation": "Your simple summary.",
            "key_indicators": ["..."],
            "challenges": "Your simple description of the potential challenge.",
            "teacher_recommendations": ["A very simple classroom activity.", "..."],
            "parent_recommendations": ["An easy suggestion for home.", "..."],
            "next_steps": ["..."]
        }}
        """

    def _validate_response(self, response: Dict) -> Dict[str, Any]:
        required_fields = ["risk_level", "explanation", "key_indicators", "challenges", "teacher_recommendations",
                           "parent_recommendations", "next_steps"]
        for field in required_fields:
            if field not in response:
                response[field] = f"Field '{field}' was missing from AI response."
        return response

    def _create_api_error_response(self, error_msg: str) -> Dict[str, Any]:
        return {
            "risk_level": 'error',
            "explanation": f"API Error: {error_msg}",
            "challenges": "Could not complete analysis due to a technical error.",
            "teacher_recommendations": [],
            "parent_recommendations": [],
            "next_steps": []
        }