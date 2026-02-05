import { Project, ProjectMember, User } from './src/models/index.js';

(async () => {
  try {
    console.log('=== CHECKING PROJECT MEMBERS ===\n');
    
    // Check all project members
    const allMembers = await ProjectMember.findAll({
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }]
    });
    console.log('ALL PROJECT MEMBERS:', JSON.stringify(allMembers, null, 2));
    
    // Check specific project
    const projectMembers = await ProjectMember.findAll({
      where: { projectId: 'd8fa4aba-20f6-4c27-9d33-dbcee6ae9ba3' },
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }]
    });
    console.log('\nPROJECT SPECIFIC MEMBERS:', JSON.stringify(projectMembers, null, 2));
    
    // Check project with includes
    const project = await Project.findByPk('d8fa4aba-20f6-4c27-9d33-dbcee6ae9ba3', {
      include: [
        {
          model: ProjectMember,
          as: 'members',
          required: false,
          include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }]
        }
      ]
    });
    console.log('\nPROJECT WITH MEMBERS:', JSON.stringify(project, null, 2));
    
  } catch (e) {
    console.error('ERROR:', e);
  }
  process.exit(0);
})();
