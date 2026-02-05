import sequelize from './src/database/config.js';

console.log('🔧 Fixing workflow_states table schema...\n');

(async () => {
  try {
    // Check current columns
    console.log('Current columns in workflow_states:');
    const [cols] = await sequelize.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'workflow_states'
      ORDER BY column_name;
    `);
    console.log(cols.map(c => c.column_name).join(', '));
    
    // Add missing columns
    console.log('\n📝 Adding missing columns...');
    
    await sequelize.query(`
      ALTER TABLE workflow_states 
      ADD COLUMN IF NOT EXISTS "fromStatus" VARCHAR(255),
      ADD COLUMN IF NOT EXISTS "toStatus" VARCHAR(255),
      ADD COLUMN IF NOT EXISTS "fromRole" VARCHAR(255),
      ADD COLUMN IF NOT EXISTS "toRole" VARCHAR(255),
      ADD COLUMN IF NOT EXISTS "comment" TEXT,
      ADD COLUMN IF NOT EXISTS "metadata" JSONB;
    `);
    
    console.log('✅ workflow_states table updated successfully!');
    
    // Verify
    const [newCols] = await sequelize.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'workflow_states'
      ORDER BY column_name;
    `);
    console.log('\nUpdated columns:', newCols.map(c => c.column_name).join(', '));
    
  } catch (error) {
    console.error('❌ ERROR:', error.message);
  }
  process.exit(0);
})();
