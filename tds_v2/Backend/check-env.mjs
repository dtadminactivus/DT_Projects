import dotenv from 'dotenv';
dotenv.config();
console.log('FRONTEND_URL value:', process.env.FRONTEND_URL);
console.log('Has trailing slash:', process.env.FRONTEND_URL?.endsWith('/'));
