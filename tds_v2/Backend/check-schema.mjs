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

async function checkSchema() {
  try {
    await client.connect();
    
    console.log('=== USERS TABLE ===');
    const users = await client.query(`SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'users' ORDER BY ordinal_position;`);
    console.table(users.rows);
    
    console.log('\n=== NOTIFICATIONS TABLE ===');
    const notifications = await client.query(`SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'notifications' ORDER BY ordinal_position;`);
    console.table(notifications.rows);
    
    console.log('\n=== AUDIT_LOGS TABLE ===');
    const auditLogs = await client.query(`SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'audit_logs' ORDER BY ordinal_position;`);
    console.table(auditLogs.rows);
    
    await client.end();
    process.exit(0);
  } catch (error) {
    console.error('ERROR:', error.message);
    await client.end();
    process.exit(1);
  }
}

checkSchema();
