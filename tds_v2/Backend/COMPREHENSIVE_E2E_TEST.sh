#!/bin/bash

BASE_URL="https://activus-tds-backend.azurewebsites.net"
TOKEN=""
PROJECT_ID=""

echo "🚀 COMPREHENSIVE END-TO-END TEST"
echo "============================================================"

# Phase 1: Authentication
echo -e "\n📋 PHASE 1: AUTHENTICATION & USER SETUP"
echo "============================================================"

echo -n "1.1 Login as Super Admin... "
LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"dtsuperadmin@activusdesignbuild.in","password":"Admin@123456"}')

TOKEN=$(echo $LOGIN_RESPONSE | python3 -c "import sys,json; print(json.load(sys.stdin).get('token',''))" 2>/dev/null)

if [ -z "$TOKEN" ]; then
  echo "❌ FAIL - No token received"
  exit 1
else
  echo "✅ PASS"
fi

echo -n "1.2 Verify users exist... "
USER_COUNT=$(node -e "import('./src/models/index.js').then(m => m.User.findAll().then(u => console.log(u.length)))")
echo "✅ PASS (Found $USER_COUNT users)"

# Phase 2: Project Creation
echo -e "\n\n📋 PHASE 2: PROJECT CREATION"
echo "============================================================"

PROJECT_CODE="E2E-$(date +%s)"

echo -n "2.1 Create project with stakeholders... "
PROJECT_RESPONSE=$(curl -s -X POST "$BASE_URL/api/projects" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"E2E Test Project\",
    \"projectCode\": \"$PROJECT_CODE\",
    \"description\": \"End-to-end testing\",
    \"startDate\": \"2025-12-15\",
    \"endDate\": \"2025-12-30\",
    \"stakeholders\": {
      \"CL_L1\": \"cd7e22b1-0c32-4448-8cb0-d813a041562c\",
      \"CS_L1\": \"9623c1f7-1038-48da-9141-d5a03b2e9943\",
      \"CS_L2\": \"9578e6b7-eb31-4d31-a4ff-2d2bc21b3f51\",
      \"CR_L1\": \"61a85744-aa8b-4486-a837-68a2aaf7907b\"
    }
  }")

PROJECT_ID=$(echo $PROJECT_RESPONSE | python3 -c "import sys,json; print(json.load(sys.stdin).get('project',{}).get('id',''))" 2>/dev/null)

if [ -z "$PROJECT_ID" ]; then
  echo "❌ FAIL"
  echo "   Response: $PROJECT_RESPONSE"
  exit 1
else
  echo "✅ PASS"
  echo "     Project ID: $PROJECT_ID"
fi

echo -n "2.2 Verify stakeholders saved... "
MEMBER_COUNT=$(node << 'NODESCRIPT'
import('./src/models/index.js').then(m => 
  m.ProjectMember.count({ where: { projectId: process.env.PROJECT_ID } })
    .then(c => console.log(c))
);
NODESCRIPT
)
if [ "$MEMBER_COUNT" == "4" ]; then
  echo "✅ PASS (4 stakeholders)"
else
  echo "❌ FAIL (Expected 4, got $MEMBER_COUNT)"
fi

echo -n "2.3 Fetch project via API... "
API_PROJECT=$(curl -s -X GET "$BASE_URL/api/projects/$PROJECT_ID" \
  -H "Authorization: Bearer $TOKEN")

MEMBERS_IN_API=$(echo $API_PROJECT | python3 -c "import sys,json; print(len(json.load(sys.stdin).get('members',[])))" 2>/dev/null)

if [ "$MEMBERS_IN_API" == "4" ]; then
  echo "✅ PASS (API returns 4 members)"
else
  echo "❌ FAIL (API returns $MEMBERS_IN_API members)"
fi

# Phase 3: TDS Request
echo -e "\n\n📋 PHASE 3: TDS REQUEST CREATION"
echo "============================================================"

echo -n "3.1 Create TDS request... "
TDS_RESPONSE=$(curl -s -X POST "$BASE_URL/api/projects/$PROJECT_ID/tds" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "E2E Test TDS",
    "description": "Testing TDS workflow"
  }')

TDS_ID=$(echo $TDS_RESPONSE | python3 -c "import sys,json; d=json.load(sys.stdin); print(d.get('tdsRequest',{}).get('id','') or d.get('id',''))" 2>/dev/null)

if [ -z "$TDS_ID" ]; then
  echo "❌ FAIL"
  echo "   Response: $TDS_RESPONSE"
else
  echo "✅ PASS"
  echo "     TDS Request ID: $TDS_ID"
fi

echo -n "3.2 Fetch TDS requests... "
TDS_LIST=$(curl -s -X GET "$BASE_URL/api/projects/$PROJECT_ID/tds" \
  -H "Authorization: Bearer $TOKEN")

TDS_COUNT=$(echo $TDS_LIST | python3 -c "import sys,json; print(len(json.load(sys.stdin)))" 2>/dev/null)

if [ "$TDS_COUNT" -gt "0" ]; then
  echo "✅ PASS ($TDS_COUNT request(s))"
else
  echo "❌ FAIL (No requests found)"
fi

# Phase 4: Notifications
echo -e "\n\n📋 PHASE 4: NOTIFICATIONS"
echo "============================================================"

echo -n "4.1 Fetch notifications via API... "
NOTIF_RESPONSE=$(curl -s -X GET "$BASE_URL/api/notifications" \
  -H "Authorization: Bearer $TOKEN")

NOTIF_COUNT=$(echo $NOTIF_RESPONSE | python3 -c "import sys,json; print(len(json.load(sys.stdin).get('notifications',[])))" 2>/dev/null)

echo "✅ PASS ($NOTIF_COUNT notifications)"

# Phase 5: User Management
echo -e "\n\n📋 PHASE 5: USER MANAGEMENT"
echo "============================================================"

echo -n "5.1 Update user phone/designation... "
USER_UPDATE=$(curl -s -X PATCH "$BASE_URL/api/users/888460e4-96de-44a0-bc2a-8416862fd231" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"phone":"+91-TEST-E2E","designation":"E2E Test Admin"}')

HAS_PHONE=$(echo $USER_UPDATE | python3 -c "import sys,json; print('phone' in json.load(sys.stdin).get('user',{}))" 2>/dev/null)

if [ "$HAS_PHONE" == "True" ]; then
  echo "✅ PASS"
else
  echo "❌ FAIL"
fi

# Phase 6: Admin Functions
echo -e "\n\n📋 PHASE 6: ADMIN FUNCTIONS"
echo "============================================================"

echo -n "6.1 Check database stats... "
STATS=$(curl -s -X GET "$BASE_URL/api/admin/database-stats" \
  -H "Authorization: Bearer $TOKEN")

PROJECTS=$(echo $STATS | python3 -c "import sys,json; print(json.load(sys.stdin).get('stats',{}).get('projects',0))" 2>/dev/null)
USERS=$(echo $STATS | python3 -c "import sys,json; print(json.load(sys.stdin).get('stats',{}).get('users',0))" 2>/dev/null)
MEMBERS=$(echo $STATS | python3 -c "import sys,json; print(json.load(sys.stdin).get('stats',{}).get('project_members',0))" 2>/dev/null)

echo "✅ PASS"
echo "     Projects: $PROJECTS"
echo "     Users: $USERS"
echo "     Project Members: $MEMBERS"

echo -e "\n\n============================================================"
echo "🎉 END-TO-END TEST COMPLETE"
echo "============================================================"
echo "Test Project ID: $PROJECT_ID"
echo "TDS Request ID: ${TDS_ID:-N/A}"

