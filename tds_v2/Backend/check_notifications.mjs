import { Notification, User } from './src/models/index.js';

const allNotifs = await Notification.findAll({
  raw: true,
  order: [['createdAt', 'DESC']],
  limit: 10
});

console.log('Total notifications in system:', allNotifs.length);
console.log('');

if (allNotifs.length > 0) {
  console.log('Recent notifications:');
  allNotifs.forEach((n, i) => {
    console.log(`${i+1}. User: ${n.userId}`);
    console.log(`   Message: ${n.message}`);
    console.log(`   Type: ${n.type}`);
    console.log(`   Read: ${n.read}`);
    console.log(`   Created: ${n.createdAt}`);
    console.log('');
  });
} else {
  console.log('⚠️  NO NOTIFICATIONS FOUND IN DATABASE');
  console.log('This means notifications are NOT being created when TDS actions happen.');
}

// Check Super Admin
const admin = await User.findOne({ where: { email: 'dtsuperadmin@activusdesignbuild.in' }, raw: true });
console.log('Super Admin ID:', admin.id);

const adminNotifs = await Notification.count({ where: { userId: admin.id } });
console.log('Super Admin notifications count:', adminNotifs);

process.exit(0);
