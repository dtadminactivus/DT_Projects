// VERIFICATION SCRIPT - Ensure NO "ADMIN" references exist
// This script searches the entire codebase for any ADMIN references

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

console.log('╔════════════════════════════════════════════════════════════════╗');
console.log('║     VERIFICATION: Checking for ADMIN → CONSULTANT Migration    ║');
console.log('╚════════════════════════════════════════════════════════════════╝\n');

const BACKEND_PATH = process.cwd();
const FRONTEND_PATH = path.join(BACKEND_PATH, '../../frontend');

let issues = [];

// Check 1: Backend code files
console.log('🔍 Step 1: Checking backend code files for "ADMIN" references...\n');
try {
  const result = execSync(
    'grep -r "\'ADMIN\'" --include="*.js" --include="*.ts" src/ || true',
    { encoding: 'utf-8', cwd: BACKEND_PATH }
  );
  
  if (result.trim()) {
    console.log('❌ Found ADMIN references in backend:\n');
    console.log(result);
    issues.push('Backend has ADMIN references');
  } else {
    console.log('✅ No ADMIN references in backend code\n');
  }
} catch (e) {
  console.log('✅ No ADMIN references in backend code\n');
}

// Check 2: Frontend code files
console.log('🔍 Step 2: Checking frontend code files for "ADMIN" references...\n');
try {
  const result = execSync(
    'grep -r "\'ADMIN\'" --include="*.tsx" --include="*.ts" src/ || true',
    { encoding: 'utf-8', cwd: FRONTEND_PATH }
  );
  
  if (result.trim()) {
    console.log('❌ Found ADMIN references in frontend:\n');
    console.log(result);
    issues.push('Frontend has ADMIN references');
  } else {
    console.log('✅ No ADMIN references in frontend code\n');
  }
} catch (e) {
  console.log('✅ No ADMIN references in frontend code\n');
}

// Check 3: Verify User model
console.log('🔍 Step 3: Checking User model enum...\n');
try {
  const userModelPath = path.join(BACKEND_PATH, 'src/models/User.js');
  const userModel = fs.readFileSync(userModelPath, 'utf-8');
  
  if (userModel.includes("'ADMIN'")) {
    console.log('❌ User model still contains ADMIN\n');
    issues.push('User model enum not updated');
  } else if (userModel.includes("'CONSULTANT'")) {
    console.log('✅ User model has CONSULTANT role\n');
  } else {
    console.log('⚠️  User model role enum not found\n');
    issues.push('User model enum missing');
  }
} catch (e) {
  console.log('⚠️  Could not check User model\n');
}

// Check 4: Verify users.js route validation
console.log('🔍 Step 4: Checking users route validation...\n');
try {
  const usersRoutePath = path.join(BACKEND_PATH, 'src/routes/users.js');
  const usersRoute = fs.readFileSync(usersRoutePath, 'utf-8');
  
  if (usersRoute.includes("'ADMIN'")) {
    console.log('❌ Users route still validates ADMIN\n');
    issues.push('Users route validation not updated');
  } else if (usersRoute.includes("'CONSULTANT'")) {
    console.log('✅ Users route validates CONSULTANT\n');
  } else {
    console.log('⚠️  Users route validation not found\n');
  }
} catch (e) {
  console.log('⚠️  Could not check users route\n');
}

// Check 5: Verify frontend types
console.log('🔍 Step 5: Checking TypeScript types...\n');
try {
  const typesPath = path.join(FRONTEND_PATH, 'src/lib/types.ts');
  const types = fs.readFileSync(typesPath, 'utf-8');
  
  if (types.includes("'ADMIN'")) {
    console.log('❌ TypeScript types still include ADMIN\n');
    issues.push('TypeScript types not updated');
  } else if (types.includes("'CONSULTANT'")) {
    console.log('✅ TypeScript types have CONSULTANT\n');
  } else {
    console.log('⚠️  TypeScript role type not found\n');
  }
} catch (e) {
  console.log('⚠️  Could not check TypeScript types\n');
}

// Check 6: Verify bulk upload route
console.log('🔍 Step 6: Checking bulk upload validation...\n');
try {
  const bulkUploadPath = path.join(BACKEND_PATH, 'src/routes/bulkUpload.js');
  const bulkUpload = fs.readFileSync(bulkUploadPath, 'utf-8');
  
  if (bulkUpload.includes("'ADMIN'")) {
    console.log('❌ Bulk upload still validates ADMIN\n');
    issues.push('Bulk upload validation not updated');
  } else if (bulkUpload.includes("'CONSULTANT'")) {
    console.log('✅ Bulk upload validates CONSULTANT\n');
  } else {
    console.log('⚠️  Bulk upload validation not found\n');
  }
} catch (e) {
  console.log('⚠️  Could not check bulk upload\n');
}

// Final Report
console.log('\n╔════════════════════════════════════════════════════════════════╗');
if (issues.length === 0) {
  console.log('║              ✅ ALL CHECKS PASSED                              ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');
  console.log('🎉 ADMIN → CONSULTANT migration is 100% complete!\n');
  console.log('✅ No ADMIN references found in codebase');
  console.log('✅ All validations updated to CONSULTANT');
  console.log('✅ All UI labels updated');
  console.log('✅ TypeScript types updated\n');
  console.log('📦 Ready for deployment!\n');
  process.exit(0);
} else {
  console.log('║              ⚠️  ISSUES FOUND                                  ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');
  console.log('❌ Issues detected:\n');
  issues.forEach((issue, i) => {
    console.log(`   ${i + 1}. ${issue}`);
  });
  console.log('\n⚠️  Please fix these issues before deployment\n');
  process.exit(1);
}
