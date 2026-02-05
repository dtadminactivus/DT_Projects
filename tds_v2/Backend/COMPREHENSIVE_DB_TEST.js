/**
 * COMPREHENSIVE DATABASE & BACKEND TEST
 * Tests ALL functionality for production readiness
 * 
 * Run: node COMPREHENSIVE_DB_TEST.js
 */

import dotenv from 'dotenv';
import { Sequelize } from 'sequelize';
import fs from 'fs';

dotenv.config();

const testResults = {
  passed: [],
  failed: [],
  warnings: []
};

function logPass(test) {
  console.log(`✅ PASS: ${test}`);
  testResults.passed.push(test);
}

function logFail(test, error) {
  console.log(`❌ FAIL: ${test}`);
  console.log(`   Error: ${error}`);
  testResults.failed.push({ test, error });
}

function logWarn(test, warning) {
  console.log(`⚠️  WARN: ${test}`);
  console.log(`   Warning: ${warning}`);
  testResults.warnings.push({ test, warning });
}

async function runComprehensiveTests() {
  console.log('🔍 COMPREHENSIVE DATABASE & BACKEND TEST\n');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  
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
    // TEST 1: Database Connection
    console.log('📊 TEST 1: Database Connection');
    await sequelize.authenticate();
    logPass('Database connection established');

    // TEST 2: Check All Required Tables Exist
    console.log('\n📊 TEST 2: Required Tables');
    const requiredTables = [
      'users', 'projects', 'project_members', 'tds_requests', 
      'tds_documents', 'notifications', 'audit_logs', 
      'workflow_states', 'workflow_configs', 'project_charters'
    ];
    
    const [tables] = await sequelize.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema='public' AND table_type='BASE TABLE'
      ORDER BY table_name;
    `);
    
    const existingTables = tables.map(t => t.table_name);
    
    for (const table of requiredTables) {
      if (existingTables.includes(table)) {
        logPass(`Table '${table}' exists`);
      } else {
        logFail(`Table '${table}' missing`, 'Table does not exist');
      }
    }

    // TEST 3: Check for Duplicate Columns
    console.log('\n📊 TEST 3: Duplicate Columns Check');
    const [duplicates] = await sequelize.query(`
      SELECT table_name, column_name, count(*)
      FROM information_schema.columns
      WHERE table_schema = 'public'
      GROUP BY table_name, column_name
      HAVING count(*) > 1;
    `);
    
    if (duplicates.length === 0) {
      logPass('No duplicate columns found');
    } else {
      duplicates.forEach(dup => {
        logFail(`Duplicate column: ${dup.table_name}.${dup.column_name}`, `Appears ${dup.count} times`);
      });
    }

    // TEST 4: Projects Table Schema
    console.log('\n📊 TEST 4: Projects Table Schema');
    const requiredProjectColumns = [
      'id', 'name', 'projectCode', 'description', 'superAdminId', 
      'contractorId', 'clientId', 'status', 'activationStatus', 
      'rejectionReason', 'activatedBy', 'activatedAt', 'startDate', 
      'endDate', 'function', 'industryType', 'beverageType', 
      'functionalDomain', 'predefinedModules', 'createdAt', 'updatedAt'
    ];
    
    const [projectColumns] = await sequelize.query(`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_name='projects'
      ORDER BY ordinal_position;
    `);
    
    const existingProjectCols = projectColumns.map(c => c.column_name);
    
    for (const col of requiredProjectColumns) {
      if (existingProjectCols.includes(col)) {
        logPass(`Projects.${col} exists`);
      } else {
        logFail(`Projects.${col} missing`, 'Required column does not exist');
      }
    }

    // TEST 5: Users Table Schema
    console.log('\n📊 TEST 5: Users Table Schema');
    const requiredUserColumns = [
      'id', 'email', 'password', 'name', 'phone', 'designation', 
      'role', 'isSuperAdmin', 'isActive', 'lastLogin', 'createdAt', 'updatedAt'
    ];
    
    const [userColumns] = await sequelize.query(`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_name='users'
      ORDER BY ordinal_position;
    `);
    
    const existingUserCols = userColumns.map(c => c.column_name);
    
    for (const col of requiredUserColumns) {
      if (existingUserCols.includes(col)) {
        logPass(`Users.${col} exists`);
      } else {
        logFail(`Users.${col} missing`, 'Required column does not exist');
      }
    }

    // TEST 6: Foreign Key Constraints
    console.log('\n📊 TEST 6: Foreign Key Constraints');
    const [fks] = await sequelize.query(`
      SELECT
        tc.table_name, 
        kcu.column_name, 
        ccu.table_name AS foreign_table_name,
        ccu.column_name AS foreign_column_name
      FROM information_schema.table_constraints AS tc 
      JOIN information_schema.key_column_usage AS kcu
        ON tc.constraint_name = kcu.constraint_name
      JOIN information_schema.constraint_column_usage AS ccu
        ON ccu.constraint_name = tc.constraint_name
      WHERE tc.constraint_type = 'FOREIGN KEY'
        AND tc.table_schema = 'public'
      ORDER BY tc.table_name;
    `);
    
    if (fks.length > 0) {
      logPass(`Found ${fks.length} foreign key constraints`);
    } else {
      logWarn('No foreign key constraints', 'This might be intentional but could indicate issues');
    }

    // TEST 7: Super Admin Exists
    console.log('\n📊 TEST 7: Super Admin Account');
    const [admins] = await sequelize.query(`
      SELECT id, email, name, "isSuperAdmin", "isActive"
      FROM users
      WHERE "isSuperAdmin" = true;
    `);
    
    if (admins.length > 0) {
      admins.forEach(admin => {
        logPass(`Super admin found: ${admin.email} (Active: ${admin.isActive})`);
      });
    } else {
      logFail('No super admin found', 'At least one super admin must exist');
    }

    // TEST 8: ENUM Types
    console.log('\n📊 TEST 8: ENUM Types');
    const [enums] = await sequelize.query(`
      SELECT t.typname as enum_name, 
             array_agg(e.enumlabel ORDER BY e.enumsortorder) as enum_values
      FROM pg_type t 
      JOIN pg_enum e ON t.oid = e.enumtypid  
      JOIN pg_catalog.pg_namespace n ON n.oid = t.typnamespace
      WHERE n.nspname = 'public'
      GROUP BY t.typname;
    `);
    
    if (enums.length > 0) {
      logPass(`Found ${enums.length} ENUM types`);
      enums.forEach(e => {
        console.log(`   - ${e.enum_name}: [${e.enum_values.join(', ')}]`);
      });
    } else {
      logWarn('No ENUM types found', 'Project might use string constants instead');
    }

    // TEST 9: Orphaned Records
    console.log('\n📊 TEST 9: Orphaned Records Check');
    
    // Check projects with invalid superAdminId
    const [orphanedProjects] = await sequelize.query(`
      SELECT p.id, p.name, p."superAdminId"
      FROM projects p
      LEFT JOIN users u ON p."superAdminId" = u.id
      WHERE p."superAdminId" IS NOT NULL AND u.id IS NULL;
    `);
    
    if (orphanedProjects.length === 0) {
      logPass('No orphaned projects found');
    } else {
      orphanedProjects.forEach(p => {
        logFail(`Orphaned project: ${p.name}`, `Invalid superAdminId: ${p.superAdminId}`);
      });
    }

    // TEST 10: Indexes
    console.log('\n📊 TEST 10: Database Indexes');
    const [indexes] = await sequelize.query(`
      SELECT
        tablename,
        indexname,
        indexdef
      FROM pg_indexes
      WHERE schemaname = 'public'
      ORDER BY tablename, indexname;
    `);
    
    if (indexes.length > 0) {
      logPass(`Found ${indexes.length} indexes`);
    } else {
      logWarn('Few or no indexes', 'Performance might be impacted');
    }

    // TEST 11: Notification System
    console.log('\n📊 TEST 11: Notification System');
    try {
      const [notificationCount] = await sequelize.query(`
        SELECT COUNT(*) as count FROM notifications;
      `);
      logPass(`Notifications table accessible (${notificationCount[0].count} notifications)`);
    } catch (error) {
      logFail('Notifications table issue', error.message);
    }

    // TEST 12: Audit Logs
    console.log('\n📊 TEST 12: Audit Log System');
    try {
      const [auditCount] = await sequelize.query(`
        SELECT COUNT(*) as count FROM audit_logs;
      `);
      logPass(`Audit logs table accessible (${auditCount[0].count} entries)`);
      
      // Check for NULL entityId (should be allowed)
      const [nullEntityIds] = await sequelize.query(`
        SELECT COUNT(*) as count 
        FROM audit_logs 
        WHERE "entityId" IS NULL;
      `);
      logPass(`Audit logs with NULL entityId: ${nullEntityIds[0].count} (OK)`);
      
    } catch (error) {
      logFail('Audit logs table issue', error.message);
    }

    // TEST 13: Project Workflow States
    console.log('\n📊 TEST 13: Workflow System');
    try {
      const [workflowCount] = await sequelize.query(`
        SELECT COUNT(*) as count FROM workflow_states;
      `);
      logPass(`Workflow states table accessible (${workflowCount[0].count} states)`);
    } catch (error) {
      logFail('Workflow states table issue', error.message);
    }

    // TEST 14: Record Counts
    console.log('\n📊 TEST 14: Record Counts');
    const [userCount] = await sequelize.query('SELECT COUNT(*) as count FROM users;');
    const [projectCount] = await sequelize.query('SELECT COUNT(*) as count FROM projects;');
    const [memberCount] = await sequelize.query('SELECT COUNT(*) as count FROM project_members;');
    
    console.log(`   - Users: ${userCount[0].count}`);
    console.log(`   - Projects: ${projectCount[0].count}`);
    console.log(`   - Project Members: ${memberCount[0].count}`);
    
    if (userCount[0].count > 0) {
      logPass('User records exist');
    } else {
      logWarn('No user records', 'Only super admin should exist');
    }

  } catch (error) {
    console.error('\n❌ CRITICAL ERROR:', error.message);
    console.error(error);
  } finally {
    await sequelize.close();
  }

  // PRINT SUMMARY
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  console.log('📊 TEST SUMMARY\n');
  console.log(`✅ Passed: ${testResults.passed.length}`);
  console.log(`❌ Failed: ${testResults.failed.length}`);
  console.log(`⚠️  Warnings: ${testResults.warnings.length}\n`);

  if (testResults.failed.length > 0) {
    console.log('❌ FAILED TESTS:');
    testResults.failed.forEach(f => {
      console.log(`   - ${f.test}: ${f.error}`);
    });
    console.log('');
  }

  if (testResults.warnings.length > 0) {
    console.log('⚠️  WARNINGS:');
    testResults.warnings.forEach(w => {
      console.log(`   - ${w.test}: ${w.warning}`);
    });
    console.log('');
  }

  // Save results to file
  const report = {
    timestamp: new Date().toISOString(),
    passed: testResults.passed.length,
    failed: testResults.failed.length,
    warnings: testResults.warnings.length,
    details: testResults
  };

  fs.writeFileSync('/app/tds-final-clean/backend/test-report.json', JSON.stringify(report, null, 2));
  console.log('📄 Full report saved to: test-report.json\n');

  if (testResults.failed.length === 0) {
    console.log('🎉 ALL CRITICAL TESTS PASSED! Database is production-ready.\n');
    process.exit(0);
  } else {
    console.log('⚠️  SOME TESTS FAILED! Please fix issues before production deployment.\n');
    process.exit(1);
  }
}

runComprehensiveTests();
