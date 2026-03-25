#!/usr/bin/env python3
"""
XTOM Mouse Aimbot Backend API Testing
Tests all backend endpoints including KeyAuth integration
"""

import requests
import sys
import json
from datetime import datetime
from typing import Dict, Any

class XTOMAPITester:
    def __init__(self, base_url="https://mouse-auth-deploy.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.session_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name: str, success: bool, details: str = "", response_data: Any = None):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details,
            "response_data": response_data
        })

    def run_test(self, name: str, method: str, endpoint: str, expected_status: int, 
                 data: Dict = None, headers: Dict = None) -> tuple:
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        if headers is None:
            headers = {'Content-Type': 'application/json'}

        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=10)
            
            print(f"   Status: {response.status_code}")
            
            success = response.status_code == expected_status
            response_data = {}
            
            try:
                response_data = response.json()
                print(f"   Response: {json.dumps(response_data, indent=2)}")
            except:
                response_data = {"raw_response": response.text}
                print(f"   Response: {response.text}")

            if success:
                self.log_test(name, True, response_data=response_data)
            else:
                self.log_test(name, False, 
                            f"Expected {expected_status}, got {response.status_code}", 
                            response_data)

            return success, response_data

        except Exception as e:
            error_msg = str(e)
            print(f"   Error: {error_msg}")
            self.log_test(name, False, error_msg)
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test(
            "Root API Endpoint",
            "GET",
            "",
            200
        )

    def test_keyauth_login_invalid(self):
        """Test KeyAuth login with invalid username/password"""
        success, response = self.run_test(
            "KeyAuth Login - Invalid Credentials",
            "POST",
            "auth/login",
            200,  # KeyAuth returns 200 even for invalid credentials, but success=false
            data={"username": "invalid_user", "password": "invalid_pass"}
        )
        
        # Additional validation for KeyAuth response structure
        if success and response:
            if not response.get("success", True):  # Should be false for invalid credentials
                print("   ✅ Correctly rejected invalid username/password")
                return True, response
            else:
                print("   ❌ Invalid credentials were accepted (unexpected)")
                self.log_test("KeyAuth Invalid Credentials Validation", False, 
                            "Invalid credentials were accepted")
                return False, response
        return success, response

    def test_keyauth_login_valid(self):
        """Test KeyAuth login with username/password format"""
        # Note: This will likely fail unless real valid credentials are provided
        # But we test the API structure
        success, response = self.run_test(
            "KeyAuth Login - API Structure Test",
            "POST", 
            "auth/login",
            200,
            data={"username": "test_user", "password": "test_password"}
        )
        
        # Check response structure regardless of success
        if response:
            required_fields = ["success", "message"]
            has_structure = all(field in response for field in required_fields)
            if has_structure:
                print("   ✅ Response has correct KeyAuth structure")
                if response.get("success"):
                    self.session_id = response.get("session_id")
                    print(f"   ✅ Got session_id: {self.session_id}")
                return True, response
            else:
                print("   ❌ Response missing required fields")
                return False, response
        
        return success, response

    def test_session_verification(self):
        """Test session verification endpoint"""
        if not self.session_id:
            print("   ⚠️  Skipping - No valid session_id available")
            return True, {}
            
        return self.run_test(
            "Session Verification",
            "GET",
            f"auth/verify/{self.session_id}",
            200
        )

    def test_settings_endpoints(self):
        """Test settings save and retrieve"""
        if not self.session_id:
            print("   ⚠️  Skipping settings tests - No valid session_id")
            return True, {}

        # Test save settings
        test_settings = {
            "mouse_acceleration": 50,
            "index_value": 10,
            "zx_value": 60,
            "yx_value": 30,
            "boost_fps_v1": True,
            "boost_fps_v2": False
        }
        
        success1, _ = self.run_test(
            "Save Settings",
            "POST",
            f"settings/{self.session_id}",
            200,
            data=test_settings
        )

        # Test get settings
        success2, response = self.run_test(
            "Get Settings",
            "GET",
            f"settings/{self.session_id}",
            200
        )
        
        return success1 and success2, response

    def test_clear_temp(self):
        """Test clear temp endpoint"""
        if not self.session_id:
            print("   ⚠️  Skipping - No valid session_id")
            return True, {}
            
        return self.run_test(
            "Clear Temp Files",
            "POST",
            f"clear-temp/{self.session_id}",
            200
        )

    def test_apply_settings(self):
        """Test apply settings endpoint"""
        if not self.session_id:
            print("   ⚠️  Skipping - No valid session_id")
            return True, {}
            
        return self.run_test(
            "Apply Settings",
            "POST",
            f"apply-settings/{self.session_id}",
            200
        )

    def test_status_endpoints(self):
        """Test status check endpoints"""
        # Test create status check
        success1, response = self.run_test(
            "Create Status Check",
            "POST",
            "status",
            200,
            data={"client_name": "test_client"}
        )

        # Test get status checks
        success2, _ = self.run_test(
            "Get Status Checks",
            "GET",
            "status",
            200
        )
        
        return success1 and success2, response

    def run_all_tests(self):
        """Run all backend API tests"""
        print("🚀 Starting XTOM Mouse Aimbot Backend API Tests")
        print(f"📡 Testing against: {self.base_url}")
        print("=" * 60)

        # Test basic connectivity
        self.test_root_endpoint()
        
        # Test KeyAuth integration
        self.test_keyauth_login_invalid()
        self.test_keyauth_login_valid()
        
        # Test session verification (if we have a session)
        self.test_session_verification()
        
        # Test settings endpoints
        self.test_settings_endpoints()
        
        # Test utility endpoints
        self.test_clear_temp()
        self.test_apply_settings()
        
        # Test status endpoints
        self.test_status_endpoints()

        # Print summary
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        print(f"Total Tests: {self.tests_run}")
        print(f"Passed: {self.tests_passed}")
        print(f"Failed: {self.tests_run - self.tests_passed}")
        print(f"Success Rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        
        # Print failed tests
        failed_tests = [r for r in self.test_results if not r["success"]]
        if failed_tests:
            print("\n❌ FAILED TESTS:")
            for test in failed_tests:
                print(f"   • {test['test']}: {test['details']}")
        
        return self.tests_passed == self.tests_run

def main():
    """Main test execution"""
    tester = XTOMAPITester()
    
    try:
        success = tester.run_all_tests()
        return 0 if success else 1
    except Exception as e:
        print(f"\n💥 Test execution failed: {e}")
        return 1

if __name__ == "__main__":
    sys.exit(main())