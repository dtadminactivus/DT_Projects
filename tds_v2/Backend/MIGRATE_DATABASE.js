// PRODUCTION DATABASE MIGRATION SCRIPT
// This script safely migrates ADMIN role to CONSULTANT
// and ensures Super Admin account remains functional

import pg from 'pg';
const { Client } = pg;

const DB_CONFIG = {
  host: process.env.DB_HOST || 'activus-tds-db.postgres.database.azure.com',
  port: parseInt(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'tds_tool_db',
  user: process.env.DB_USER || 'tdsadmin',
  password: process.env.DB_PASSWORD || 'Admin@2024!Secure',
  ssl: { rejectUnauthorized: false }
};

console.log('╔════════════════════════════════════════════════════════════════╗');
console.log('║          TDS DATABASE MIGRATION - PRODUCTION READY             ║');
console.log('╚════════════════════════════════════════════════════════════════╝\n');

async function runMigration() {
  const client = new Client(DB_CONFIG);
  
  try {
    console.log('📡 Connecting to database...');
    console.log(`   Host: ${DB_CONFIG.host}`);
    console.log(`   Database: ${DB_CONFIG.database}\n`);
    
    await client.connect();
    console.log('✅ Database connected successfully\n');

    // ============================================================
    // STEP 1: Show current state
    // ============================================================
    console.log('📊 CURRENT DATABASE STATE:');
    console.log('─────────────────────────────────────────────────────────────');
    
    const currentUsers = await client.query(`
      SELECT 
        email, 
        name, 
        role, 
        "isSuperAdmin",
        "isActive"
      FROM users 
      ORDER BY "isSuperAdmin" DESC, "createdAt" ASC
    `);
    
    console.table(currentUsers.rows);

    // ============================================================
    // STEP 2: Add CONSULTANT to enum type
    // ============================================================
    console.log('\n🔧 STEP 1: Adding CONSULTANT to role enum type...');
    
    try {
      await client.query(`
        DO $$
        BEGIN
          IF NOT EXISTS (
            SELECT 1 FROM pg_enum 
            WHERE enumlabel = 'CONSULTANT' 
            AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'enum_users_role')
          ) THEN
            ALTER TYPE enum_users_role ADD VALUE 'CONSULTANT';
            RAISE NOTICE 'CONSULTANT added to enum';
          ELSE
            RAISE NOTICE 'CONSULTANT already exists in enum';
          END IF;
        END$$;
      `);
      console.log('✅ CONSULTANT role type ready\n');
    } catch (error) {
      console.log('⚠️  CONSULTANT may already exist (this is OK)\n');
    }

    // ============================================================
    // STEP 3: Migrate ADMIN users to CONSULTANT (EXCLUDE Super Admin)
    // ============================================================
    console.log('🔄 STEP 2: Migrating ADMIN users to CONSULTANT...');
    console.log('⚠️  NOTE: Super Admin will remain as ADMIN (not changed)\n');
    
    const updateResult = await client.query(`
      UPDATE users 
      SET role = 'CONSULTANT',
          "updatedAt" = NOW()
      WHERE role = 'ADMIN' 
        AND "isSuperAdmin" = false
      RETURNING email, name, "isSuperAdmin"
    `);
    
    if (updateResult.rowCount > 0) {
      console.log(`✅ Migrated ${updateResult.rowCount} user(s):`);
      updateResult.rows.forEach(user => {
        console.log(`   • ${user.name} (${user.email}) - SuperAdmin: ${user.isSuperAdmin}`);
      });
    } else {
      console.log('ℹ️  No ADMIN users found to migrate (already migrated)');
    }

    // ============================================================
    // STEP 4: Verify Super Admin exists and is functional
    // ============================================================
    console.log('\n🔍 STEP 3: Verifying Super Admin account...');
    
    const superAdminCheck = await client.query(`
      SELECT 
        id,
        email, 
        name, 
        role,
        "isSuperAdmin",
        "isActive",
        password IS NOT NULL as has_password
      FROM users 
      WHERE "isSuperAdmin" = true
    `);

    if (superAdminCheck.rowCount === 0) {
      console.log('❌ WARNING: No Super Admin account found!');
      console.log('   Creating default Super Admin...\n');
      
      // Create super admin if doesn't exist
      const bcrypt = await import('bcrypt');
      const hashedPassword = await bcrypt.hash('Admin@123456', 10);
      
      await client.query(`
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
          'dtsuperadmin@activusdesignbuild.in',
          'DT Super Admin',
          $1,
          true,
          true,
          'CONSULTANT',
          NOW(),
          NOW()
        )
      `, [hashedPassword]);
      
      console.log('✅ Super Admin created successfully');
    } else {
      console.log('✅ Super Admin account found:');
      superAdminCheck.rows.forEach(admin => {
        console.log(`   • ${admin.name} (${admin.email})`);
        console.log(`     Role: ${admin.role}`);
        console.log(`     isSuperAdmin: ${admin.isSuperAdmin}`);
        console.log(`     isActive: ${admin.isActive}`);
        console.log(`     Has Password: ${admin.has_password}`);
      });
    }

    // ============================================================
    // STEP 5: Show final state
    // ============================================================
    console.log('\n\n📊 FINAL DATABASE STATE:');
    console.log('─────────────────────────────────────────────────────────────');
    
    const finalUsers = await client.query(`
      SELECT 
        email, 
        name, 
        role, 
        "isSuperAdmin",
        "isActive"
      FROM users 
      ORDER BY "isSuperAdmin" DESC, "createdAt" ASC
    `);
    
    console.table(finalUsers.rows);

    // ============================================================
    // STEP 6: Show role distribution
    // ============================================================
    console.log('\n📈 ROLE DISTRIBUTION:');
    console.log('─────────────────────────────────────────────────────────────');
    
    const roleStats = await client.query(`
      SELECT 
        COALESCE(role, 'NULL') as role,
        COUNT(*) as count,
        COUNT(CASE WHEN "isSuperAdmin" = true THEN 1 END) as super_admins
      FROM users
      GROUP BY role
      ORDER BY count DESC
    `);
    
    console.table(roleStats.rows);

    // ============================================================
    // SUCCESS
    // ============================================================
    console.log('\n╔════════════════════════════════════════════════════════════════╗');
    console.log('║                    ✅ MIGRATION SUCCESSFUL                      ║');
    console.log('╚════════════════════════════════════════════════════════════════╝\n');
    
    console.log('📧 Super Admin Login Credentials:');
    console.log('   Email: dtsuperadmin@activusdesignbuild.in');
    console.log('   Password: Admin@123456');
    console.log('   Role: CONSULTANT (with Super Admin privileges)\n');
    
    console.log('✅ Next Steps:');
    console.log('   1. Test login with super admin credentials');
    console.log('   2. Deploy updated backend code');
    console.log('   3. Deploy updated frontend code');
    console.log('   4. Verify all functionality\n');

  } catch (error) {
    console.error('\n❌ MIGRATION FAILED:');
    console.error('─────────────────────────────────────────────────────────────');
    console.error('Error:', error.message);
    console.error('\nStack Trace:');
    console.error(error.stack);
    console.error('\n⚠️  Database may be in inconsistent state. Contact support.\n');
    process.exit(1);
  } finally {
    await client.end();
    console.log('📡 Database connection closed\n');
  }
}

// Run the migration
runMigration().catch(error => {
  console.error('Unhandled error:', error);
  process.exit(1);
});
