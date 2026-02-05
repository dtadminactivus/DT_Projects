import sequelize from './src/database/config.js';

console.log('🔧 PRODUCTION SCHEMA FIX - Starting...\n');

(async () => {
  try {
    // Fix TDS Requests table
    console.log('📝 Updating tds_requests table with missing columns...');
    
    await sequelize.query(`
      ALTER TABLE tds_requests 
      ADD COLUMN IF NOT EXISTS "requestNumber" VARCHAR(255),
      ADD COLUMN IF NOT EXISTS "createdBy" UUID,
      ADD COLUMN IF NOT EXISTS "currentAssignedTo" UUID,
      ADD COLUMN IF NOT EXISTS "version" INTEGER DEFAULT 1,
      ADD COLUMN IF NOT EXISTS "contractorSignedAt" TIMESTAMP WITH TIME ZONE,
      ADD COLUMN IF NOT EXISTS "completedAt" TIMESTAMP WITH TIME ZONE,
      ADD COLUMN IF NOT EXISTS "bypassL3" BOOLEAN DEFAULT false,
      ADD COLUMN IF NOT EXISTS "bypassL3SetBy" UUID,
      ADD COLUMN IF NOT EXISTS "bypassL3SetAt" TIMESTAMP WITH TIME ZONE;
    `);
    
    console.log('✅ tds_requests table update completed.');
    
    console.log('\nℹ️ Please test after running this script to ensure functionality is restored as expected.\n');
    
  } catch (error) {
    console.error('❌ ERROR encountered:', error.message);
    console.error(error);
  }
  process.exit(0);
})();
