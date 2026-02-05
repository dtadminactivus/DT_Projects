import sequelize from './src/database/config.js';

(async () => {
  try {
    const [results] = await sequelize.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name;
    `);
    console.log('ALL TABLES IN DATABASE:');
    console.log(JSON.stringify(results, null, 2));
  } catch (e) {
    console.error('ERROR:', e.message);
  }
  process.exit(0);
})();
