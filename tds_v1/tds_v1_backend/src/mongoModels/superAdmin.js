const { model } = require('libs/mongo');
const { superAdminSchema } = require('./schemas');

const SuperAdmin = model('super_admin', superAdminSchema);

export default SuperAdmin;
