import superAdminAuth from 'middleware/superAdminAuth';
import Validate from 'middleware/validate';
import EmployeeController from './controller';
import { addEmployeeSchema, updateEmployeeSchema } from './schema';

const Router = require('koa-router');

const employeeRouter = new Router();

employeeRouter.post('/addEmployee', superAdminAuth(), Validate(addEmployeeSchema), EmployeeController.addEmployee);
employeeRouter.put('/updateEmployee/:id', superAdminAuth(), Validate(updateEmployeeSchema), EmployeeController.updateEmployee);
employeeRouter.get('/getAllEmployees', superAdminAuth(), EmployeeController.getAllEmployees);
employeeRouter.delete('/deleteEmployee/:id', superAdminAuth(), EmployeeController.deleteEmployee);

export default employeeRouter;
