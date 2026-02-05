import sequelize from './src/database/config.js';
import { User } from './src/models/index.js';
import dotenv from 'dotenv';

dotenv.config();

async function fixSuperAdminEmail() {
  try {
    console.log('🔧 Fixing Super Admin email...');
    
    await sequelize.authenticate();
    console.log('✅ Database connected');

    // Find the existing super admin
    const existingSuperAdmin = await User.findOne({
      where: { isSuperAdmin: true }
    });

    if (existingSuperAdmin) {
      console.log(`📧 Current Super Admin email: ${existingSuperAdmin.email}`);
      
      // Update to the correct email
      existingSuperAdmin.email = 'dtsuperadmin@activusdesignbuild.in';
      existingSuperAdmin.name = 'DT Super Admin';
      existingSuperAdmin.isActive = true;
      
      await existingSuperAdmin.save();
      
      console.log('✅ Super Admin email updated successfully');
      console.log('   New Email: dtsuperadmin@activusdesignbuild.in');
      console.log('   Password: Admin@123456');
    } else {
      console.log('⚠️  No existing super admin found');
      console.log('🌱 Creating new super admin...');
      
      await User.create({
        email: 'dtsuperadmin@activusdesignbuild.in',
        name: 'DT Super Admin',
        password: 'Admin@123456',
        isSuperAdmin: true,
        isActive: true
      });
      
      console.log('✅ Super Admin created successfully');
      console.log('   Email: dtsuperadmin@activusdesignbuild.in');
      console.log('   Password: Admin@123456');
    }

    console.log('\n🎉 Fix completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Fix failed:', error);
    process.exit(1);
  }
}

fixSuperAdminEmail();
