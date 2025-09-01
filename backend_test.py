import requests
import sys
import json
from datetime import datetime

class FullStackDevAPITester:
    def __init__(self, base_url="https://fullstack-zone.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.created_blog_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=30)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    if isinstance(response_data, dict) and len(str(response_data)) < 500:
                        print(f"   Response: {response_data}")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test the root API endpoint"""
        return self.run_test("Root API Endpoint", "GET", "", 200)

    def test_admin_login(self):
        """Test admin login and get token"""
        success, response = self.run_test(
            "Admin Login",
            "POST",
            "admin/login",
            200,
            data={"username": "admin", "password": "admin123"}
        )
        if success and 'access_token' in response:
            self.token = response['access_token']
            print(f"   Token obtained: {self.token[:20]}...")
            return True
        return False

    def test_admin_me(self):
        """Test getting current admin info"""
        return self.run_test("Get Admin Info", "GET", "admin/me", 200)

    def test_get_site_settings(self):
        """Test getting site settings"""
        return self.run_test("Get Site Settings", "GET", "settings", 200)

    def test_get_blog_posts(self):
        """Test getting all blog posts"""
        return self.run_test("Get All Blog Posts", "GET", "blog", 200)

    def test_get_published_blog_posts(self):
        """Test getting only published blog posts"""
        return self.run_test("Get Published Blog Posts", "GET", "blog?published_only=true", 200)

    def test_create_blog_post(self):
        """Test creating a new blog post"""
        blog_data = {
            "title": "Test Blog Post",
            "content": "<h1>Test Content</h1><p>This is a test blog post created during API testing.</p>",
            "excerpt": "This is a test blog post excerpt for API testing purposes.",
            "category": "Testing",
            "tags": ["test", "api", "automation"],
            "published": False
        }
        
        success, response = self.run_test(
            "Create Blog Post",
            "POST",
            "admin/blog",
            200,
            data=blog_data
        )
        
        if success and 'id' in response:
            self.created_blog_id = response['id']
            print(f"   Created blog ID: {self.created_blog_id}")
            return True
        return False

    def test_get_single_blog_post(self):
        """Test getting a single blog post by ID"""
        if not self.created_blog_id:
            print("❌ Skipped - No blog post ID available")
            return False
        
        return self.run_test(
            "Get Single Blog Post",
            "GET",
            f"blog/{self.created_blog_id}",
            200
        )

    def test_update_blog_post(self):
        """Test updating a blog post"""
        if not self.created_blog_id:
            print("❌ Skipped - No blog post ID available")
            return False
        
        update_data = {
            "title": "Updated Test Blog Post",
            "published": True
        }
        
        return self.run_test(
            "Update Blog Post",
            "PUT",
            f"admin/blog/{self.created_blog_id}",
            200,
            data=update_data
        )

    def test_ai_blog_generation(self):
        """Test AI blog generation - This is the critical feature"""
        ai_request = {
            "topic": "Modern React Development with Hooks",
            "category": "Development",
            "tags": ["React", "Hooks", "JavaScript", "Frontend"]
        }
        
        print("🤖 Testing AI Blog Generation (this may take 10-30 seconds)...")
        success, response = self.run_test(
            "AI Blog Generation",
            "POST",
            "admin/blog/ai-generate",
            200,
            data=ai_request
        )
        
        if success and 'id' in response:
            print(f"   AI Generated blog ID: {response['id']}")
            print(f"   AI Generated title: {response.get('title', 'N/A')}")
            return True
        return False

    def test_update_site_settings(self):
        """Test updating site settings"""
        settings_data = {
            "site_title": "Updated Full Stack Developer Hub",
            "site_description": "Updated description for testing",
            "contact_email": "test@example.com"
        }
        
        return self.run_test(
            "Update Site Settings",
            "PUT",
            "admin/settings",
            200,
            data=settings_data
        )

    def test_delete_blog_post(self):
        """Test deleting a blog post"""
        if not self.created_blog_id:
            print("❌ Skipped - No blog post ID available")
            return False
        
        return self.run_test(
            "Delete Blog Post",
            "DELETE",
            f"admin/blog/{self.created_blog_id}",
            200
        )

    def test_invalid_login(self):
        """Test login with invalid credentials"""
        return self.run_test(
            "Invalid Login Test",
            "POST",
            "admin/login",
            401,
            data={"username": "invalid", "password": "invalid"}
        )

def main():
    print("🚀 Starting Full Stack Developer Website API Tests")
    print("=" * 60)
    
    tester = FullStackDevAPITester()
    
    # Test sequence
    tests = [
        ("Root Endpoint", tester.test_root_endpoint),
        ("Invalid Login", tester.test_invalid_login),
        ("Admin Login", tester.test_admin_login),
        ("Admin Info", tester.test_admin_me),
        ("Site Settings", tester.test_get_site_settings),
        ("Get All Blog Posts", tester.test_get_blog_posts),
        ("Get Published Posts", tester.test_get_published_blog_posts),
        ("Create Blog Post", tester.test_create_blog_post),
        ("Get Single Blog Post", tester.test_get_single_blog_post),
        ("Update Blog Post", tester.test_update_blog_post),
        ("AI Blog Generation", tester.test_ai_blog_generation),
        ("Update Site Settings", tester.test_update_site_settings),
        ("Delete Blog Post", tester.test_delete_blog_post),
    ]
    
    failed_tests = []
    
    for test_name, test_func in tests:
        try:
            success = test_func()
            if not success:
                failed_tests.append(test_name)
        except Exception as e:
            print(f"❌ {test_name} - Exception: {str(e)}")
            failed_tests.append(test_name)
    
    # Print final results
    print("\n" + "=" * 60)
    print("📊 TEST RESULTS SUMMARY")
    print("=" * 60)
    print(f"Total Tests: {tester.tests_run}")
    print(f"Passed: {tester.tests_passed}")
    print(f"Failed: {tester.tests_run - tester.tests_passed}")
    print(f"Success Rate: {(tester.tests_passed/tester.tests_run)*100:.1f}%")
    
    if failed_tests:
        print(f"\n❌ Failed Tests:")
        for test in failed_tests:
            print(f"   - {test}")
    else:
        print(f"\n✅ All tests passed!")
    
    return 0 if len(failed_tests) == 0 else 1

if __name__ == "__main__":
    sys.exit(main())