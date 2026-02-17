import requests
import json
import sys

url = "http://localhost:8000/api/pokemon/analyze"
payload = {
    "pokemon_name": "pikachu",
    "level": 50
}
headers = {
    "Content-Type": "application/json"
}

try:
    print(f"Testing URL: {url}")
    response = requests.post(url, json=payload, headers=headers)
    print(f"Status Code: {response.status_code}")
    print("Response Body:")
    print(response.text[:200]) # First 200 chars
    
    if response.status_code == 200:
        with open("analyze_success.txt", "w") as f:
            f.write("SUCCESS")
    else:
        with open("analyze_failure.txt", "w") as f:
            f.write(f"FAILURE: {response.status_code} - {response.text}")
            
except Exception as e:
    print(f"Exception: {e}")
    with open("analyze_error.txt", "w") as f:
        f.write(str(e))
