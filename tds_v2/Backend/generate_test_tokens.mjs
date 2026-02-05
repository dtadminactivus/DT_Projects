import jwt from 'jsonwebtoken';
import sequelize from './src/database/config.js';
import { User } from './src/models/index.js';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Generate token for a user
function generateToken(userId, email) {
  return jwt.sign({ userId, email }, JWT_SECRET, { expiresIn: '24h' });
}

try {
  // Get all test users
  const users = await User.findAll({
    where: {
      email: [
        'shreyas@activusdesignbuild.in',
        'dharshan@activusdesignbuild.in', 
        'rohan@activusdesignbuild.in',
        'dtsuperadmin@activusdesignbuild.in'
      ]
    },
    raw: true
  });

  console.log('\n=== Generated Test Tokens ===\n');
  
  users.forEach(user => {
    const token = generateToken(user.id, user.email);
    console.log(`${user.name} (${user.email}):`);
    console.log(`${token}`);
    console.log('');
  });

  process.exit(0);
} catch (e) {
  console.log('Error:', e.message);
  process.exit(1);
}
