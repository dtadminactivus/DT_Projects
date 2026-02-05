import sequelize from './src/database/config.js';

(async () => {
  console.log('🔍 COMPREHENSIVE DATABASE SCHEMA CHECK\n');
  
  try {
    // Check users table
    console.log('=== USERS TABLE ===');
    const [userCols] = await sequelize.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'users' 
      ORDER BY column_name;
    `);
    console.log('Existing columns:', userCols.map(c => c.column_name).join(', '));
    
    // Check tds_requests table
    console.log('\n=== TDS_REQUESTS TABLE ===');
    const [tdsCols] = await sequelize.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'tds_requests' 
      ORDER BY column_name;
    `);
    console.log('Existing columns:', tdsCols.map(c => c.column_name).join(', '));
    
    // Check project_members table
    console.log('\n=== PROJECT_MEMBERS TABLE ===');
    const [memberCols] = await sequelize.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'project_members' 
      ORDER BY column_name;
    `);
    console.log('Existing columns:', memberCols.map(c => c.column_name).join(', '));
    
  } catch (error) {
    console.error('❌ ERROR:', error.message);
  }
  process.exit(0);
})();
