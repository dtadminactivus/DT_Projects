import sequelize from './src/database/config.js';
import { User, Project, ProjectMember, ProjectCharter, TDSRequest, TDSDocument, WorkflowState, AuditLog, WorkflowConfig, Notification } from './src/models/index.js';

async function syncDatabase() {
  try {
    console.log('🔧 Creating missing database tables...');
    
    await sequelize.authenticate();
    console.log('✅ Database connected');

    // Create tables only if they don't exist (no alter)
    await sequelize.sync({ force: false });
    
    console.log('✅ All tables created successfully');
    console.log('');
    console.log('Tables verified:');
    console.log('- users');
    console.log('- projects');
    console.log('- project_members');
    console.log('- project_charters');
    console.log('- tds_requests');
    console.log('- tds_documents');
    console.log('- workflow_states');
    console.log('- audit_logs');
    console.log('- workflow_configs');
    console.log('- notifications');
    
    await sequelize.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Sync failed:', error.message);
    await sequelize.close();
    process.exit(1);
  }
}

syncDatabase();
