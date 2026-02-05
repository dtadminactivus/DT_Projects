import { Notification } from './src/models/index.js';

(async () => {
  const all = await Notification.findAll({
    order: [['createdAt', 'DESC']],
    limit: 20
  });
  console.log('ALL NOTIFICATIONS (ANY USER):', JSON.stringify(all, null, 2));
  console.log('TOTAL COUNT:', all.length);
  process.exit(0);
})();
