/**
 * Create Super Admin Script
 * Creates or updates the super admin user
 * 
 * Usage: node create-admin.js
 */

import dotenv from 'dotenv';
import sequelize from './src/database/config.js';
import { User } from './src/models/index.js';
import bcrypt from 'bcrypt';

dotenv.config();

async function createAdmin() {
  console.log('🔐 Creating/Updating Super Admin...\n');
  
  try {
    // Connect to database
    await sequelize.authenticate();
    console.log('✅ Connected to database\n');

    // Get credentials from environment
    const email = process.env.SUPER_ADMIN_EMAIL || 'dtsuperadmin@activusdesignbuild.in';
    const name = process.env.SUPER_ADMIN_NAME || 'DT Super Admin';
    const password = process.env.SUPER_ADMIN_PASSWORD || 'Admin@123456';

    console.log(`📝 Using credentials:`);
    console.log(`   Email: ${email}`);
    console.log(`   Name: ${name}`);
    console.log(`   Password: ${password.replace(/./g, '*')}\n`);

    // Check if user exists
    let user = await User.findOne({ where: { email } });
    
    if (user) {
      // Update existing user - directly update password in DB to avoid double hashing
      const hashedPassword = await bcrypt.hash(password, 10);
      await sequelize.query(
        `UPDATE users SET password = :password, "isSuperAdmin" = true, "isActive" = true, name = :name WHERE email = :email`,
        { replacements: { password: hashedPassword, name, email } }
      );
      user = await User.findOne({ where: { email } });
      console.log('✅ Super admin updated successfully!\n');
    } else {
      // Create new user - let the model hook hash the password
      user = await User.create({
        email,
        name,
        password, // Model hook will hash this
        isSuperAdmin: true,
        isActive: true,
        role: 'CONSULTANT'
      });
      console.log('✅ Super admin created successfully!\n');
    }

    // Display user info
    console.log('👤 Super Admin Details:');
    console.log(`   ID: ${user.id}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Name: ${user.name}`);
    console.log(`   Is Super Admin: ${user.isSuperAdmin}`);
    console.log(`   Is Active: ${user.isActive}`);
    console.log(`   Created At: ${user.createdAt}`);
    console.log('');

    // Test login
    console.log('🧪 Testing password...');
    const isValid = await user.validatePassword(password);
    
    if (isValid) {
      console.log('✅ Password validation successful!\n');
    } else {
      console.log('❌ Password validation failed!\n');
      console.log('   This might indicate an issue with password hashing.');
      console.log('   Try running this script again.\n');
    }

    console.log('🎉 Done!\n');
    console.log('You can now login with:');
    console.log(`   Email: ${email}`);
    console.log(`   Password: ${password}\n`);

    await sequelize.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('\nFull error:', error);
    
    await sequelize.close();
    process.exit(1);
  }
}

createAdmin();
