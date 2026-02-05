import fs from 'fs';

const content = fs.readFileSync('src/routes/projectActivation.js', 'utf8');

// Add import at the top (after first import line)
const lines = content.split('\n');
let importAdded = false;
const newLines = [];

for (let i = 0; i < lines.length; i++) {
  newLines.push(lines[i]);
  
  // Add import after the first import statement
  if (!importAdded && lines[i].startsWith('import express')) {
    newLines.push("import { createNotification } from './notifications.js';");
    importAdded = true;
  }
}

let fixed = newLines.join('\n');

// Add notification creation after email error handling
const markerText = `        console.error('Email notification error:', emailError);`;
const notificationCode = `        
        // Create in-app notification
        try {
          await createNotification({
            userId: project.clientId,
            message: \`Project "\${project.name}" has been \${approved ? 'activated' : 'rejected'}\`,
            type: approved ? 'project_activated' : 'project_rejected',
            projectId: project.id,
            entityType: 'project',
            entityId: project.id
          });
        } catch (notifError) {
          console.error('Notification creation error:', notifError);
        }`;

fixed = fixed.replace(markerText, markerText + '\n' + notificationCode);

fs.writeFileSync('src/routes/projectActivation.js', fixed);
console.log('✅ projectActivation.js fixed successfully');
