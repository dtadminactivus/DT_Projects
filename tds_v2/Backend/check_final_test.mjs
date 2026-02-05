import { Project, ProjectMember, User } from './src/models/index.js';

(async () => {
  const project = await Project.findOne({ 
    where: { projectCode: 'FINAL-001' },
    include: [
      {
        model: ProjectMember,
        as: 'members',
        include: [{ model: User, as: 'user', attributes: ['name', 'email'] }]
      }
    ]
  });
  
  if (project) {
    console.log(`\n✅ FINAL TEST Project Found!`);
    console.log(`Project ID: ${project.id}`);
    console.log(`Stakeholders: ${project.members?.length || 0}`);
    
    if (project.members && project.members.length > 0) {
      console.log('\n📋 Stakeholder List:');
      project.members.forEach(m => {
        console.log(`  - ${m.role}: ${m.user?.name || 'Unknown'} (${m.user?.email || 'N/A'})`);
      });
      console.log('\n🎉 Stakeholders appear to be saving properly!');
    } else {
      console.log('\n❌ No stakeholders found - this may still indicate an issue');
    }
  } else {
    console.log('❌ Project not found');
  }
  
  process.exit(0);
})();
