const { model } = require('libs/mongo');
const { projectStatusSchema } = require('./schemas');

const ProjectStatus = model('project_status', projectStatusSchema);

export default ProjectStatus;
