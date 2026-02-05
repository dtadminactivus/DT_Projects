import sequelize from './src/database/config.js';

console.log('🔧 Making currentStage nullable...\n');

(async () => {
  try {
    await sequelize.query(`
      ALTER TABLE workflow_states 
      ALTER COLUMN "currentStage" DROP NOT NULL,
      ALTER COLUMN "currentStatus" DROP NOT NULL;
    `);
    
    console.log('✅ currentStage and currentStatus are now nullable!');
    
  } catch (error) {
    console.error('❌ ERROR:', error.message);
  }
  process.exit(0);
})();
