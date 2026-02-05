import fs from 'fs';

const content = fs.readFileSync('src/routes/projects.js', 'utf8');

// Add import for createNotification
const withImport = content.replace(
  "import emailService from '../services/emailService.js';",
  "import emailService from '../services/emailService.js';\nimport { createNotification } from './notifications.js';"
);

// Replace notification section
const oldCode = `          for (const member of allUsers) {
            await emailService.notifyClientOnUserAddition({
              clientEmail: clientUser.email,
              clientName: clientUser.name,
              userName: member.name,
              projectName: project.name,
              projectCode: project.projectCode
            });
          }`;

const newCode = `          for (const member of allUsers) {
            await emailService.notifyClientOnUserAddition({
              clientEmail: clientUser.email,
              clientName: clientUser.name,
              userName: member.name,
              projectName: project.name,
              projectCode: project.projectCode
            });
            
            // Create in-app notification
            await createNotification({
              userId: stakeholders.CL_L1,
              message: \`\${member.name} has been added to project \${project.name}\`,
              type: 'user_added',
              projectId: project.id,
              entityType: 'project_member',
              entityId: member.id
            });
          }`;

const fixed = withImport.replace(oldCode, newCode);

fs.writeFileSync('src/routes/projects.js', fixed);
console.log('✅ projects.js fixed successfully');
