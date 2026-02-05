import sequelize from './src/database/config.js';

(async () => {
  const [enums] = await sequelize.query(`
    SELECT 
      t.typname,
      e.enumlabel
    FROM 
      pg_type t 
      JOIN pg_enum e ON t.oid = e.enumtypid  
    WHERE 
      t.typname = 'enum_project_members_role'
    ORDER BY e.enumsortorder;
  `);
  
  console.log('Current ENUM values for project_members.role:');
  enums.forEach(e => console.log(`  - ${e.enumlabel}`));
  
  process.exit(0);
})();
