import { Project, ProjectMember, User } from './src/models/index.js';

// Simulate what the create project endpoint does
const testStakeholders = {
  "CL_L1": "cd7e22b1-0c32-4448-8cb0-d813a041562c",
  "CS_L1": "9623c1f7-1038-48da-9141-d5a03b2e9943",
  "CS_L2": "9578e6b7-eb31-4d31-a4ff-2d2bc21b3f51",
  "CR_L1": "61a85744-aa8b-4486-a837-68a2aaf7907b"
};

(async () => {
  try {
    console.log('Testing stakeholder creation logic...\n');
    
    // Build projectMembers array like the code does
    const projectMembers = [];
    
    if (testStakeholders.CL_L1) projectMembers.push({ userId: testStakeholders.CL_L1, role: 'CL_L1' });
    if (testStakeholders.CL_L2) projectMembers.push({ userId: testStakeholders.CL_L2, role: 'CL_L2' });
    if (testStakeholders.CL_L3) projectMembers.push({ userId: testStakeholders.CL_L3, role: 'CL_L3' });
    
    if (testStakeholders.CS_L1) projectMembers.push({ userId: testStakeholders.CS_L1, role: 'CS_L1' });
    if (testStakeholders.CS_L2) projectMembers.push({ userId: testStakeholders.CS_L2, role: 'CS_L2' });
    if (testStakeholders.CS_L3) projectMembers.push({ userId: testStakeholders.CS_L3, role: 'CS_L3' });
    
    if (testStakeholders.CR_L1) projectMembers.push({ userId: testStakeholders.CR_L1, role: 'CR_L1' });
    if (testStakeholders.CR_L2) projectMembers.push({ userId: testStakeholders.CR_L2, role: 'CR_L2' });
    if (testStakeholders.CR_L3) projectMembers.push({ userId: testStakeholders.CR_L3, role: 'CR_L3' });
    
    console.log('ProjectMembers array to be created:');
    console.log(JSON.stringify(projectMembers, null, 2));
    console.log(`\nTotal members: ${projectMembers.length}`);
    
    // Try to create them for the test project
    const testProject = await Project.findOne({ where: { projectCode: 'DEBUG-002' } });
    
    if (testProject) {
      console.log(`\nTest project ID: ${testProject.id}`);
      
      // Add projectId to each member
      const membersWithProject = projectMembers.map(m => ({ ...m, projectId: testProject.id }));
      
      console.log('\nAttempting bulkCreate...');
      const created = await ProjectMember.bulkCreate(membersWithProject);
      console.log(`✅ Successfully created ${created.length} stakeholders!`);
      
      // Verify
      const count = await ProjectMember.count({ where: { projectId: testProject.id } });
      console.log(`✅ Verified: ${count} stakeholders in database`);
    } else {
      console.log('❌ Test project not found');
    }
    
  } catch (error) {
    console.error('❌ ERROR:', error.message);
    console.error(error);
  }
  process.exit(0);
})();
