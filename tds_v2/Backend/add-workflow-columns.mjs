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

async function addColumns() {
  try {
    await client.connect();
    console.log('✅ Connected to database\n');

    await client.query(`ALTER TABLE workflow_configs ADD COLUMN IF NOT EXISTS "l1ApproverId" UUID REFERENCES users(id);`);
    await client.query(`ALTER TABLE workflow_configs ADD COLUMN IF NOT EXISTS "l2ApproverId" UUID REFERENCES users(id);`);
    await client.query(`ALTER TABLE workflow_configs ADD COLUMN IF NOT EXISTS "l3ApproverId" UUID REFERENCES users(id);`);
    await client.query(`ALTER TABLE workflow_configs ADD COLUMN IF NOT EXISTS "bhApproverId" UUID REFERENCES users(id);`);
    
    console.log('✅ Added all approver ID columns to workflow_configs\n');

    await client.end();
    process.exit(0);
  } catch (error) {
    console.error('❌ ERROR:', error.message);
    await client.end();
    process.exit(1);
  }
}

addColumns();
