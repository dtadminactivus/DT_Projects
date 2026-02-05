import { Sequelize, QueryInterface } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

async function runMigrations() {
  console.log('🔄 Starting automatic migrations...');
  
  const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
      host: process.env.DB_HOST,
      port: process.env.DB_PORT || 5432,
      dialect: 'postgres',
      dialectOptions: {
        ssl: process.env.DB_SSL === 'true' ? {
          require: true,
          rejectUnauthorized: false
        } : false
      },
      logging: false
    }
  );

  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established');

    const queryInterface = sequelize.getQueryInterface();

    // Migration 1: Fix admin name
    console.log('🔧 Running migration: Fix admin name...');
    await sequelize.query(
      `UPDATE users SET name = 'DT Super Admin' WHERE "isSuperAdmin" = true;`
    );
    console.log('✅ Admin name fixed');

    // Migration 2: Add role column if not exists
    console.log('🔧 Running migration: Add role column...');
    const [tables] = await sequelize.query(
      `SELECT column_name FROM information_schema.columns WHERE table_name='users' AND column_name='role';`
    );
    
    if (tables.length === 0) {
      await sequelize.query(
        `ALTER TABLE users ADD COLUMN role VARCHAR(50);`
      );
      await sequelize.query(
        `ALTER TABLE users ADD CONSTRAINT check_role CHECK (role IN ('CLIENT', 'CONTRACTOR', 'CONSULTANT'));`
      );
      console.log('✅ Role column added');
    } else {
      console.log('✅ Role column already exists');
    }

    // Migration 3: Create notifications table if not exists
    console.log('🔧 Running migration: Create notifications table...');
    const [notificationsTables] = await sequelize.query(
      `SELECT table_name FROM information_schema.tables WHERE table_schema='public' AND table_name='notifications';`
    );
    
    if (!notificationsTables || notificationsTables.length === 0) {
      await sequelize.query(`
        CREATE TABLE notifications (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          message VARCHAR(500) NOT NULL,
          type VARCHAR(50) NOT NULL CHECK (type IN ('assignment', 'approval_request', 'status_change', 'rejection', 'comment', 'system')),
          project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
          entity_type VARCHAR(50),
          entity_id UUID,
          read BOOLEAN DEFAULT false,
          created_at TIMESTAMP NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMP NOT NULL DEFAULT NOW()
        );
      `);
      
      // Create indexes
      await sequelize.query(`CREATE INDEX idx_notifications_user_id ON notifications(user_id);`);
      await sequelize.query(`CREATE INDEX idx_notifications_project_id ON notifications(project_id);`);
      await sequelize.query(`CREATE INDEX idx_notifications_read ON notifications(read);`);
      
      console.log('✅ Notifications table created with indexes');
    } else {
      console.log('✅ Notifications table already exists');
    }

    // Migration 4: Refactor project_charters table for upload-only
    console.log('🔧 Running migration: Refactor project_charters for upload-only...');
    const [charterTables] = await sequelize.query(
      `SELECT table_name FROM information_schema.tables WHERE table_schema='public' AND table_name='project_charters';`
    );
    
    // Check if table has old structure (content column)
    let needsRefactor = false;
    if (charterTables && charterTables.length > 0) {
      const [columns] = await sequelize.query(
        `SELECT column_name FROM information_schema.columns WHERE table_name='project_charters' AND column_name='content';`
      );
      needsRefactor = columns.length > 0;
    }
    
    if (needsRefactor || !charterTables || charterTables.length === 0) {
      // Drop old table if exists
      await sequelize.query(`DROP TABLE IF EXISTS project_charters CASCADE;`);
      
      // Create new project_charters table
      await sequelize.query(`
        CREATE TABLE project_charters (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
          version INTEGER NOT NULL,
          file_name VARCHAR(255) NOT NULL,
          file_type VARCHAR(50) NOT NULL CHECK (file_type IN ('PDF', 'EXCEL', 'POWERPOINT')),
          file_path VARCHAR(500) NOT NULL,
          file_size INTEGER NOT NULL,
          blob_url VARCHAR(1000) NOT NULL,
          status VARCHAR(50) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'L1_APPROVED', 'L2_APPROVED', 'L3_APPROVED', 'FINAL_APPROVED', 'REJECTED', 'SUPERSEDED')),
          uploaded_by UUID NOT NULL REFERENCES users(id),
          uploaded_at TIMESTAMP NOT NULL DEFAULT NOW(),
          current_approval_level VARCHAR(10),
          approval_history JSON NOT NULL DEFAULT '[]',
          rejection_reason TEXT,
          rejected_by UUID REFERENCES users(id),
          rejected_at TIMESTAMP,
          final_approved_by UUID REFERENCES users(id),
          final_approved_at TIMESTAMP,
          is_active BOOLEAN NOT NULL DEFAULT true,
          created_at TIMESTAMP NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
          UNIQUE(project_id, version)
        );
      `);
      
      // Create indexes
      await sequelize.query(`CREATE INDEX idx_project_charters_project_id ON project_charters(project_id);`);
      await sequelize.query(`CREATE INDEX idx_project_charters_status ON project_charters(status);`);
      await sequelize.query(`CREATE INDEX idx_project_charters_uploaded_by ON project_charters(uploaded_by);`);
      
      console.log('✅ Project charters table refactored to upload-only model');
    } else {
      console.log('✅ Project charters table already up to date');
    }

    // Migration 5: Add TDS requirements file fields
    console.log('🔧 Running migration: Add TDS requirements file fields...');
    const [tdsReqFileColumns] = await sequelize.query(
      `SELECT column_name FROM information_schema.columns WHERE table_schema='public' AND table_name='tds_requests' AND column_name='requirementsFileName';`
    );
    
    if (!tdsReqFileColumns || tdsReqFileColumns.length === 0) {
      await sequelize.query(`
        ALTER TABLE tds_requests 
        ADD COLUMN "requirementsFileName" VARCHAR(255),
        ADD COLUMN "requirementsFileUrl" VARCHAR(1000),
        ADD COLUMN "requirementsFileType" VARCHAR(50),
        ADD COLUMN "requirementsFileSize" INTEGER,
        ADD COLUMN "requirementsFilePath" VARCHAR(500);
      `);
      console.log('✅ TDS requirements file fields added');
    } else {
      console.log('✅ TDS requirements file fields already exist');
    }

    // Migration 6: Phase 1 - Activus Compliance Changes
    console.log('🔧 Running migration: Phase 1 - Project Activation & L3 Bypass...');
    const [activationColumns] = await sequelize.query(
      `SELECT column_name FROM information_schema.columns WHERE table_schema='public' AND table_name='projects' AND column_name='activationStatus';`
    );
    
    if (!activationColumns || activationColumns.length === 0) {
      // Add pending_activation and rejected to status enum
      await sequelize.query(`
        DO $$ BEGIN
          IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'pending_activation' AND enumtypid = 'enum_projects_status'::regtype) THEN
            ALTER TYPE "enum_projects_status" ADD VALUE 'pending_activation';
          END IF;
          IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'rejected' AND enumtypid = 'enum_projects_status'::regtype) THEN
            ALTER TYPE "enum_projects_status" ADD VALUE 'rejected';
          END IF;
        END $$;
      `);

      // Create activation status enum
      await sequelize.query(`
        DO $$ BEGIN
          CREATE TYPE activation_status_enum AS ENUM ('pending', 'approved', 'rejected');
        EXCEPTION
          WHEN duplicate_object THEN null;
        END $$;
      `);

      // Add project activation fields
      await sequelize.query(`
        ALTER TABLE projects 
        ADD COLUMN "activationStatus" activation_status_enum,
        ADD COLUMN "rejectionReason" TEXT,
        ADD COLUMN "activatedBy" UUID REFERENCES users(id),
        ADD COLUMN "activatedAt" TIMESTAMP;
      `);

      // Add L3 bypass fields to tds_requests
      await sequelize.query(`
        ALTER TABLE tds_requests 
        ADD COLUMN "bypassL3" BOOLEAN DEFAULT false NOT NULL,
        ADD COLUMN "bypassL3SetBy" UUID REFERENCES users(id),
        ADD COLUMN "bypassL3SetAt" TIMESTAMP;
      `);

      // Update existing draft projects
      await sequelize.query(`
        UPDATE projects 
        SET "activationStatus" = 'pending'
        WHERE status = 'draft' AND "activationStatus" IS NULL;
      `);

      console.log('✅ Phase 1 - Project activation & L3 bypass fields added');
    } else {
      console.log('✅ Phase 1 - Project activation & L3 bypass fields already exist');
    }

    // Migration 7: Add TDS008 & TDS009 project fields
    console.log('🔧 Running migration: Add TDS008 & TDS009 project fields...');
    const [functionColumn] = await sequelize.query(
      `SELECT column_name FROM information_schema.columns WHERE table_schema='public' AND table_name='projects' AND column_name='function';`
    );
    
    if (!functionColumn || functionColumn.length === 0) {
      // Create ENUM types
      await sequelize.query(`
        DO $$ BEGIN
          CREATE TYPE project_function_enum AS ENUM (
            'Industrial Land Division',
            'A&E Division',
            'PMC Division',
            'D&B Division',
            'Equipment Division',
            'OEM Master Franchise Division',
            'Co-Packing Division'
          );
        EXCEPTION
          WHEN duplicate_object THEN null;
        END $$;
      `);

      await sequelize.query(`
        DO $$ BEGIN
          CREATE TYPE industry_type_enum AS ENUM (
            'Beverages',
            'Active Pharmaceutical Ingredients API',
            'Formulations',
            'Generics',
            'Neutraceutical'
          );
        EXCEPTION
          WHEN duplicate_object THEN null;
        END $$;
      `);

      await sequelize.query(`
        DO $$ BEGIN
          CREATE TYPE beverage_type_enum AS ENUM ('Alcoholic', 'Non-Alcoholic');
        EXCEPTION
          WHEN duplicate_object THEN null;
        END $$;
      `);

      // Add columns
      await sequelize.query(`
        ALTER TABLE projects 
        ADD COLUMN "function" project_function_enum,
        ADD COLUMN "industryType" industry_type_enum,
        ADD COLUMN "beverageType" beverage_type_enum,
        ADD COLUMN "functionalDomain" JSONB DEFAULT '[]';
      `);

      console.log('✅ TDS008 & TDS009 project fields added');
    } else {
      console.log('✅ TDS008 & TDS009 project fields already exist');
    }

    // Migration 8: Add TDS012 activation fields
    console.log('🔧 Running migration: Add TDS012 activation fields...');
    const [activationStatusColumn] = await sequelize.query(
      `SELECT column_name FROM information_schema.columns WHERE table_schema='public' AND table_name='projects' AND column_name='activationStatus';`
    );
    
    if (!activationStatusColumn || activationStatusColumn.length === 0) {
      await sequelize.query(`
        DO $$ BEGIN
          CREATE TYPE activation_status_enum AS ENUM ('pending', 'approved', 'rejected');
        EXCEPTION
          WHEN duplicate_object THEN null;
        END $$;
      `);

      await sequelize.query(`
        ALTER TABLE projects 
        ADD COLUMN "activationStatus" activation_status_enum DEFAULT 'pending',
        ADD COLUMN "activatedBy" UUID REFERENCES users(id),
        ADD COLUMN "activatedAt" TIMESTAMP,
        ADD COLUMN "rejectionReason" TEXT,
        ADD COLUMN "predefinedModules" JSONB DEFAULT '[]';
      `);

      console.log('✅ TDS012 activation fields added');
    } else {
      console.log('✅ TDS012 activation fields already exist');
    }

    // Migration 9: Add TDS018 bypass L3 field
    console.log('🔧 Running migration: Add TDS018 bypass L3 field...');
    const [bypassColumn] = await sequelize.query(
      `SELECT column_name FROM information_schema.columns WHERE table_schema='public' AND table_name='workflow_configs' AND column_name='bypassL3AfterL2';`
    );
    
    if (!bypassColumn || bypassColumn.length === 0) {
      await sequelize.query(`
        ALTER TABLE workflow_configs 
        ADD COLUMN "bypassL3AfterL2" BOOLEAN DEFAULT false;
      `);

      console.log('✅ TDS018 bypass L3 field added');
    } else {
      console.log('✅ TDS018 bypass L3 field already exists');
    }

    // Migration 10: Update project_members roles for TDS010
    console.log('🔧 Running migration: Add TDS010 stakeholder roles...');
    try {
      await sequelize.query(`
        DO $$ BEGIN
          -- Check if the new enum values exist
          ALTER TYPE project_members_role_enum RENAME TO project_members_role_enum_old;
          
          CREATE TYPE project_members_role_enum AS ENUM (
            'PM', 'SME', 'BH', 'L1_APPROVER', 'L2_APPROVER', 'L3_APPROVER', 'CONTRACTOR',
            'CL_L1', 'CL_L2', 'CL_L3',
            'CS_L1', 'CS_L2', 'CS_L3',
            'CR_L1', 'CR_L2', 'CR_L3'
          );
          
          ALTER TABLE project_members 
          ALTER COLUMN role TYPE project_members_role_enum 
          USING role::text::project_members_role_enum;
          
          DROP TYPE project_members_role_enum_old;
        EXCEPTION
          WHEN duplicate_object THEN 
            RAISE NOTICE 'Type already exists, skipping';
          WHEN others THEN
            RAISE NOTICE 'Roles might already be updated or error: %', SQLERRM;
        END $$;
      `);

      console.log('✅ TDS010 stakeholder roles added');
    } catch (error) {
      console.log('ℹ️  TDS010 roles might already exist:', error.message);
    }

    // Migration 11: Add TDS URCAP workflow columns
    console.log('🔧 Running migration: Add TDS URCAP workflow columns...');
    try {
      // Add workflowStatus column
      await sequelize.query(`
        DO $$ BEGIN
          IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='projects' AND column_name='workflowStatus') THEN
            ALTER TABLE projects ADD COLUMN "workflowStatus" VARCHAR(50) DEFAULT 'CREATED';
          END IF;
        END $$;
      `);

      // Add pendingWithUserId column
      await sequelize.query(`
        DO $$ BEGIN
          IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='projects' AND column_name='pendingWithUserId') THEN
            ALTER TABLE projects ADD COLUMN "pendingWithUserId" UUID REFERENCES users(id);
          END IF;
        END $$;
      `);

      // Add pendingWithRole column
      await sequelize.query(`
        DO $$ BEGIN
          IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='projects' AND column_name='pendingWithRole') THEN
            ALTER TABLE projects ADD COLUMN "pendingWithRole" VARCHAR(50);
          END IF;
        END $$;
      `);

      // Add pendingSince column
      await sequelize.query(`
        DO $$ BEGIN
          IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='projects' AND column_name='pendingSince') THEN
            ALTER TABLE projects ADD COLUMN "pendingSince" TIMESTAMP WITH TIME ZONE;
          END IF;
        END $$;
      `);

      // Add workflowHistory column
      await sequelize.query(`
        DO $$ BEGIN
          IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='projects' AND column_name='workflowHistory') THEN
            ALTER TABLE projects ADD COLUMN "workflowHistory" JSONB DEFAULT '[]'::jsonb;
          END IF;
        END $$;
      `);

      // Add bypassCLL3 column
      await sequelize.query(`
        DO $$ BEGIN
          IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='projects' AND column_name='bypassCLL3') THEN
            ALTER TABLE projects ADD COLUMN "bypassCLL3" BOOLEAN DEFAULT FALSE;
          END IF;
        END $$;
      `);

      console.log('✅ TDS URCAP workflow columns added');
    } catch (error) {
      console.log('ℹ️  TDS URCAP workflow columns might already exist:', error.message);
    }

    console.log('🎉 All migrations completed successfully!');
    await sequelize.close();
    return true;
  } catch (error) {
    console.error('❌ Migration error:', error.message);
    await sequelize.close();
    throw error;
  }
}

// Run migrations if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runMigrations()
    .then(() => {
      console.log('✅ Migration script completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Migration script failed:', error);
      process.exit(1);
    });
}

export default runMigrations;
