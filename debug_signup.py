
import requests

url = "http://127.0.0.1:8001/auth/register"
payload = {
    "name": "Test Teacher",
    "email": "teacher_debug@civic.com",
    "password": "password123",
    "role": "teacher"  # Case sensitive?
}

try:
    print(f"Sending POST to {url}")
    response = requests.post(url, json=payload)
    print(f"Status Code: {response.status_code}")
    try:
        print(f"Response Body: {response.json()}")
    except:
        print(f"Response Text: {response.text}")
except Exception as e:
    print(f"Connection Failed: {e}")
