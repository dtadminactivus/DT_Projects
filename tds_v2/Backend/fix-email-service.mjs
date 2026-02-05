import fs from 'fs';
const file = './src/services/emailService.js';
let content = fs.readFileSync(file, 'utf8');

// Add code to strip trailing slash from FRONTEND_URL
if (!content.includes('FRONTEND_URL.replace')) {
  content = content.replace(
    "const FRONTEND_URL = process.env.FRONTEND_URL",
    "const FRONTEND_URL = process.env.FRONTEND_URL?.replace(/\\/+$/, '') || 'http://localhost:3000'"
  );
  fs.writeFileSync(file, content, 'utf8');
  console.log('✅ Email service fixed to strip trailing slashes');
} else {
  console.log('Already fixed');
}
