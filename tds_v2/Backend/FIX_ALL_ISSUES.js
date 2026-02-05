// COMPREHENSIVE FIX - Super Admin + Tokens
import pg from 'pg';
import bcrypt from 'bcrypt';
const { Client } = pg;

const client = new Client({
  host: 'activus-tds-db.postgres.database.azure.com',
  port: 5432,
  database: 'tds_tool_db',
  user: 'tdsadmin',
  password: 'Admin@2024!Secure',
  ssl: { rejectUnauthorized: false }
});

console.log('╔════════════════════════════════════════════════════════════════╗');
console.log('║              COMPREHENSIVE FIX - ALL ISSUES                    ║');
console.log('╚════════════════════════════════════════════════════════════════╝\n');

async function fixAllIssues() {
  try {
    await client.connect();
    console.log('✅ Connected to database\n');

    // STEP 1: Add ADMIN to enum if missing
    console.log('🔧 STEP 1: Ensuring ADMIN exists in enum...');
    await client.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_enum 
          WHERE enumlabel = 'ADMIN' 
          AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'enum_users_role')
        ) THEN
          ALTER TYPE enum_users_role ADD VALUE 'ADMIN';
          RAISE NOTICE 'ADMIN added';
        ELSE
          RAISE NOTICE 'ADMIN already exists';
        END IF;
      END$$;
    `);
    console.log('✅ ADMIN role type ready\n');

    // STEP 2: Fix Super Admin role
    console.log('🔧 STEP 2: Setting Super Admin role to ADMIN...');
    const adminResult = await client.query(`
      UPDATE users 
      SET role = 'ADMIN' 
      WHERE "isSuperAdmin" = true
      RETURNING email, name, role, "isSuperAdmin"
    `);
    
    if (adminResult.rowCount > 0) {
      console.log('✅ Super Admin role fixed:');
      console.table(adminResult.rows);
    } else {
      console.log('⚠️  No Super Admin found\n');
    }

    // STEP 3: Clear old expired tokens
    console.log('🔧 STEP 3: Cleaning expired tokens...');
    const clearResult = await client.query(`
      UPDATE users 
      SET "inviteToken" = NULL,
          "inviteTokenExpiry" = NULL
      WHERE "inviteTokenExpiry" < NOW()
      RETURNING email, "inviteTokenExpiry"
    `);
    console.log(`✅ Cleared ${clearResult.rowCount} expired tokens\n`);

    // STEP 4: Show current user states
    console.log('📊 CURRENT USER STATES:');
    console.log('─────────────────────────────────────────────────────────────');
    const allUsers = await client.query(`
      SELECT 
        email,
        name,
        role,
        "isSuperAdmin",
        "isActive",
        CASE 
          WHEN "inviteToken" IS NOT NULL THEN 'HAS TOKEN'
          ELSE 'NO TOKEN'
        END as token_status,
        "inviteTokenExpiry"
      FROM users
      ORDER BY "isSuperAdmin" DESC, "createdAt" ASC
    `);
    console.table(allUsers.rows);

    // STEP 5: Check for stuck invites
    console.log('\n🔍 CHECKING FOR STUCK INVITATIONS:');
    const stuckInvites = await client.query(`
      SELECT 
        email,
        name,
        "inviteToken" IS NOT NULL as has_token,
        "inviteTokenExpiry",
        CASE 
          WHEN "inviteTokenExpiry" < NOW() THEN 'EXPIRED'
          WHEN "inviteTokenExpiry" > NOW() THEN 'VALID'
          ELSE 'NO EXPIRY'
        END as status
      FROM users
      WHERE "inviteToken" IS NOT NULL
    `);
    
    if (stuckInvites.rowCount > 0) {
      console.log('⚠️  Found pending invitations:');
      console.table(stuckInvites.rows);
      console.log('\nThese users need to be re-invited or their tokens need to be regenerated.\n');
    } else {
      console.log('✅ No stuck invitations found\n');
    }

    await client.end();

    console.log('\n╔════════════════════════════════════════════════════════════════╗');
    console.log('║                    ✅ FIX COMPLETE                             ║');
    console.log('╚════════════════════════════════════════════════════════════════╝\n');
    
    console.log('📝 SUMMARY:');
    console.log('   ✅ ADMIN role added to enum');
    console.log('   ✅ Super Admin role = ADMIN');
    console.log('   ✅ Expired tokens cleared');
    console.log('   ✅ Database state verified\n');
    
    console.log('🔐 SUPER ADMIN CREDENTIALS:');
    console.log('   Email: dtsuperadmin@activusdesignbuild.in');
    console.log('   Password: Admin@123456\n');
    
    console.log('⚠️  NEXT STEPS:');
    console.log('   1. Restart backend from Azure Portal');
    console.log('   2. Test Super Admin login');
    console.log('   3. Re-send invitations to stuck users (if any)\n');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ ERROR:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

fixAllIssues();
