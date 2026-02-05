/**
 * Add Missing predefinedModules Column
 * 
 * Error: column Project.predefinedModules does not exist
 * 
 * Run: node add-missing-column.js
 */

import dotenv from 'dotenv';
import { Sequelize } from 'sequelize';

dotenv.config();

async function addMissingColumn() {
  console.log('🔧 Adding Missing predefinedModules Column...\n');
  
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

    // Check if column exists
    console.log('Checking if predefinedModules column exists...');
    const [columns] = await sequelize.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name='projects' AND column_name='predefinedModules';
    `);

    if (columns.length > 0) {
      console.log('✅ Column already exists!\n');
    } else {
      console.log('❌ Column does NOT exist. Adding it now...\n');
      
      // Add the column
      await sequelize.query(`
        ALTER TABLE projects 
        ADD COLUMN "predefinedModules" JSONB DEFAULT '[]';
      `);
      
      console.log('✅ Column "predefinedModules" added successfully!\n');
    }

    // Also check functionalDomain column
    console.log('Checking if functionalDomain column exists...');
    const [functionalDomainCols] = await sequelize.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name='projects' AND column_name='functionalDomain';
    `);

    if (functionalDomainCols.length === 0) {
      console.log('❌ functionalDomain column missing. Adding it...\n');
      await sequelize.query(`
        ALTER TABLE projects 
        ADD COLUMN "functionalDomain" JSONB DEFAULT '[]';
      `);
      console.log('✅ Column "functionalDomain" added successfully!\n');
    } else {
      console.log('✅ functionalDomain column already exists!\n');
    }

    // Verify by listing all columns
    console.log('📋 Current projects table columns:');
    const [allColumns] = await sequelize.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name='projects' 
      ORDER BY ordinal_position;
    `);
    
    allColumns.forEach(col => {
      console.log(`   - ${col.column_name} (${col.data_type})`);
    });

    console.log('\n🎉 Done! Please restart the backend service.\n');
    await sequelize.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('\nFull error:', error);
    await sequelize.close();
    process.exit(1);
  }
}

addMissingColumn();
