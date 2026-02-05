/**
 * Database Diagnostic Script
 * Run this on Azure Kudu console to diagnose database issues
 * 
 * Usage: node diagnose-database.js
 */

import dotenv from 'dotenv';
import { Sequelize } from 'sequelize';

dotenv.config();

async function diagnose() {
  console.log('🔍 Starting Database Diagnostics...\n');
  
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
    // Test 1: Database Connection
    console.log('Test 1: Database Connection');
    await sequelize.authenticate();
    console.log('✅ Database connection successful\n');

    // Test 2: Check Tables
    console.log('Test 2: Checking Tables');
    const [tables] = await sequelize.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema='public' AND table_type='BASE TABLE'
      ORDER BY table_name;
    `);
    console.log('📋 Existing tables:');
    tables.forEach(t => console.log(`   - ${t.table_name}`));
    console.log('');

    // Test 3: Check Projects Table Structure
    console.log('Test 3: Projects Table Structure');
    const [projectColumns] = await sequelize.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'projects'
      ORDER BY ordinal_position;
    `);
    console.log('📋 Projects table columns:');
    projectColumns.forEach(col => {
      console.log(`   - ${col.column_name} (${col.data_type}, nullable: ${col.is_nullable})`);
    });
    console.log('');

    // Test 4: Check Users Table Structure
    console.log('Test 4: Users Table Structure');
    const [userColumns] = await sequelize.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'users'
      ORDER BY ordinal_position;
    `);
    console.log('📋 Users table columns:');
    userColumns.forEach(col => {
      console.log(`   - ${col.column_name} (${col.data_type}, nullable: ${col.is_nullable})`);
    });
    console.log('');

    // Test 5: Check for Duplicate Columns
    console.log('Test 5: Checking for Duplicate Columns');
    const [duplicates] = await sequelize.query(`
      SELECT table_name, column_name, count(*)
      FROM information_schema.columns
      WHERE table_schema = 'public'
      GROUP BY table_name, column_name
      HAVING count(*) > 1;
    `);
    
    if (duplicates.length > 0) {
      console.log('❌ FOUND DUPLICATE COLUMNS:');
      duplicates.forEach(dup => {
        console.log(`   - ${dup.table_name}.${dup.column_name} (appears ${dup.count} times)`);
      });
      console.log('\n⚠️  This will cause Sequelize queries to fail!');
    } else {
      console.log('✅ No duplicate columns found\n');
    }

    // Test 6: Check ENUM Types
    console.log('Test 6: Checking ENUM Types');
    const [enums] = await sequelize.query(`
      SELECT t.typname as enum_name, 
             array_agg(e.enumlabel ORDER BY e.enumsortorder) as enum_values
      FROM pg_type t 
      JOIN pg_enum e ON t.oid = e.enumtypid  
      JOIN pg_catalog.pg_namespace n ON n.oid = t.typnamespace
      WHERE n.nspname = 'public'
      GROUP BY t.typname
      ORDER BY t.typname;
    `);
    console.log('📋 ENUM types:');
    enums.forEach(e => {
      console.log(`   - ${e.enum_name}: [${e.enum_values.join(', ')}]`);
    });
    console.log('');

    // Test 7: Check Super Admin
    console.log('Test 7: Checking Super Admin');
    const [admins] = await sequelize.query(`
      SELECT id, email, name, "isSuperAdmin", "isActive"
      FROM users
      WHERE "isSuperAdmin" = true;
    `);
    
    if (admins.length > 0) {
      console.log('✅ Super admin found:');
      admins.forEach(admin => {
        console.log(`   - ${admin.email} (${admin.name}) - Active: ${admin.isActive}`);
      });
    } else {
      console.log('❌ No super admin found!');
    }
    console.log('');

    // Test 8: Count Records
    console.log('Test 8: Record Counts');
    const [userCount] = await sequelize.query('SELECT COUNT(*) as count FROM users;');
    const [projectCount] = await sequelize.query('SELECT COUNT(*) as count FROM projects;');
    const [memberCount] = await sequelize.query('SELECT COUNT(*) as count FROM project_members;');
    
    console.log(`   - Users: ${userCount[0].count}`);
    console.log(`   - Projects: ${projectCount[0].count}`);
    console.log(`   - Project Members: ${memberCount[0].count}`);
    console.log('');

    // Test 9: Check Foreign Key Constraints
    console.log('Test 9: Checking Foreign Key Constraints');
    const [fks] = await sequelize.query(`
      SELECT
        tc.table_name, 
        kcu.column_name, 
        ccu.table_name AS foreign_table_name,
        ccu.column_name AS foreign_column_name
      FROM information_schema.table_constraints AS tc 
      JOIN information_schema.key_column_usage AS kcu
        ON tc.constraint_name = kcu.constraint_name
        AND tc.table_schema = kcu.table_schema
      JOIN information_schema.constraint_column_usage AS ccu
        ON ccu.constraint_name = tc.constraint_name
        AND ccu.table_schema = tc.table_schema
      WHERE tc.constraint_type = 'FOREIGN KEY'
        AND tc.table_schema = 'public'
      ORDER BY tc.table_name, kcu.column_name;
    `);
    
    console.log('📋 Foreign key constraints:');
    const grouped = fks.reduce((acc, fk) => {
      if (!acc[fk.table_name]) acc[fk.table_name] = [];
      acc[fk.table_name].push(fk);
      return acc;
    }, {});
    
    Object.keys(grouped).forEach(table => {
      console.log(`   ${table}:`);
      grouped[table].forEach(fk => {
        console.log(`      - ${fk.column_name} → ${fk.foreign_table_name}.${fk.foreign_column_name}`);
      });
    });
    console.log('');

    console.log('🎉 Diagnostics Complete!\n');
    
    // Provide recommendations
    console.log('📊 RECOMMENDATIONS:');
    if (duplicates.length > 0) {
      console.log('❌ CRITICAL: Fix duplicate columns immediately!');
      console.log('   Run: node fix-database-schema.js');
    }
    if (admins.length === 0) {
      console.log('❌ CRITICAL: Create super admin!');
      console.log('   Run: node create-admin.js');
    }
    if (userCount[0].count === 0) {
      console.log('⚠️  WARNING: No users in database');
    }
    if (projectCount[0].count === 0) {
      console.log('ℹ️  INFO: No projects in database (this is okay for initial setup)');
    }
    
    console.log('');
    await sequelize.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Diagnostic Error:', error.message);
    console.error('\nFull error:', error);
    await sequelize.close();
    process.exit(1);
  }
}

diagnose();
