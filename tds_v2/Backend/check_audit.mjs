import { AuditLog } from './src/models/index.js';

(async () => {
  try {
    const logs = await AuditLog.findAll({
      where: { projectId: 'd8fa4aba-20f6-4c27-9d33-dbcee6ae9ba3' },
      order: [['createdAt', 'ASC']]
    });
    console.log('AUDIT LOGS FOR PROJECT:');
    console.log(JSON.stringify(logs, null, 2));
  } catch (e) {
    console.error('ERROR:', e.message);
  }
  process.exit(0);
})();
