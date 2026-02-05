import { User } from './src/models/index.js';

(async () => {
  const users = await User.findAll({
    attributes: ['id', 'name', 'email', 'phone', 'designation', 'role'],
    order: [['name', 'ASC']]
  });
  console.log('CURRENT USERS AFTER RESET:');
  console.log(JSON.stringify(users, null, 2));
  process.exit(0);
})();
