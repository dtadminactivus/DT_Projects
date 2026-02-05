import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';

dotenv.config();

async function fixDatabaseAndAdmin() {
  console.log('🔧 Starting database fix and admin setup...');
  
  const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
      host: process.env.DB_HOST,
      port: process.env.DB_PORT || 5432,
      dialect: 'postgres',
      dialectOptions: {
        ssl: process.env.DB_SSL === 'true' ? {
          require: true,
          rejectUnauthorized: false
        } : false
      },
      logging: false
    }
  );

  try {
    await sequelize.authenticate();
    console.log('✅ Database connected');

    // Step 1: Add missing columns if they don't exist
    console.log('🔧 Checking and adding missing columns...');
    
    // Check and add phone column
    try {
      await sequelize.query(`
        ALTER TABLE users ADD COLUMN IF NOT EXISTS phone VARCHAR(255);
      `);
      console.log('✅ Phone column added/verified');
    } catch (err) {
      console.log('⚠️  Phone column: ', err.message);
    }

    // Check and add designation column
    try {
      await sequelize.query(`
        ALTER TABLE users ADD COLUMN IF NOT EXISTS designation VARCHAR(255);
      `);
      console.log('✅ Designation column added/verified');
    } catch (err) {
      console.log('⚠️  Designation column: ', err.message);
    }

    // Step 2: Check if super admin exists
    console.log('🔧 Checking for super admin user...');
    
    const [users] = await sequelize.query(`
      SELECT id, email, "isSuperAdmin" FROM users WHERE "isSuperAdmin" = true LIMIT 1;
    `);

    if (users.length > 0) {
      // Update existing super admin
      console.log(`📧 Found super admin with email: ${users[0].email}`);
      console.log('🔄 Updating to correct email...');
      
      const hashedPassword = await bcrypt.hash('Admin@123456', 10);
      
      await sequelize.query(`
        UPDATE users 
        SET email = 'dtsuperadmin@activusdesignbuild.in',
            name = 'DT Super Admin',
            password = :password,
            "isActive" = true
        WHERE "isSuperAdmin" = true;
      `, {
        replacements: { password: hashedPassword }
      });
      
      console.log('✅ Super Admin updated successfully');
    } else {
      // Create new super admin
      console.log('🌱 No super admin found. Creating new one...');
      
      const hashedPassword = await bcrypt.hash('Admin@123456', 10);
      const id = require('uuid').v4();
      
      await sequelize.query(`
        INSERT INTO users (id, email, name, password, "isSuperAdmin", "isActive", "createdAt", "updatedAt")
        VALUES (:id, 'dtsuperadmin@activusdesignbuild.in', 'DT Super Admin', :password, true, true, NOW(), NOW());
      `, {
        replacements: { id, password: hashedPassword }
      });
      
      console.log('✅ Super Admin created successfully');
    }

    console.log('\n🎉 Fix completed successfully!');
    console.log('📧 Email: dtsuperadmin@activusdesignbuild.in');
    console.log('🔑 Password: Admin@123456');
    console.log('\n⚠️  IMPORTANT: Change this password after first login!');

    await sequelize.close();
    process.exit(0);

  } catch (error) {
    console.error('❌ Fix failed:', error.message);
    console.error('\nFull error:', error);
    await sequelize.close();
    process.exit(1);
  }
}

fixDatabaseAndAdmin();
