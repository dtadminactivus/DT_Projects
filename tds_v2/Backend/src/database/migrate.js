import sequelize from './config.js';
import { 
  User,
  Project,
  ProjectMember,
  TDSRequest,
  TDSDocument,
  WorkflowState,
  WorkflowConfig,
  AuditLog,
  Notification
} from '../models/index.js';

async function migrate() {
  try {
    console.log('🔄 Starting database migration...');
    
    // Test connection
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');

    // Sync models in the correct order to respect foreign key constraints
    console.log('Creating User table...');
    await User.sync({ alter: false });
    
    console.log('Creating Project table...');
    await Project.sync({ alter: false });
    
    console.log('Creating ProjectMember table...');
    await ProjectMember.sync({ alter: false });
    
    console.log('Creating WorkflowConfig table...');
    await WorkflowConfig.sync({ alter: false });
    
    console.log('Creating TDSRequest table...');
    await TDSRequest.sync({ alter: false });
    
    console.log('Creating TDSDocument table...');
    await TDSDocument.sync({ alter: false });
    
    console.log('Creating WorkflowState table...');
    await WorkflowState.sync({ alter: false });
    
    console.log('Creating AuditLog table...');
    await AuditLog.sync({ alter: false });
    
    console.log('Creating Notification table...');
    await Notification.sync({ alter: false });
    
    console.log('✅ Database schema synchronized successfully.');

    console.log('🎉 Migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    console.error('Error details:', error.message);
    if (error.parent) {
      console.error('Parent error:', error.parent.message);
    }
    process.exit(1);
  }
}

migrate();
