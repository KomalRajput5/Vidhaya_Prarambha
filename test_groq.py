import os
import requests
from dotenv import load_dotenv

load_dotenv()

api_key = os.getenv("GROQ_API_KEY")
print(f"API Key: {api_key[:10]}..." if api_key else "❌ No API key found")

if api_key:
    try:
        response = requests.post(
            "https://api.groq.com/openai/v1/chat/completions",
            headers={"Authorization": f"Bearer {api_key}"},
            json={
                "messages": [
                    {"role": "user", "content": "Say 'Hello World' in JSON format: {'message': 'hello world'}"}],
                "model": "llama-3.1-8b-instant",
                "temperature": 0.3,
                "max_tokens": 100
            },
            timeout=10
        )

        if response.status_code == 200:
            print("✅ Groq API is working!")
            result = response.json()
            print(f"Response: {result['choices'][0]['message']['content']}")
        else:
            print(f"❌ API Error: {response.status_code} - {response.text}")

    except Exception as e:
        print(f"❌ Connection failed: {e}")