import pg from 'pg';
const { Client } = pg;

const client = new Client({
  host: process.env.DB_HOST || 'activus-tds-db.postgres.database.azure.com',
  port: parseInt(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'tds_tool_db',
  user: process.env.DB_USER || 'tdsadmin',
  password: process.env.DB_PASSWORD || 'Admin@2024!Secure',
  ssl: { rejectUnauthorized: false }
});

async function fixAllColumns() {
  try {
    await client.connect();
    console.log('✅ Connected to database\n');

    // Add all missing columns to notifications
    await client.query(`
      ALTER TABLE notifications 
      ADD COLUMN IF NOT EXISTS "projectId" UUID REFERENCES projects(id),
      ADD COLUMN IF NOT EXISTS "entityType" VARCHAR(50),
      ADD COLUMN IF NOT EXISTS "entityId" UUID;
    `);
    console.log('✅ Fixed notifications table\n');

    // Add all missing columns to audit_logs
    await client.query(`
      ALTER TABLE audit_logs 
      ADD COLUMN IF NOT EXISTS "projectId" UUID REFERENCES projects(id);
    `);
    console.log('✅ Fixed audit_logs table\n');

    // Add all missing columns to users
    await client.query(`
      ALTER TABLE users 
      ADD COLUMN IF NOT EXISTS phone VARCHAR(255),
      ADD COLUMN IF NOT EXISTS designation VARCHAR(255);
    `);
    console.log('✅ Fixed users table\n');

    console.log('🎉 All database columns fixed!\n');

    await client.end();
    process.exit(0);
  } catch (error) {
    console.error('❌ ERROR:', error.message);
    await client.end();
    process.exit(1);
  }
}

fixAllColumns();
