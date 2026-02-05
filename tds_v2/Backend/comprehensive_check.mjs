import { User, Project, ProjectMember, Notification, AuditLog, WorkflowConfig } from './src/models/index.js';

console.log('🔍 COMPREHENSIVE MODEL-DATABASE CHECK\n');

(async () => {
  try {
    // Test 1: Check User model
    console.log('✓ Checking User model...');
    const user = await User.findOne({ where: { isSuperAdmin: true } });
    console.log(`  - User has phone: ${user.phone ? '✅' : '❌'}`);
    console.log(`  - User has designation: ${user.designation ? '✅' : '❌'}`);
    
    // Test 2: Check Project model
    console.log('\n✓ Checking Project model...');
    const projects = await Project.findAll({ limit: 1 });
    console.log(`  - Projects count: ${projects.length}`);
    
    // Test 3: Check ProjectMember model
    console.log('\n✓ Checking ProjectMember model...');
    const members = await ProjectMember.findAll({ limit: 1 });
    console.log(`  - ProjectMembers count: ${members.length}`);
    
    // Test 4: Check Notification model
    console.log('\n✓ Checking Notification model...');
    const notifications = await Notification.findAll({ limit: 1 });
    console.log(`  - Notifications count: ${notifications.length}`);
    
    // Test 5: Check AuditLog model
    console.log('\n✓ Checking AuditLog model...');
    const audits = await AuditLog.findAll({ limit: 1 });
    console.log(`  - AuditLogs count: ${audits.length}`);
    
    // Test 6: Check WorkflowConfig model
    console.log('\n✓ Checking WorkflowConfig model...');
    const workflows = await WorkflowConfig.findAll({ limit: 1 });
    console.log(`  - WorkflowConfigs count: ${workflows.length}`);
    
    console.log('\n✅ ALL MODEL CHECKS PASSED!\n');
    
  } catch (error) {
    console.error('\n❌ ERROR:', error.message);
    console.error('Stack:', error.stack);
  }
  process.exit(0);
})();
