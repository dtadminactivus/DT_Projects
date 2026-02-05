import { ProjectMember } from './src/models/index.js';

(async () => {
  const projectId = 'e2f7eb4a-191a-42fe-a34f-d5b576a1e665';
  
  console.log('=== Checking existing roles in the project ===\n');
  
  const allMembers = await ProjectMember.findAll({ 
    where: { projectId },
    attributes: ['role', 'userId']
  });
  
  console.log('Roles currently in database:');
  allMembers.forEach(m => console.log(`  - ${m.role}`));
  
  console.log('\n=== Roles expected by code ===');
  console.log('  - PM (to create TDS)');
  console.log('  - SME (to validate TDS)');
  console.log('  - BH (Business Head)');
  
  console.log('\nMismatch between code expectations and database roles appears likely.');
  
  process.exit(0);
})();
