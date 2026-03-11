
import urllib.request
import json
import sys

url = "http://localhost:8000/api/fl/status"

try:
    # We need a token. Let's register a temp user to get one, or just try without if not protected?
    # The endpoint depends on current_user, so it is protected.
    # I'll use the register endpoint first to get a token.
    
    # 1. Register/Login
    auth_url = "http://localhost:8000/auth/register"
    reg_data = {
        "full_name": "API Verifier",
        "hospital_name": "Test Hosp",
        "license_number": "VERIFY-FL",
        "email": "fl_verify@test.com",
        "password": "password123"
    }
    
    try:
        req = urllib.request.Request(
            auth_url, 
            data=json.dumps(reg_data).encode('utf-8'),
            headers={'Content-Type': 'application/json'}
        )
        with urllib.request.urlopen(req) as response:
            token_data = json.loads(response.read().decode('utf-8'))
            token = token_data["access_token"]
            print("Got Token.")
    except urllib.error.HTTPError as e:
        if e.code == 400: # Already registered, login
             login_url = "http://localhost:8000/auth/login"
             login_data = {"email": "fl_verify@test.com", "password": "password123"}
             req = urllib.request.Request(
                login_url, 
                data=json.dumps(login_data).encode('utf-8'),
                headers={'Content-Type': 'application/json'}
            )
             with urllib.request.urlopen(req) as response:
                token_data = json.loads(response.read().decode('utf-8'))
                token = token_data["access_token"]
                print("Got Token (via Login).")
        else:
            raise e

    # 2. Fetch FL Status
    req = urllib.request.Request(
        url, 
        headers={'Authorization': f'Bearer {token}'}
    )
    with urllib.request.urlopen(req) as response:
        data = json.loads(response.read().decode('utf-8'))
        print("\nFL Status Response:")
        print(json.dumps(data, indent=2))
        
        # Verify Keys
        expected_keys = ["current_round", "active_nodes", "total_nodes", "global_version", "privacy_budget_epsilon", "status", "accuracy_history"]
        missing = [k for k in expected_keys if k not in data]
        
        if not missing:
            print("\nSUCCESS: All expected keys present.")
        else:
            print(f"\nFAILURE: Missing keys: {missing}")

except Exception as e:
    print("\nCRITICAL ERROR:")
    print(e)
