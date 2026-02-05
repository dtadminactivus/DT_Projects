import sequelize from './src/database/config.js';

(async () => {
  console.log('Checking industryType column...\n');
  
  const [cols] = await sequelize.query(`
    SELECT column_name, data_type, udt_name
    FROM information_schema.columns 
    WHERE table_name = 'projects' AND column_name = 'industryType';
  `);
  
  if (cols.length === 0) {
    console.log('❌ industryType column does NOT exist');
  } else {
    console.log('✅ industryType exists:');
    console.log(`   Type: ${cols[0].data_type}`);
    console.log(`   UDT: ${cols[0].udt_name}`);
    
    // If it's an enum, check values
    if (cols[0].udt_name.startsWith('enum_')) {
      const [enums] = await sequelize.query(`
        SELECT enumlabel 
        FROM pg_type t 
        JOIN pg_enum e ON t.oid = e.enumtypid  
        WHERE t.typname = '${cols[0].udt_name}'
        ORDER BY e.enumsortorder;
      `);
      console.log('\n   Allowed enum values:');
      enums.forEach(e => console.log(`     - ${e.enumlabel}`));
    }
  }
  
  // Check Project model definition
  console.log('\n=== Checking Project model ===');
  const { Project } = await import('./src/models/index.js');
  const attrs = Project.rawAttributes;
  
  if (attrs.industryType) {
    console.log('✅ Model has industryType field');
    console.log('   Type:', attrs.industryType.type.key);
  } else {
    console.log('❌ Model MISSING industryType field');
  }
  
  process.exit(0);
})();
