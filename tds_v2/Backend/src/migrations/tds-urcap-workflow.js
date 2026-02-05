// Migration to add TDS URCAP workflow columns to projects table
import sequelize from '../database/config.js';

async function migrateWorkflowColumns() {
  console.log('🔄 Running TDS URCAP Workflow migration...');
  
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established');

    // Add workflowStatus column
    try {
      await sequelize.query(`
        DO $$ BEGIN
          IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='projects' AND column_name='workflowStatus') THEN
            ALTER TABLE projects ADD COLUMN "workflowStatus" VARCHAR(50) DEFAULT 'CREATED';
          END IF;
        END $$;
      `);
      console.log('✅ Added workflowStatus column');
    } catch (e) {
      console.log('⚠️ workflowStatus column may already exist');
    }

    // Add pendingWithUserId column
    try {
      await sequelize.query(`
        DO $$ BEGIN
          IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='projects' AND column_name='pendingWithUserId') THEN
            ALTER TABLE projects ADD COLUMN "pendingWithUserId" UUID;
          END IF;
        END $$;
      `);
      console.log('✅ Added pendingWithUserId column');
    } catch (e) {
      console.log('⚠️ pendingWithUserId column may already exist');
    }

    // Add pendingWithRole column
    try {
      await sequelize.query(`
        DO $$ BEGIN
          IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='projects' AND column_name='pendingWithRole') THEN
            ALTER TABLE projects ADD COLUMN "pendingWithRole" VARCHAR(50);
          END IF;
        END $$;
      `);
      console.log('✅ Added pendingWithRole column');
    } catch (e) {
      console.log('⚠️ pendingWithRole column may already exist');
    }

    // Add pendingSince column
    try {
      await sequelize.query(`
        DO $$ BEGIN
          IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='projects' AND column_name='pendingSince') THEN
            ALTER TABLE projects ADD COLUMN "pendingSince" TIMESTAMP WITH TIME ZONE;
          END IF;
        END $$;
      `);
      console.log('✅ Added pendingSince column');
    } catch (e) {
      console.log('⚠️ pendingSince column may already exist');
    }

    // Add workflowHistory column
    try {
      await sequelize.query(`
        DO $$ BEGIN
          IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='projects' AND column_name='workflowHistory') THEN
            ALTER TABLE projects ADD COLUMN "workflowHistory" JSONB DEFAULT '[]'::jsonb;
          END IF;
        END $$;
      `);
      console.log('✅ Added workflowHistory column');
    } catch (e) {
      console.log('⚠️ workflowHistory column may already exist');
    }

    // Add bypassCLL3 column
    try {
      await sequelize.query(`
        DO $$ BEGIN
          IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='projects' AND column_name='bypassCLL3') THEN
            ALTER TABLE projects ADD COLUMN "bypassCLL3" BOOLEAN DEFAULT FALSE;
          END IF;
        END $$;
      `);
      console.log('✅ Added bypassCLL3 column');
    } catch (e) {
      console.log('⚠️ bypassCLL3 column may already exist');
    }

    console.log('✅ TDS URCAP Workflow migration completed successfully!');
  } catch (error) {
    console.error('❌ Migration error:', error);
    throw error;
  }
}

export default migrateWorkflowColumns;
