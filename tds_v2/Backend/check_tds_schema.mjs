import sequelize from './src/database/config.js';
import { TDSRequest } from './src/models/index.js';

(async () => {
  console.log('=== TDS_REQUESTS TABLE SCHEMA ===\n');
  
  const [cols] = await sequelize.query(`
    SELECT column_name, data_type 
    FROM information_schema.columns 
    WHERE table_name = 'tds_requests'
    ORDER BY column_name;
  `);
  
  console.log('Database columns:');
  cols.forEach(c => console.log(`  - ${c.column_name} (${c.data_type})`));
  
  console.log('\n=== TDSRequest MODEL ===');
  console.log('Model attributes:', Object.keys(TDSRequest.rawAttributes).join(', '));
  
  process.exit(0);
})();
