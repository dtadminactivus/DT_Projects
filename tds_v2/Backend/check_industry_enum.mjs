import sequelize from './src/database/config.js';

(async () => {
  console.log('Checking industry_type_enum values...\n');
  
  const [enums] = await sequelize.query(`
    SELECT enumlabel 
    FROM pg_type t 
    JOIN pg_enum e ON t.oid = e.enumtypid  
    WHERE t.typname = 'industry_type_enum'
    ORDER BY e.enumsortorder;
  `);
  
  console.log('Allowed industryType values:');
  enums.forEach(e => console.log(`  - ${e.enumlabel}`));
  
  console.log('\n=== Checking Project model definition ===');
  const { Project } = await import('./src/models/index.js');
  const industryTypeField = Project.rawAttributes.industryType;
  
  if (industryTypeField.values) {
    console.log('\nModel expects these values:');
    industryTypeField.values.forEach(v => console.log(`  - ${v}`));
  }
  
  process.exit(0);
})();
