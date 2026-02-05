import { employeeSchema } from './schemas';
const { model } = require('libs/mongo');

const Employee = model('employees', employeeSchema);

export default Employee;
