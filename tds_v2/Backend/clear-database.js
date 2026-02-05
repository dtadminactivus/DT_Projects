import sequelize from './src/database/config.js';
import { User, Project, ProjectMember, ProjectCharter, TDSRequest, TDSDocument, WorkflowState, AuditLog, WorkflowConfig, Notification } from './src/models/index.js';

async function clearDatabase() {
  try {
    console.log('🔧 Clearing database (keeping super admin)...');
    
    await sequelize.authenticate();
    console.log('✅ Database connected');

    // Get super admin user
    const superAdmin = await User.findOne({
      where: { isSuperAdmin: true }
    });

    if (!superAdmin) {
      console.log('❌ No super admin found! Aborting.');
      process.exit(1);
    }

    console.log(`📧 Super admin found: ${superAdmin.email}`);
    console.log('');

    // Delete in correct order (respecting foreign keys)
    
    console.log('🗑️  Deleting audit logs...');
    const auditCount = await AuditLog.destroy({ where: {}, truncate: false });
    console.log(`   Deleted ${auditCount} audit logs`);

    console.log('🗑️  Deleting notifications...');
    const notifCount = await Notification.destroy({ where: {}, truncate: false });
    console.log(`   Deleted ${notifCount} notifications`);

    console.log('🗑️  Deleting TDS documents...');
    const docsCount = await TDSDocument.destroy({ where: {}, truncate: false });
    console.log(`   Deleted ${docsCount} TDS documents`);

    console.log('🗑️  Deleting TDS requests...');
    const tdsCount = await TDSRequest.destroy({ where: {}, truncate: false });
    console.log(`   Deleted ${tdsCount} TDS requests`);

    console.log('🗑️  Deleting workflow states...');
    const workflowCount = await WorkflowState.destroy({ where: {}, truncate: false });
    console.log(`   Deleted ${workflowCount} workflow states`);

    console.log('🗑️  Deleting project charters...');
    const chartersCount = await ProjectCharter.destroy({ where: {}, truncate: false });
    console.log(`   Deleted ${chartersCount} project charters`);

    console.log('🗑️  Deleting project members...');
    const membersCount = await ProjectMember.destroy({ where: {}, truncate: false });
    console.log(`   Deleted ${membersCount} project members`);

    console.log('🗑️  Deleting projects...');
    const projectsCount = await Project.destroy({ where: {}, truncate: false });
    console.log(`   Deleted ${projectsCount} projects`);

    console.log('🗑️  Deleting users (except super admin)...');
    const usersCount = await User.destroy({
      where: {
        isSuperAdmin: false
      }
    });
    console.log(`   Deleted ${usersCount} users`);

    console.log('');
    console.log('✅ Database cleared successfully!');
    console.log('');
    console.log('📊 Summary:');
    console.log(`   - Audit logs: ${auditCount} deleted`);
    console.log(`   - Notifications: ${notifCount} deleted`);
    console.log(`   - TDS documents: ${docsCount} deleted`);
    console.log(`   - TDS requests: ${tdsCount} deleted`);
    console.log(`   - Workflow states: ${workflowCount} deleted`);
    console.log(`   - Project charters: ${chartersCount} deleted`);
    console.log(`   - Project members: ${membersCount} deleted`);
    console.log(`   - Projects: ${projectsCount} deleted`);
    console.log(`   - Users: ${usersCount} deleted`);
    console.log('');
    console.log('✅ Super admin preserved:');
    console.log(`   Email: ${superAdmin.email}`);
    console.log(`   Name: ${superAdmin.name}`);
    
    await sequelize.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Clear failed:', error.message);
    console.error(error);
    await sequelize.close();
    process.exit(1);
  }
}

clearDatabase();
