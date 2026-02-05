import { User } from './src/models/index.js';

(async () => {
  const user = await User.findByPk('8940ee17-5608-469e-b53d-6162ae15ae16');
  console.log('Abhishek User Data from Database:');
  console.log(JSON.stringify({
    name: user.name,
    email: user.email,
    phone: user.phone,
    designation: user.designation
  }, null, 2));
  process.exit(0);
})();
