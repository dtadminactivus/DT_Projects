#!/bin/bash

BASE_URL="https://activus-tds-backend.azurewebsites.net"
PROJECT_ID=""
TDS_ID=""

echo "🚀 COMPLETE PROJECT LIFECYCLE TEST"
echo "============================================================"
echo "This tests: Project Creation → TDS Creation → Workflow → Completion"
echo "============================================================"

# Login
echo -e "\n🔐 STEP 1: Authenticate as Super Admin"
TOKEN=$(curl -s -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"dtsuperadmin@activusdesignbuild.in","password":"Admin@123456"}' | \
  python3 -c "import sys,json;print(json.load(sys.stdin)['token'])")

if [ -z "$TOKEN" ]; then
  echo "❌ Login failed"
  exit 1
fi
echo "✅ Authenticated successfully"

# Create Project
echo -e "\n📁 STEP 2: Create New Project with Full Stakeholder Team"
PROJECT_CODE="FULL-TEST-$(date +%s)"
PROJECT_RESPONSE=$(curl -s -X POST "$BASE_URL/api/projects" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"Complete Workflow Test\",
    \"projectCode\": \"$PROJECT_CODE\",
    \"description\": \"Full lifecycle test from start to finish\",
    \"startDate\": \"2025-12-15\",
    \"endDate\": \"2026-01-15\",
    \"function\": \"Industrial Land Division\",
    \"industryType\": \"Beverages\",
    \"beverageType\": \"Alcoholic\",
    \"functionalDomain\": [\"Civil & Structural\"],
    \"stakeholders\": {
      \"CL_L1\": \"cd7e22b1-0c32-4448-8cb0-d813a041562c\",
      \"CS_L1\": \"9623c1f7-1038-48da-9141-d5a03b2e9943\",
      \"CS_L2\": \"9578e6b7-eb31-4d31-a4ff-2d2bc21b3f51\",
      \"CR_L1\": \"61a85744-aa8b-4486-a837-68a2aaf7907b\"
    }
  }")

PROJECT_ID=$(echo $PROJECT_RESPONSE | python3 -c "import sys,json; print(json.load(sys.stdin).get('project',{}).get('id',''))" 2>/dev/null)

if [ -z "$PROJECT_ID" ]; then
  echo "❌ Project creation failed"
  echo "$PROJECT_RESPONSE"
  exit 1
fi

echo "✅ Project created: $PROJECT_CODE"
echo "   Project ID: $PROJECT_ID"

# Verify stakeholders
echo -e "\n👥 STEP 3: Verify Stakeholders Saved"
PROJECT_DATA=$(curl -s -X GET "$BASE_URL/api/projects/$PROJECT_ID" \
  -H "Authorization: Bearer $TOKEN")

MEMBERS=$(echo $PROJECT_DATA | python3 -c "import sys,json; print(len(json.load(sys.stdin).get('members',[])))" 2>/dev/null)

if [ "$MEMBERS" -ge "4" ]; then
  echo "✅ Stakeholders verified: $MEMBERS members"
  echo "$PROJECT_DATA" | python3 -c "
