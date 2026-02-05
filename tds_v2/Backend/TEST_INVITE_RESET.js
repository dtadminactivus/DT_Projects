// TEST INVITE AND RESET PASSWORD FLOWS
import pg from 'pg';
import crypto from 'crypto';
const { Client } = pg;

const client = new Client({
  host: 'activus-tds-db.postgres.database.azure.com',
  port: 5432,
  database: 'tds_tool_db',
  user: 'tdsadmin',
  password: 'Admin@2024!Secure',
  ssl: { rejectUnauthorized: false }
});

const FRONTEND_URL = 'https://activus-tds-frontend.azurewebsites.net';

console.log('╔════════════════════════════════════════════════════════════════╗');
console.log('║         TEST INVITE & RESET PASSWORD FUNCTIONALITY             ║');
console.log('╚════════════════════════════════════════════════════════════════╝\n');

async function testInviteReset() {
  try {
    await client.connect();
    console.log('✅ Connected to database\n');

    // Test 1: Check existing invite tokens
    console.log('📧 TEST 1: Checking Existing Invite Tokens');
    console.log('─────────────────────────────────────────');
    const existingInvites = await client.query(`
      SELECT 
        email,
        name,
        "inviteToken",
        "inviteTokenExpiry",
        CASE 
          WHEN "inviteTokenExpiry" < NOW() THEN 'EXPIRED ❌'
          WHEN "inviteTokenExpiry" > NOW() THEN 'VALID ✅'
          ELSE 'NO EXPIRY'
        END as status,
        "createdAt"
      FROM users
      WHERE "inviteToken" IS NOT NULL
      ORDER BY "createdAt" DESC
    `);
    
    if (existingInvites.rowCount > 0) {
      console.table(existingInvites.rows);
      
      // Show the actual links
      console.log('\n📌 Invite Links:');
      existingInvites.rows.forEach(user => {
        const link = `${FRONTEND_URL}/accept-invite?token=${user.inviteToken}`;
        console.log(`\n${user.email}:`);
        console.log(`  Status: ${user.status}`);
        console.log(`  Link: ${link}`);
      });
    } else {
      console.log('No pending invitations found\n');
    }

    // Test 2: Check password reset tokens
    console.log('\n\n🔐 TEST 2: Checking Password Reset Tokens');
    console.log('─────────────────────────────────────────');
    const resetTokens = await client.query(`
      SELECT 
        email,
        name,
        "resetToken",
        "resetTokenExpiry",
        CASE 
          WHEN "resetTokenExpiry" < NOW() THEN 'EXPIRED ❌'
          WHEN "resetTokenExpiry" > NOW() THEN 'VALID ✅'
          ELSE 'NO EXPIRY'
        END as status
      FROM users
      WHERE "resetToken" IS NOT NULL
      ORDER BY "resetTokenExpiry" DESC
    `);
    
    if (resetTokens.rowCount > 0) {
      console.table(resetTokens.rows);
      
      console.log('\n📌 Reset Password Links:');
      resetTokens.rows.forEach(user => {
        const link = `${FRONTEND_URL}/reset-password?token=${user.resetToken}`;
        console.log(`\n${user.email}:`);
        console.log(`  Status: ${user.status}`);
        console.log(`  Link: ${link}`);
      });
    } else {
      console.log('No password reset tokens found\n');
    }

    // Test 3: Create a test invite token
    console.log('\n\n🧪 TEST 3: Creating Test Invite Token');
    console.log('─────────────────────────────────────────');
    const testEmail = 'test-invite@example.com';
    
    // Delete test user if exists
    await client.query(`DELETE FROM users WHERE email = $1`, [testEmail]);
    
    // Create test user with invite token
    const testToken = crypto.randomBytes(32).toString('hex');
    const expiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    
    await client.query(`
      INSERT INTO users (
        id,
        email,
        name,
        "inviteToken",
        "inviteTokenExpiry",
        "isActive",
        "createdAt",
        "updatedAt"
      ) VALUES (
        gen_random_uuid(),
        $1,
        'Test User',
        $2,
        $3,
        false,
        NOW(),
        NOW()
      )
    `, [testEmail, testToken, expiry]);
    
    const testLink = `${FRONTEND_URL}/accept-invite?token=${testToken}`;
    console.log('✅ Test invite created');
    console.log(`\nTest Email: ${testEmail}`);
    console.log(`Test Token: ${testToken}`);
    console.log(`Expires: ${expiry.toISOString()}`);
    console.log(`\nTest Link:\n${testLink}`);
    console.log('\n📝 Try opening this link in your browser to test\n');

    // Test 4: Validate token format
    console.log('\n🔍 TEST 4: Token Validation Check');
    console.log('─────────────────────────────────────────');
    const allTokens = await client.query(`
      SELECT 
        email,
        LENGTH("inviteToken") as token_length,
        "inviteToken" ~ '^[a-f0-9]{64}$' as valid_format
      FROM users
      WHERE "inviteToken" IS NOT NULL
    `);
    
    if (allTokens.rowCount > 0) {
      console.table(allTokens.rows);
      
      const invalidTokens = allTokens.rows.filter(r => !r.valid_format || r.token_length !== 64);
      if (invalidTokens.length > 0) {
        console.log('\n⚠️  WARNING: Some tokens have invalid format!');
      } else {
        console.log('\n✅ All tokens have valid format\n');
      }
    }

    await client.end();

    console.log('\n╔════════════════════════════════════════════════════════════════╗');
    console.log('║                    ✅ TEST COMPLETE                            ║');
    console.log('╚════════════════════════════════════════════════════════════════╝\n');
    
    console.log('📝 SUMMARY:');
    console.log(`   - Pending invites: ${existingInvites.rowCount}`);
    console.log(`   - Password reset tokens: ${resetTokens.rowCount}`);
    console.log(`   - Test invite created: ${testEmail}\n`);
    
    console.log('🔧 NEXT STEPS:');
    console.log('   1. Check if backend is running');
    console.log('   2. Check if frontend is running');
    console.log('   3. Test the generated invite link above');
    console.log('   4. Check browser console for errors\n');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ ERROR:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

testInviteReset();
