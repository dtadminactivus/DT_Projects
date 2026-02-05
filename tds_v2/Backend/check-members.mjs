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

async function checkMembers() {
  try {
    await client.connect();
    
    console.log('=== PROJECT MEMBERS TABLE ===');
    const members = await client.query(`
      SELECT pm.*, u.name, u.email 
      FROM project_members pm 
      LEFT JOIN users u ON pm."userId" = u.id 
      ORDER BY pm."createdAt" DESC 
      LIMIT 20;
    `);
    console.table(members.rows);
    
    console.log('\n=== PROJECT MEMBERS SCHEMA ===');
    const schema = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'project_members' 
      ORDER BY ordinal_position;
    `);
    console.table(schema.rows);
    
    await client.end();
    process.exit(0);
  } catch (error) {
    console.error('❌ ERROR:', error.message);
    await client.end();
    process.exit(1);
  }
}

checkMembers();
