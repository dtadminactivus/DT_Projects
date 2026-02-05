import { Project, ProjectMember, User } from './src/models/index.js';

(async () => {
  console.log('=== ALL PROJECTS ===');
  const projects = await Project.findAll({
    attributes: ['id', 'name', 'projectCode', 'createdAt'],
    order: [['createdAt', 'DESC']]
  });
  
  for (const project of projects) {
    console.log(`\nProject: ${project.name} (${project.projectCode})`);
    console.log(`  ID: ${project.id}`);
    console.log(`  Created: ${project.createdAt}`);
    
    const members = await ProjectMember.findAll({
      where: { projectId: project.id },
      include: [{ model: User, as: 'user', attributes: ['name', 'email'] }]
    });
    
    console.log(`  Stakeholders: ${members.length}`);
    members.forEach(m => {
      console.log(`    - ${m.role}: ${m.user?.name || 'Unknown'}`);
    });
  }
  
  process.exit(0);
})();
