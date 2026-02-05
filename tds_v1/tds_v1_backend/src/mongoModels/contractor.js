import { contractorSchema } from './schemas';

const { model } = require('libs/mongo');

const Contractor = model('contractors', contractorSchema);

export default Contractor;
