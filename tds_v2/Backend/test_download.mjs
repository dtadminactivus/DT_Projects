import { TDSRequest } from './src/models/index.js';
import { Op } from 'sequelize';

// Find a TDS with uploaded file
const tdsWithFile = await TDSRequest.findOne({
  where: { 
    requirementsFileName: { [Op.ne]: null } 
  },
  order: [['createdAt', 'DESC']],
  raw: true
});

if (tdsWithFile) {
  console.log('=== TDS with file found ===');
  console.log('  ID:', tdsWithFile.id);
  console.log('  Project:', tdsWithFile.projectId);
  console.log('  File Name:', tdsWithFile.requirementsFileName);
  console.log('  File Path:', tdsWithFile.requirementsFilePath);
  console.log('  File URL:', tdsWithFile.requirementsFileUrl);
  
  console.log('\n=== Download URL ===');
  console.log(`https://activus-tds-backend.azurewebsites.net/api/projects/${tdsWithFile.projectId}/tds/${tdsWithFile.id}/requirements-document`);
} else {
  console.log('⚠️  No TDS with uploaded files found');
}

process.exit(0);
