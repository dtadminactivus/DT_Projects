// SUPER ADMIN RESET SCRIPT
// This script ensures Super Admin account exists and is functional
// Safe to run multiple times

import pg from 'pg';
import bcrypt from 'bcrypt';
const { Client } = pg;

const DB_CONFIG = {
  host: process.env.DB_HOST || 'activus-tds-db.postgres.database.azure.com',
  port: parseInt(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'tds_tool_db',
  user: process.env.DB_USER || 'tdsadmin',
  password: process.env.DB_PASSWORD || 'Admin@2024!Secure',
  ssl: { rejectUnauthorized: false }
};

const SUPER_ADMIN = {
  email: 'dtsuperadmin@activusdesignbuild.in',
  name: 'DT Super Admin',
  password: 'Admin@123456',
  role: 'CONSULTANT'
};

console.log('╔════════════════════════════════════════════════════════════════╗');
console.log('║              SUPER ADMIN ACCOUNT RESET/CREATE                  ║');
console.log('╚════════════════════════════════════════════════════════════════╝\n');

async function resetSuperAdmin() {
  const client = new Client(DB_CONFIG);
  
  try {
    console.log('📡 Connecting to database...');
    await client.connect();
    console.log('✅ Connected\n');

    // Check if super admin exists
    console.log('🔍 Checking for existing Super Admin...');
    const existing = await client.query(
      'SELECT id, email, name, role, "isSuperAdmin", "isActive" FROM users WHERE email = $1',
      [SUPER_ADMIN.email]
    );

    // Hash the password
    console.log('🔐 Hashing password...');
    const hashedPassword = await bcrypt.hash(SUPER_ADMIN.password, 10);

    if (existing.rows.length > 0) {
      console.log('⚠️  Super Admin already exists. Updating...\n');
      console.log('Current state:');
      console.table(existing.rows);

      // Update existing super admin
      const updated = await client.query(`
        UPDATE users 
        SET 
          name = $1,
          password = $2,
          "isSuperAdmin" = true,
          "isActive" = true,
          role = $3,
          "updatedAt" = NOW()
        WHERE email = $4
        RETURNING id, email, name, role, "isSuperAdmin", "isActive"
      `, [SUPER_ADMIN.name, hashedPassword, SUPER_ADMIN.role, SUPER_ADMIN.email]);

      console.log('\n✅ Super Admin UPDATED:');
      console.table(updated.rows);

    } else {
      console.log('ℹ️  Super Admin does not exist. Creating new...\n');

      // Create new super admin
      const created = await client.query(`
        INSERT INTO users (
          id,
          email,
          name,
          password,
          "isSuperAdmin",
          "isActive",
          role,
          "createdAt",
          "updatedAt"
        ) VALUES (
          gen_random_uuid(),
          $1,
          $2,
          $3,
          true,
          true,
          $4,
          NOW(),
          NOW()
        )
        RETURNING id, email, name, role, "isSuperAdmin", "isActive"
      `, [SUPER_ADMIN.email, SUPER_ADMIN.name, hashedPassword, SUPER_ADMIN.role]);

      console.log('✅ Super Admin CREATED:');
      console.table(created.rows);
    }

    // Verify final state
    console.log('\n📊 VERIFICATION - All Super Admins in system:');
    console.log('─────────────────────────────────────────────────────────────');
    const allAdmins = await client.query(`
      SELECT 
        email, 
        name, 
        role, 
        "isSuperAdmin",
        "isActive",
        "createdAt"
      FROM users 
      WHERE "isSuperAdmin" = true
      ORDER BY "createdAt" ASC
    `);
    console.table(allAdmins.rows);

    console.log('\n╔════════════════════════════════════════════════════════════════╗');
    console.log('║                    ✅ OPERATION SUCCESSFUL                      ║');
    console.log('╚════════════════════════════════════════════════════════════════╝\n');
    
    console.log('📧 SUPER ADMIN LOGIN CREDENTIALS:');
    console.log('─────────────────────────────────────────────────────────────');
    console.log(`   Email:    ${SUPER_ADMIN.email}`);
    console.log(`   Password: ${SUPER_ADMIN.password}`);
    console.log(`   Role:     ${SUPER_ADMIN.role}`);
    console.log('   Status:   Super Admin (Full Access)\n');

    console.log('🔐 IMPORTANT NOTES:');
    console.log('   • isSuperAdmin flag = true (has full system access)');
    console.log('   • role = CONSULTANT (global role classification)');
    console.log('   • These are TWO SEPARATE things - both are correct');
    console.log('   • Super Admin can access ALL features regardless of role\n');

  } catch (error) {
    console.error('\n❌ ERROR:');
    console.error('─────────────────────────────────────────────────────────────');
    console.error(error.message);
    console.error('\nStack:', error.stack);
    process.exit(1);
  } finally {
    await client.end();
    console.log('📡 Database connection closed\n');
  }
}

resetSuperAdmin().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
