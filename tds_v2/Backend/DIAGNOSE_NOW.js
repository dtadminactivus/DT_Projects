// DIAGNOSE ACTUAL PROBLEMS
import pg from 'pg';
const { Client } = pg;

const client = new Client({
  host: 'activus-tds-db.postgres.database.azure.com',
  port: 5432,
  database: 'tds_tool_db',
  user: 'tdsadmin',
  password: 'Admin@2024!Secure',
  ssl: { rejectUnauthorized: false }
});

console.log('🔍 DIAGNOSING ALL ISSUES...\n');

async function diagnose() {
  try {
    await client.connect();
    
    // 1. Check Super Admin
    console.log('1️⃣  SUPER ADMIN CHECK:');
    console.log('─────────────────────────────────────────');
    const admin = await client.query(`
      SELECT 
        id,
        email,
        name,
        role,
        "isSuperAdmin",
        "isActive",
        password IS NOT NULL as has_password
      FROM users 
      WHERE email = 'dtsuperadmin@activusdesignbuild.in'
    `);
    
    if (admin.rowCount === 0) {
      console.log('❌ SUPER ADMIN NOT FOUND!\n');
    } else {
      const sa = admin.rows[0];
      console.table(admin.rows);
      
      if (sa.role !== 'ADMIN') {
        console.log(`❌ PROBLEM: Role is "${sa.role}", should be "ADMIN"\n`);
      } else {
        console.log('✅ Role is correct (ADMIN)\n');
      }
      
      if (!sa.isSuperAdmin) {
        console.log('❌ PROBLEM: isSuperAdmin is FALSE\n');
      } else {
        console.log('✅ isSuperAdmin flag is TRUE\n');
      }
    }
    
    // 2. Check enum values
    console.log('2️⃣  DATABASE ENUM CHECK:');
    console.log('─────────────────────────────────────────');
    const enums = await client.query(`
      SELECT enumlabel 
      FROM pg_enum 
      WHERE enumtypid = (SELECT oid FROM pg_type WHERE typname = 'enum_users_role')
      ORDER BY enumlabel
    `);
    console.log('Available roles in enum:');
    enums.rows.forEach(r => console.log(`  - ${r.enumlabel}`));
    
    const hasAdmin = enums.rows.some(r => r.enumlabel === 'ADMIN');
    if (hasAdmin) {
      console.log('\n✅ ADMIN exists in enum\n');
    } else {
      console.log('\n❌ PROBLEM: ADMIN missing from enum!\n');
    }
    
    // 3. Check all users with pending invites
    console.log('3️⃣  PENDING INVITATIONS:');
    console.log('─────────────────────────────────────────');
    const invites = await client.query(`
      SELECT 
        email,
        name,
        "inviteToken" IS NOT NULL as has_token,
        "inviteTokenExpiry",
        CASE 
          WHEN "inviteTokenExpiry" < NOW() THEN 'EXPIRED'
          WHEN "inviteTokenExpiry" > NOW() THEN 'VALID'
          WHEN "inviteTokenExpiry" IS NULL THEN 'NO EXPIRY SET'
        END as token_status,
        "createdAt"
      FROM users
      WHERE "inviteToken" IS NOT NULL
      ORDER BY "createdAt" DESC
    `);
    
    if (invites.rowCount === 0) {
      console.log('✅ No pending invitations\n');
    } else {
      console.log(`⚠️  Found ${invites.rowCount} users with pending tokens:`);
      console.table(invites.rows);
      console.log();
    }
    
    // 4. Check all users
    console.log('4️⃣  ALL USERS OVERVIEW:');
    console.log('─────────────────────────────────────────');
    const allUsers = await client.query(`
      SELECT 
        email,
        role,
        "isSuperAdmin",
        "isActive",
        "inviteToken" IS NOT NULL as pending_invite
      FROM users
      ORDER BY "isSuperAdmin" DESC, "createdAt" ASC
    `);
    console.table(allUsers.rows);
    
    await client.end();
    
    console.log('\n╔════════════════════════════════════════════════════════╗');
    console.log('║                 DIAGNOSIS COMPLETE                     ║');
    console.log('╚════════════════════════════════════════════════════════╝\n');
    
  } catch (error) {
    console.error('❌ ERROR:', error.message);
    console.error(error.stack);
  }
}

diagnose();
