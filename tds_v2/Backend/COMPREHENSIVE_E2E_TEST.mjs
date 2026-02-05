import { User, Project, ProjectMember, WorkflowConfig, Notification } from './src/models/index.js';
import axios from 'axios';

const BASE_URL = 'https://activus-tds-backend.azurewebsites.net';
let authToken = '';
let projectId = '';
let tdsRequestId = '';

console.log('🚀 COMPREHENSIVE END-TO-END TEST\n');
console.log('='.repeat(60));

async function test(name, fn) {
  try {
    process.stdout.write(`\n${name}... `);
    await fn();
    console.log('✅ PASS');
    return true;
  } catch (error) {
    console.log('❌ FAIL');
    console.error('   Error:', error.message);
    if (error.response?.data) {
      console.error('   Response:', JSON.stringify(error.response.data, null, 2));
    }
    return false;
  }
}

(async () => {
  console.log('\n📋 PHASE 1: AUTHENTICATION & USER SETUP');
  console.log('='.repeat(60));
  
  await test('1.1 Login as Super Admin', async () => {
    const res = await axios.post(`${BASE_URL}/api/auth/login`, {
      email: 'dtsuperadmin@activusdesignbuild.in',
      password: 'Admin@123456'
    });
    authToken = res.data.token;
    if (!authToken) throw new Error('No token received');
  });
  
  await test('1.2 Verify users exist in database', async () => {
    const users = await User.findAll();
    if (users.length < 4) throw new Error('Need at least 4 users for testing');
    console.log(`\n     Found ${users.length} users`);
  });
  
  console.log('\n\n📋 PHASE 2: PROJECT CREATION');
  console.log('='.repeat(60));
  
  await test('2.1 Create project with stakeholders', async () => {
    const res = await axios.post(`${BASE_URL}/api/projects`, {
      name: 'E2E Test Project',
      projectCode: `E2E-${Date.now()}`,
      description: 'End-to-end testing',
      startDate: '2025-12-15',
      endDate: '2025-12-30',
      stakeholders: {
        CL_L1: 'cd7e22b1-0c32-4448-8cb0-d813a041562c',
        CS_L1: '9623c1f7-1038-48da-9141-d5a03b2e9943',
        CS_L2: '9578e6b7-eb31-4d31-a4ff-2d2bc21b3f51',
        CR_L1: '61a85744-aa8b-4486-a837-68a2aaf7907b'
      }
    }, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    projectId = res.data.project.id;
    console.log(`\n     Project ID: ${projectId}`);
  });
  
  await test('2.2 Verify stakeholders saved in database', async () => {
    const members = await ProjectMember.findAll({ where: { projectId } });
    if (members.length !== 4) throw new Error(`Expected 4 stakeholders, got ${members.length}`);
    console.log(`\n     Stakeholders: ${members.map(m => m.role).join(', ')}`);
  });
  
  await test('2.3 Verify workflow config created', async () => {
    const config = await WorkflowConfig.findOne({ where: { projectId } });
    if (!config) throw new Error('Workflow config not found');
    console.log(`\n     L1 Approver: ${config.l1ApproverId ? '✓' : '✗'}`);
  });
  
  await test('2.4 Fetch project via API', async () => {
    const res = await axios.get(`${BASE_URL}/api/projects/${projectId}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    if (!res.data.members || res.data.members.length === 0) {
      throw new Error('API not returning stakeholders');
    }
    console.log(`\n     API returned ${res.data.members.length} members`);
  });
  
  console.log('\n\n📋 PHASE 3: TDS REQUEST CREATION');
  console.log('='.repeat(60));
  
  await test('3.1 Create TDS request', async () => {
    const res = await axios.post(`${BASE_URL}/api/projects/${projectId}/tds`, {
      title: 'E2E Test TDS',
      description: 'Testing TDS workflow'
    }, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    tdsRequestId = res.data.tdsRequest?.id || res.data.id;
    console.log(`\n     TDS Request ID: ${tdsRequestId}`);
  });
  
  await test('3.2 Fetch TDS requests for project', async () => {
    const res = await axios.get(`${BASE_URL}/api/projects/${projectId}/tds`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    if (!Array.isArray(res.data) || res.data.length === 0) {
      throw new Error('No TDS requests returned');
    }
    console.log(`\n     Found ${res.data.length} TDS request(s)`);
  });
  
  console.log('\n\n📋 PHASE 4: NOTIFICATIONS');
  console.log('='.repeat(60));
  
  await test('4.1 Check notifications created', async () => {
    const notifications = await Notification.findAll({ 
      where: { projectId },
      limit: 10 
    });
    console.log(`\n     ${notifications.length} notifications found`);
  });
  
  await test('4.2 Fetch notifications via API', async () => {
    const res = await axios.get(`${BASE_URL}/api/notifications`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log(`\n     ${res.data.notifications?.length || 0} notifications in API`);
  });
  
  console.log('\n\n📋 PHASE 5: USER MANAGEMENT');
  console.log('='.repeat(60));
  
  await test('5.1 Update user phone/designation', async () => {
    const res = await axios.patch(
      `${BASE_URL}/api/users/888460e4-96de-44a0-bc2a-8416862fd231`,
      {
        phone: '+91-TEST-E2E',
        designation: 'E2E Test Admin'
      },
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    if (!res.data.user.phone || !res.data.user.designation) {
      throw new Error('Phone/designation not returned');
    }
  });
  
  console.log('\n\n📋 PHASE 6: ADMIN FUNCTIONS');
  console.log('='.repeat(60));
  
  await test('6.1 Check database stats', async () => {
    const res = await axios.get(`${BASE_URL}/api/admin/database-stats`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log(`\n     Projects: ${res.data.stats.projects}`);
    console.log(`     Users: ${res.data.stats.users}`);
    console.log(`     Project Members: ${res.data.stats.project_members}`);
  });
  
  console.log('\n\n' + '='.repeat(60));
  console.log('🎉 END-TO-END TEST COMPLETE');
  console.log('='.repeat(60));
  console.log(`\nTest Project ID: ${projectId}`);
  console.log(`TDS Request ID: ${tdsRequestId || 'N/A'}`);
  
  process.exit(0);
})().catch(error => {
  console.error('\n\n❌ TEST SUITE FAILED');
  console.error(error);
  process.exit(1);
});
