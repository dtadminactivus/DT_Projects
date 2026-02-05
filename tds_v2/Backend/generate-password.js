import bcrypt from 'bcrypt';

// Generate password hash for Super Admin
// Usage: node generate-password.js "YourNewPassword"

const password = process.argv[2] || 'Admin@123456';

async function generateHash() {
  try {
    console.log('🔐 Generating password hash...');
    console.log('📝 Password:', password);
    
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);
    
    console.log('\n✅ Password Hash Generated:');
    console.log(hash);
    
    console.log('\n📋 Use this hash in your SQL script:');
    console.log(`'${hash}'`);
    
    console.log('\n🔍 Verification:');
    const isMatch = await bcrypt.compare(password, hash);
    console.log('Hash matches password:', isMatch ? '✅ YES' : '❌ NO');
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

generateHash();
