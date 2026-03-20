import os
import json
from groq import Groq

client = Groq()

adhd_folder = "C:/Users/komal/ADHD"
all_symptoms = []

for file in os.listdir(adhd_folder):
    if file.endswith(".txt") and file.startswith("adhd"):
        print(f"Processing {file}...")

        with open(os.path.join(adhd_folder, file), "r", encoding="utf-8") as f:
            transcript = f.read()

        prompt = f"""
You are an expert educational psychologist.

Analyze the following transcript related to ADHD.

Extract distinct behavioral and academic symptom descriptions.

Group them under:
- Hyperactivity
- Inattention
- Impulsivity

Return ONLY valid JSON in this format:

{{
  "condition": "ADHD",
  "symptoms": [
    {{
      "category": "",
      "description": ""
    }}
  ]
}}

Do not include explanations.
Do not include markdown.
Only JSON.

Transcript:
{transcript}
"""

        try:
            response = client.chat.completions.create(
                model="llama-3.1-8b-instant",
                messages=[
                    {"role": "system", "content": "You extract structured psychological symptoms."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.2
            )

            output_text = response.choices[0].message.content.strip()

            # Remove markdown wrapping if present
            if "```" in output_text:
                output_text = output_text.split("```")[1]

            # Extract only JSON part safely
            start = output_text.find("{")
            end = output_text.rfind("}") + 1
            json_text = output_text[start:end]

            data = json.loads(json_text)

            all_symptoms.extend(data.get("symptoms", []))

            print(f"Finished {file}")

        except Exception as e:
            print(f"Error processing {file}: {e}")
            continue

# Remove duplicate symptom descriptions
unique_symptoms = []
seen_descriptions = set()

for item in all_symptoms:
    desc = item.get("description", "").strip()
    if desc and desc not in seen_descriptions:
        seen_descriptions.add(desc)
        unique_symptoms.append(item)

final_data = {
    "condition": "ADHD",
    "symptoms": unique_symptoms
}

with open("adhd_full_structured.json", "w", encoding="utf-8") as f:
    json.dump(final_data, f, indent=4)

print("ADHD extraction complete.")
print(f"Total unique symptoms extracted: {len(unique_symptoms)}")