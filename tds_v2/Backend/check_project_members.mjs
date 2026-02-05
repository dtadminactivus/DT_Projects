import { Project, ProjectMember, User } from './src/models/index.js';

(async () => {
  const projectId = 'e2f7eb4a-191a-42fe-a34f-d5b576a1e665';
  
  console.log('=== DETAILED PROJECT CHECK ===\n');
  
  const project = await Project.findByPk(projectId, {
    include: [
      {
        model: ProjectMember,
        as: 'members',
        include: [{ model: User, as: 'user', attributes: ['name', 'email'] }]
      }
    ]
  });
  
  if (project) {
    console.log(`Project: ${project.name}`);
    console.log(`Code: ${project.projectCode}`);
    console.log(`Status: ${project.status}`);
    console.log(`Members count: ${project.members?.length || 0}`);
    
    if (project.members && project.members.length > 0) {
      console.log('\nStakeholders:');
      project.members.forEach(m => {
        console.log(`  - ${m.role}: ${m.user?.name || 'Unknown'} (ID: ${m.userId})`);
      });
    } else {
      console.log('\n❌ NO MEMBERS FOUND!');
      
      // Check if members exist but association is broken
      const directCheck = await ProjectMember.findAll({ where: { projectId } });
      console.log(`\nDirect query found: ${directCheck.length} members`);
      if (directCheck.length > 0) {
        directCheck.forEach(m => console.log(`  - ${m.role}: ${m.userId}`));
      }
    }
  }
  
  process.exit(0);
})();
