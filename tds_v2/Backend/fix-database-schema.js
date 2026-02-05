/**
 * Database Schema Fix Script
 * Fixes common issues: duplicate columns, broken ENUMs, etc.
 * 
 * ⚠️ WARNING: This script modifies your database!
 * ⚠️ BACKUP YOUR DATABASE BEFORE RUNNING!
 * 
 * Usage: node fix-database-schema.js
 */

import dotenv from 'dotenv';
import { Sequelize } from 'sequelize';
import readline from 'readline';

dotenv.config();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function fixDatabase() {
  console.log('🔧 Database Schema Fix Script\n');
  console.log('⚠️  WARNING: This script will modify your database!');
  console.log('⚠️  Make sure you have a backup before proceeding.\n');
  
  const confirm = await question('Type "YES" to continue: ');
  
  if (confirm !== 'YES') {
    console.log('❌ Aborted');
    rl.close();
    process.exit(0);
  }
  
  console.log('\n🚀 Starting fixes...\n');
  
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
      logging: console.log
    }
  );

  try {
    await sequelize.authenticate();
    console.log('✅ Connected to database\n');

    // Fix 1: Check and fix duplicate columns in projects table
    console.log('Fix 1: Checking for duplicate columns in projects table...');
    const [duplicatesInProjects] = await sequelize.query(`
      SELECT column_name, count(*)
      FROM information_schema.columns
      WHERE table_name = 'projects'
      GROUP BY column_name
      HAVING count(*) > 1;
    `);
    
    if (duplicatesInProjects.length > 0) {
      console.log('❌ Found duplicate columns in projects table:');
      duplicatesInProjects.forEach(dup => {
        console.log(`   - ${dup.column_name}`);
      });
      
      console.log('\n🔧 Fixing: Dropping duplicate columns...');
      
      // Get all column positions
      for (const dup of duplicatesInProjects) {
        const [columns] = await sequelize.query(`
          SELECT column_name, ordinal_position
          FROM information_schema.columns
          WHERE table_name = 'projects' AND column_name = '${dup.column_name}'
          ORDER BY ordinal_position;
        `);
        
        // Keep the first one, drop the rest
        if (columns.length > 1) {
          console.log(`   Keeping column at position ${columns[0].ordinal_position}, dropping others...`);
          // Unfortunately, PostgreSQL doesn't allow dropping by position easily
          // We need to recreate the column with correct definition
          console.log(`   ⚠️  Manual fix needed for: ${dup.column_name}`);
        }
      }
    } else {
      console.log('✅ No duplicate columns in projects table\n');
    }

    // Fix 2: Ensure activation_status_enum exists correctly
    console.log('Fix 2: Checking activation_status_enum type...');
    const [activationEnums] = await sequelize.query(`
      SELECT enumlabel 
      FROM pg_enum 
      WHERE enumtypid = 'activation_status_enum'::regtype
      ORDER BY enumsortorder;
    `);
    
    if (activationEnums.length === 0) {
      console.log('Creating activation_status_enum...');
      await sequelize.query(`
        CREATE TYPE activation_status_enum AS ENUM ('pending', 'approved', 'rejected');
      `);
      console.log('✅ Created activation_status_enum\n');
    } else {
      console.log('✅ activation_status_enum exists\n');
    }

    // Fix 3: Ensure User.role ENUM is correct
    console.log('Fix 3: Checking users role enum...');
    try {
      const [roleEnums] = await sequelize.query(`
        SELECT enumlabel 
        FROM pg_enum 
        WHERE enumtypid = (
          SELECT oid FROM pg_type WHERE typname = 'enum_users_role'
        )
        ORDER BY enumsortorder;
      `);
      
      if (roleEnums.length > 0) {
        console.log('✅ User role enum exists');
        console.log(`   Values: ${roleEnums.map(e => e.enumlabel).join(', ')}\n`);
      }
    } catch (error) {
      console.log('⚠️  User role enum might need recreation\n');
    }

    // Fix 4: Sync Projects table to match model
    console.log('Fix 4: Checking if projects table matches expected schema...');
    const expectedColumns = [
      'id', 'name', 'projectCode', 'description', 'superAdminId', 
      'contractorId', 'clientId', 'status', 'activationStatus', 
      'rejectionReason', 'activatedBy', 'activatedAt', 'startDate', 
      'endDate', 'function', 'industryType', 'beverageType', 
      'functionalDomain', 'predefinedModules', 'createdAt', 'updatedAt'
    ];
    
    const [existingColumns] = await sequelize.query(`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_name = 'projects'
      ORDER BY ordinal_position;
    `);
    
    const existingColNames = existingColumns.map(c => c.column_name);
    const missingColumns = expectedColumns.filter(col => !existingColNames.includes(col));
    
    if (missingColumns.length > 0) {
      console.log('⚠️  Missing columns in projects table:');
      missingColumns.forEach(col => console.log(`   - ${col}`));
      console.log('\n   Run migrations to add missing columns: node src/run-migrations.js\n');
    } else {
      console.log('✅ All expected columns exist\n');
    }

    // Fix 5: Check for orphaned records
    console.log('Fix 5: Checking for orphaned records...');
    
    // Check projects with invalid superAdminId
    const [orphanedProjects] = await sequelize.query(`
      SELECT p.id, p.name, p."superAdminId"
      FROM projects p
      LEFT JOIN users u ON p."superAdminId" = u.id
      WHERE u.id IS NULL;
    `);
    
    if (orphanedProjects.length > 0) {
      console.log('⚠️  Found projects with invalid superAdminId:');
      orphanedProjects.forEach(p => console.log(`   - ${p.name} (ID: ${p.id})`));
      console.log('   These might cause query failures.\n');
    } else {
      console.log('✅ No orphaned projects\n');
    }

    // Check project_members with invalid userId or projectId
    const [orphanedMembers] = await sequelize.query(`
      SELECT pm.id, pm."userId", pm."projectId"
      FROM project_members pm
      LEFT JOIN users u ON pm."userId" = u.id
      LEFT JOIN projects p ON pm."projectId" = p.id
      WHERE u.id IS NULL OR p.id IS NULL;
    `);
    
    if (orphanedMembers.length > 0) {
      console.log('⚠️  Found orphaned project members:');
      orphanedMembers.forEach(m => console.log(`   - Member ID: ${m.id}`));
      console.log('   These might cause query failures.\n');
    } else {
      console.log('✅ No orphaned project members\n');
    }

    console.log('🎉 Fix Script Complete!\n');
    console.log('📝 NEXT STEPS:');
    console.log('1. Run migrations: node src/run-migrations.js');
    console.log('2. Test APIs: curl https://activus-tds-backend.azurewebsites.net/health');
    console.log('3. Test login and dashboard\n');
    
    await sequelize.close();
    rl.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Fix Error:', error.message);
    console.error('\nFull error:', error);
    await sequelize.close();
    rl.close();
    process.exit(1);
  }
}

fixDatabase();
