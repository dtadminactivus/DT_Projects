const { model } = require('libs/mongo');
const { clientEmployeeSchema } = require('./schemas');

const ClientEmployee = model('client_employees', clientEmployeeSchema);

export default ClientEmployee;
