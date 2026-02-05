// FIX SUPER ADMIN ROLE - Revert to ADMIN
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

async function fixSuperAdmin() {
  try {
    await client.connect();
    console.log('✅ Connected to database\n');

    // Revert Super Admin back to ADMIN
    const result = await client.query(`
      UPDATE users 
      SET role = 'ADMIN' 
      WHERE "isSuperAdmin" = true
      RETURNING email, name, role, "isSuperAdmin"
    `);

    console.log('✅ Super Admin role reverted to ADMIN');
    console.log('Updated users:');
    console.table(result.rows);

    await client.end();
    console.log('\n✅ Done! Super Admin is now ADMIN again.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

fixSuperAdmin();
