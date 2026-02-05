const { model } = require('libs/mongo');
const { clientSchema } = require('./schemas');

const Client = model('clients', clientSchema);

export default Client;
