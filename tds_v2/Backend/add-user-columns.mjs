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

    // Add phone column
    await client.query(`
      ALTER TABLE users 
      ADD COLUMN IF NOT EXISTS phone VARCHAR(255);
    `);
    console.log('✅ Added phone column');

    // Add designation column
    await client.query(`
      ALTER TABLE users 
      ADD COLUMN IF NOT EXISTS designation VARCHAR(255);
    `);
    console.log('✅ Added designation column');

    // Update super admin with phone and designation
    await client.query(`
      UPDATE users 
      SET phone = '+91-8884269095',
          designation = 'Super Administrator'
      WHERE email = 'dtsuperadmin@activusdesignbuild.in';
    `);
    console.log('✅ Updated super admin details\n');

    await client.end();
    process.exit(0);
  } catch (error) {
    console.error('❌ ERROR:', error.message);
    await client.end();
    process.exit(1);
  }
}

addColumns();
