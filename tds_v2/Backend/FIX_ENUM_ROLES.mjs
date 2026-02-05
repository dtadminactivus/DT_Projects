import sequelize from './src/database/config.js';

console.log('🔧 Adding new stakeholder roles to enum...\n');

(async () => {
  try {
    const newRoles = [
      'CL_L1', 'CL_L2', 'CL_L3',  // Client roles
      'CS_L1', 'CS_L2', 'CS_L3',  // Consultant roles
      'CR_L1', 'CR_L2', 'CR_L3'   // Contractor roles
    ];
    
    for (const role of newRoles) {
      try {
        await sequelize.query(`
          ALTER TYPE enum_project_members_role ADD VALUE IF NOT EXISTS '${role}';
        `);
        console.log(`✅ Added role: ${role}`);
      } catch (error) {
        if (error.message.includes('already exists')) {
          console.log(`⏭️  Role already exists: ${role}`);
        } else {
          console.error(`❌ Failed to add ${role}:`, error.message);
        }
      }
    }
    
    console.log('\n🎉 Enum update process complete.');
    
    // Verify
    const [enums] = await sequelize.query(`
      SELECT enumlabel 
      FROM pg_type t 
      JOIN pg_enum e ON t.oid = e.enumtypid  
      WHERE t.typname = 'enum_project_members_role'
      ORDER BY e.enumsortorder;
    `);
    
    console.log('\n📋 Current roles in enum:');
    enums.forEach(e => console.log(`  - ${e.enumlabel}`));
    
  } catch (error) {
    console.error('❌ ERROR:', error.message);
  }
  process.exit(0);
})();
