import { TDSRequest, Project, ProjectMember, WorkflowState } from './src/models/index.js';

(async () => {
  try {
    const projectId = 'b9e844e2-48a5-4719-b197-c31436e2db43';
    const userId = '888460e4-96de-44a0-bc2a-8416862fd231';
    
    console.log('🧪 Testing TDS creation directly...\n');
    
    // Get project
    const project = await Project.findByPk(projectId);
    console.log(`✅ Project found: ${project.name}`);
    
    // Generate request number
    const count = await TDSRequest.count({ where: { projectId } });
    const requestNumber = `${project.projectCode}-TDS-${String(count + 1).padStart(4, '0')}`;
    console.log(`📝 Request number: ${requestNumber}`);
    
    // Find SME
    const smeMember = await ProjectMember.findOne({
      where: { projectId, role: 'CS_L1', isActive: true }
    });
    console.log(`👤 SME found: ${smeMember ? 'Yes' : 'No'}`);
    
    // Create TDS
    const tdsRequest = await TDSRequest.create({
      projectId,
      requestNumber,
      title: 'Direct Test TDS',
      description: 'Testing direct creation',
      version: 1,
      currentStatus: 'pending_sme',
      currentAssignedTo: smeMember ? smeMember.userId : null,
      createdBy: userId
    });
    
    console.log(`✅ TDS created: ${tdsRequest.id}`);
    
    // Create workflow state
    await WorkflowState.create({
      entityType: 'tds_request',
      entityId: tdsRequest.id,
      fromStatus: null,
      toStatus: 'pending_sme',
      fromRole: 'PM',
      toRole: 'CS_L1',
      action: 'submit',
      actorId: userId,
      actorRole: 'PM'
    });
    
    console.log('✅ Workflow state created');
    console.log('\n🎉 Direct TDS creation SUCCESSFUL!');
    
  } catch (error) {
    console.error('❌ ERROR:', error.message);
    console.error('Stack:', error.stack);
  }
  process.exit(0);
})();
