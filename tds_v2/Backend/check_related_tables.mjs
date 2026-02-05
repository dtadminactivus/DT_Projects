import sequelize from './src/database/config.js';

(async () => {
  try {
    const [results] = await sequelize.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND (table_name LIKE '%project%' OR table_name LIKE '%member%' OR table_name LIKE '%stakeholder%')
      ORDER BY table_name;
    `);
    console.log('PROJECT/MEMBER/STAKEHOLDER RELATED TABLES:');
    console.log(JSON.stringify(results, null, 2));
  } catch (e) {
    console.error('ERROR:', e.message);
  }
  process.exit(0);
})();
