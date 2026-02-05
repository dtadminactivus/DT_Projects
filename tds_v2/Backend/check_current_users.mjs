import { User } from './src/models/index.js';

(async () => {
  const users = await User.findAll({
    attributes: ['id', 'name', 'email', 'role'],
    order: [['name', 'ASC']]
  });
  console.log('=== CURRENT USERS IN DATABASE ===');
  users.forEach(u => {
    console.log(`${u.name} (${u.email}) - ${u.role}`);
    console.log(`  ID: ${u.id}\n`);
  });
  console.log(`Total: ${users.length} users`);
  process.exit(0);
})();
