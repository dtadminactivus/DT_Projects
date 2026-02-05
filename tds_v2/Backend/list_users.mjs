import { User } from './src/models/index.js';

(async () => {
  try {
    const users = await User.findAll({
      attributes: ['id', 'name', 'email', 'role', 'designation', 'phone'],
      order: [['name', 'ASC']]
    });
    console.log('ALL USERS IN SYSTEM:');
    console.log(JSON.stringify(users, null, 2));
  } catch (e) {
    console.error('ERROR:', e.message);
  }
  process.exit(0);
})();
