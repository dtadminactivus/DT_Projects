import { User } from './src/models/index.js';

(async () => {
  const user = await User.findOne({ 
    where: { email: 'dtsuperadmin@activusdesignbuild.in' }
  });
  console.log('Super Admin Status:', JSON.stringify(user, null, 2));
  process.exit(0);
})();
