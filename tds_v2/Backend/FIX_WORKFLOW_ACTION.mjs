import sequelize from './src/database/config.js';

console.log('🔧 Adding action column to workflow_states...\n');

(async () => {
  try {
    // Check current columns
    const [cols] = await sequelize.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'workflow_states'
      ORDER BY column_name;
    `);
    console.log('Current columns:', cols.map(c => c.column_name).join(', '));
    
    // Add action column
    await sequelize.query(`
      ALTER TABLE workflow_states 
      ADD COLUMN IF NOT EXISTS "action" VARCHAR(50),
      ADD COLUMN IF NOT EXISTS "actorId" UUID,
      ADD COLUMN IF NOT EXISTS "actorRole" VARCHAR(50);
    `);
    
    console.log('✅ Missing columns added!');
    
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
