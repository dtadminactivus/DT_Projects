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

    await client.query(`
      ALTER TABLE notifications 
      ADD COLUMN IF NOT EXISTS "projectId" UUID REFERENCES projects(id);
    `);
    console.log('✅ Added projectId column to notifications\n');

    await client.end();
    process.exit(0);
  } catch (error) {
    console.error('❌ ERROR:', error.message);
    await client.end();
    process.exit(1);
  }
}

addColumns();