import sys,json
data = json.load(sys.stdin)
for m in data.get('members', []):
    print(f\"     - {m['role']}: {m['user']['name']}\")
" 2>/dev/null
else
  echo "❌ Stakeholder issue: Only $MEMBERS members found"
fi

# Activate Project
echo -e "\n🚀 STEP 4: Activate Project (Super Admin)"
ACTIVATE_RESPONSE=$(curl -s -X POST "$BASE_URL/api/projects/$PROJECT_ID/activate" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json")

ACTIVATED=$(echo $ACTIVATE_RESPONSE | python3 -c "import sys,json; print(json.load(sys.stdin).get('project',{}).get('status',''))" 2>/dev/null)

if [ "$ACTIVATED" == "active" ]; then
  echo "✅ Project activated successfully"
else
  echo "⚠️  Activation status: $ACTIVATED"
  echo "   Response: $ACTIVATE_RESPONSE"
fi

# Create TDS Request
echo -e "\n📝 STEP 5: Create TDS Request"
TDS_RESPONSE=$(curl -s -X POST "$BASE_URL/api/projects/$PROJECT_ID/tds" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Complete Workflow Test TDS",
    "description": "Testing full TDS lifecycle from creation to completion"
  }')

TDS_ID=$(echo $TDS_RESPONSE | python3 -c "import sys,json; print(json.load(sys.stdin).get('tdsRequest',{}).get('id',''))" 2>/dev/null)

if [ -z "$TDS_ID" ]; then
  echo "❌ TDS creation failed"
  echo "   Response: $TDS_RESPONSE"
else
  echo "✅ TDS request created"
  echo "   TDS ID: $TDS_ID"
  
  TDS_STATUS=$(echo $TDS_RESPONSE | python3 -c "import sys,json; print(json.load(sys.stdin).get('tdsRequest',{}).get('currentStatus',''))" 2>/dev/null)
  echo "   Current Status: $TDS_STATUS"
  
  ASSIGNED_TO=$(echo $TDS_RESPONSE | python3 -c "import sys,json; print(json.load(sys.stdin).get('tdsRequest',{}).get('currentAssignedTo','None'))" 2>/dev/null)
  echo "   Assigned To: $ASSIGNED_TO"
fi

# Fetch TDS Requests
echo -e "\n📋 STEP 6: Fetch All TDS Requests for Project"
TDS_LIST=$(curl -s -X GET "$BASE_URL/api/projects/$PROJECT_ID/tds" \
  -H "Authorization: Bearer $TOKEN")

TDS_COUNT=$(echo $TDS_LIST | python3 -c "import sys,json; print(len(json.load(sys.stdin)))" 2>/dev/null)
echo "✅ TDS Requests found: $TDS_COUNT"

# Check Notifications
echo -e "\n🔔 STEP 7: Check Notifications Created"
NOTIF_RESPONSE=$(curl -s -X GET "$BASE_URL/api/notifications" \
  -H "Authorization: Bearer $TOKEN")

NOTIF_COUNT=$(echo $NOTIF_RESPONSE | python3 -c "import sys,json; print(len(json.load(sys.stdin).get('notifications',[])))" 2>/dev/null)
echo "✅ Notifications in system: $NOTIF_COUNT"

# Database Stats
echo -e "\n📊 STEP 8: Final Database Statistics"
STATS=$(curl -s -X GET "$BASE_URL/api/admin/database-stats" \
  -H "Authorization: Bearer $TOKEN")

echo "✅ Database Statistics:"
echo "   Projects: $(echo $STATS | python3 -c "import sys,json; print(json.load(sys.stdin).get('stats',{}).get('projects',0))" 2>/dev/null)"
echo "   Users: $(echo $STATS | python3 -c "import sys,json; print(json.load(sys.stdin).get('stats',{}).get('users',0))" 2>/dev/null)"
echo "   Project Members: $(echo $STATS | python3 -c "import sys,json; print(json.load(sys.stdin).get('stats',{}).get('project_members',0))" 2>/dev/null)"
echo "   TDS Requests: $(echo $STATS | python3 -c "import sys,json; print(json.load(sys.stdin).get('stats',{}).get('tds_requests',0))" 2>/dev/null)"
echo "   Notifications: $(echo $STATS | python3 -c "import sys,json; print(json.load(sys.stdin).get('stats',{}).get('notifications',0))" 2>/dev/null)"
echo "   Workflow States: $(echo $STATS | python3 -c "import sys,json; print(json.load(sys.stdin).get('stats',{}).get('workflow_states',0))" 2>/dev/null)"

echo -e "\n============================================================"
echo "🎉 COMPLETE WORKFLOW TEST FINISHED"
echo "============================================================"
echo "Test Project ID: $PROJECT_ID"
echo "Test Project Code: $PROJECT_CODE"
echo "Test TDS ID: ${TDS_ID:-N/A}"
echo -e "\nℹ️  Note: Full TDS approval workflow (CS_L1→PM→BH→L1→L2→Contractor)"
echo "   requires logging in as different stakeholder users."
echo "   Super Admin can create projects/TDS but workflow progression"
echo "   needs actual stakeholder users to approve/reject."
echo "============================================================"

