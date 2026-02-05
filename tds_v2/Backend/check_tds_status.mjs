import { TDSRequest, Project } from './src/models/index.js';

// Get the most recent TDS
const recentTDS = await TDSRequest.findAll({
  order: [['createdAt', 'DESC']],
  limit: 3,
  raw: true
});

console.log('=== Recent TDS Requests ===');
recentTDS.forEach((tds, i) => {
  console.log(`${i+1}. TDS ID: ${tds.id}`);
  console.log(`   Project: ${tds.projectId}`);
  console.log(`   Title: ${tds.title}`);
  console.log(`   Current Status: ${tds.currentStatus}`);
  console.log(`   Assigned To: ${tds.currentAssignedTo}`);
  console.log(`   Created: ${tds.createdAt}`);
  console.log('');
});

// Check projects
const projects = await Project.findAll({
  order: [['createdAt', 'DESC']],
  raw: true,
  limit: 3
});

console.log('=== Recent Projects ===');
projects.forEach((p, i) => {
  console.log(`${i+1}. Project: ${p.name}`);
  console.log(`   Status: ${p.status}`);
  console.log(`   Workflow Status: ${p.workflowStatus}`);
  console.log(`   Pending With: ${p.pendingWithRole || 'NULL'}`);
  console.log('');
});

process.exit(0);
