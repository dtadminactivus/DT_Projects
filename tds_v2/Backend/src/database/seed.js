import sequelize from './config.js';
import { User } from '../models/index.js';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';

dotenv.config();

async function seed() {
  try {
    console.log('🌱 Starting database seeding...');

    // Check if super admin already exists
    const existingSuperAdmin = await User.findOne({
      where: { isSuperAdmin: true }
    });

    if (existingSuperAdmin) {
      console.log('✅ Super Admin already exists');
      console.log(`   Email: ${existingSuperAdmin.email}`);
      return;
    }

    // Create super admin
    const superAdminEmail = process.env.SUPER_ADMIN_EMAIL || 'dtsuperadmin@activusdesignbuild.in';
    const superAdminName = process.env.SUPER_ADMIN_NAME || 'DT Super Admin';
    const superAdminPassword = process.env.SUPER_ADMIN_PASSWORD || 'Admin@123456';

    const superAdmin = await User.create({
      email: superAdminEmail,
      name: superAdminName,
      password: superAdminPassword,
      isSuperAdmin: true,
      isActive: true
    });

    console.log('✅ Super Admin created successfully');
    console.log(`   Email: ${superAdminEmail}`);
    console.log(`   Password: ${superAdminPassword}`);
    console.log('   ⚠️  IMPORTANT: Change this password immediately after first login!');

    console.log('\n🎉 Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seed();