// FIX SUPER ADMIN ACCESS
import pg from 'pg';
import bcrypt from 'bcrypt';
const { Client } = pg;

const client = new Client({
  host: process.env.DB_HOST || 'activus-tds-db.postgres.database.azure.com',
  port: parseInt(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'tds_tool_db',
  user: process.env.DB_USER || 'tdsadmin',
  password: process.env.DB_PASSWORD || 'Admin@2024!Secure',
  ssl: { rejectUnauthorized: false }
});

console.log('🔧 FIXING SUPER ADMIN ACCESS...\n');

async function fixSuperAdmin() {
  try {
    await client.connect();
    console.log('✅ Connected to database\n');

    const result = await client.query(`
      UPDATE users 
      SET 
        "isSuperAdmin" = true,
        "isActive" = true
      WHERE email = 'dtsuperadmin@activusdesignbuild.in'
      RETURNING id, email, name, role, "isSuperAdmin", "isActive"
    `);

    if (result.rowCount === 0) {
      console.log('❌ Super Admin user not found!\n');
    } else {
      console.log('✅ Super Admin access FIXED:\n');
      console.table(result.rows);
    }

    await client.end();
    process.exit(0);
  } catch (error) {
    console.error('❌ ERROR:', error.message);
    await client.end();
    process.exit(1);
  }
}

fixSuperAdmin();
