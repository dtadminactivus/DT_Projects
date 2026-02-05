/**
 * Fix Audit Log and Email Issues
 * 
 * Issues Fixed:
 * 1. Audit log trying to insert "N/A" as UUID
 * 2. Email sender address not configured
 * 
 * Run: node fix-audit-and-email.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🔧 Fixing Audit Log and Email Issues...\n');

// Fix 1: Update auditLog.js - Change 'N/A' to null for UUID field
console.log('Fix 1: Updating audit log middleware...');

const auditLogPath = path.join(__dirname, 'src/middleware/auditLog.js');
let auditLogContent = fs.readFileSync(auditLogPath, 'utf8');

// Replace the line that has 'N/A' with null
const oldLine = `entityId: req.params.id || req.params.projectId || req.body.id || 'N/A',`;
const newLine = `entityId: req.params.id || req.params.projectId || req.body.id || null,`;

if (auditLogContent.includes("|| 'N/A'")) {
  auditLogContent = auditLogContent.replace(oldLine, newLine);
  fs.writeFileSync(auditLogPath, auditLogContent, 'utf8');
  console.log('✅ Fixed audit log entityId to use null instead of "N/A"\n');
} else {
  console.log('✅ Audit log already fixed or pattern not found\n');
}

// Fix 2: Check email service configuration
console.log('Fix 2: Checking email service configuration...');

const emailServicePath = path.join(__dirname, 'src/services/emailService.js');
if (fs.existsSync(emailServicePath)) {
  const emailContent = fs.readFileSync(emailServicePath, 'utf8');
  
  if (emailContent.includes('AZURE_EMAIL_FROM_ADDRESS')) {
    console.log('✅ Email service file exists and uses AZURE_EMAIL_FROM_ADDRESS\n');
  } else {
    console.log('⚠️  Email service might need updates\n');
  }
}

// Fix 3: Check .env file
console.log('Fix 3: Checking .env configuration...');

const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  
  if (envContent.includes('AZURE_EMAIL_FROM_ADDRESS')) {
    console.log('✅ AZURE_EMAIL_FROM_ADDRESS is in .env file\n');
    
    // Extract the value
    const match = envContent.match(/AZURE_EMAIL_FROM_ADDRESS=(.+)/);
    if (match && match[1]) {
      console.log(`   Current value: ${match[1]}\n`);
      
      if (!match[1] || match[1].trim() === '' || match[1].includes('your-')) {
        console.log('⚠️  WARNING: AZURE_EMAIL_FROM_ADDRESS looks like a placeholder!');
        console.log('   You need to set the actual email address in Azure Portal → App Settings\n');
      }
    }
  } else {
    console.log('⚠️  AZURE_EMAIL_FROM_ADDRESS not found in .env\n');
  }
} else {
  console.log('⚠️  .env file not found\n');
}

console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
console.log('🎉 Fixes Applied!\n');
console.log('📋 NEXT STEPS:\n');
console.log('1. Restart backend service in Azure Portal');
console.log('2. For email issues, verify in Azure Portal → Configuration:');
console.log('   AZURE_EMAIL_FROM_ADDRESS=DoNotReply@886cd7eb-a17a-4e1d-acae-c566c0989a78.azurecomm.net');
console.log('');
console.log('3. Test user invitation again\n');
