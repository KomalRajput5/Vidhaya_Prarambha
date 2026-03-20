import os
import json
from groq import Groq

client = Groq()

autism_folder = "C:/Users/komal/asd"
all_symptoms = []

for file in os.listdir(autism_folder):
    if file.endswith(".txt"):
        print(f"Processing {file}...")

        with open(os.path.join(autism_folder, file), "r", encoding="utf-8") as f:
            transcript = f.read()

        prompt = f"""
You are an expert educational psychologist specializing in developmental disorders.

Analyze the following transcript related to Autism Spectrum Disorder (ASD).

Extract distinct behavioral and developmental symptom descriptions.

Group them under these categories:

- Social Communication Difficulty
- Limited Eye Contact
- Difficulty Understanding Emotions
- Difficulty with Social Interaction
- Delayed Speech Development
- Difficulty Understanding Nonverbal Cues
- Repetitive Behaviors
- Preference for Routine
- Sensitivity to Sensory Stimuli
- Difficulty with Changes in Routine
- Restricted Interests
- Difficulty with Imaginative Play

Return ONLY valid JSON in this format:

{{
  "condition": "Autism Spectrum Disorder",
  "symptoms": [
    {{
      "category": "",
      "description": ""
    }}
  ]
}}

Rules:
- Use only the categories listed above.
- Choose the closest category if unsure.
- Do not create new categories.
- Output only JSON.
- No explanations or markdown.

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

            if "```" in output_text:
                output_text = output_text.split("```")[1]

            start = output_text.find("{")
            end = output_text.rfind("}") + 1
            json_text = output_text[start:end]

            data = json.loads(json_text)

            all_symptoms.extend(data.get("symptoms", []))

            print(f"Finished {file}")

        except Exception as e:
            print(f"Error processing {file}: {e}")
            continue


# Remove duplicates
unique_symptoms = []
seen = set()

for item in all_symptoms:
    desc = item.get("description", "").strip()
    if desc and desc not in seen:
        seen.add(desc)
        unique_symptoms.append(item)

final_data = {
    "condition": "Autism Spectrum Disorder",
    "symptoms": unique_symptoms
}

with open("autism_structured.json", "w", encoding="utf-8") as f:
    json.dump(final_data, f, indent=4)

print("Autism extraction complete.")
print(f"Total unique symptoms extracted: {len(unique_symptoms)}")