import { Project, ProjectMember, User } from './src/models/index.js';

(async () => {
  console.log('=== CURRENT PROJECTS ===\n');
  
  const projects = await Project.findAll({
    order: [['createdAt', 'DESC']],
    limit: 5
  });
  
  for (const project of projects) {
    console.log(`\nProject: ${project.name} (${project.projectCode})`);
    console.log(`  ID: ${project.id}`);
    console.log(`  Status: ${project.status}`);
    
    const members = await ProjectMember.findAll({
      where: { projectId: project.id },
      include: [{ model: User, as: 'user', attributes: ['name'] }]
    });
    
    console.log(`  Stakeholders: ${members.length}`);
    members.forEach(m => {
      console.log(`    - ${m.role}: ${m.user?.name || 'Unknown'}`);
    });
  }
  
  process.exit(0);
})();
