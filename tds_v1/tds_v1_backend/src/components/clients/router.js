import superAdminAuth from 'middleware/superAdminAuth';
import Validate from 'middleware/validate';
import ClientController from './controller';
import { addClientEmployeeValidationsSchema, addClientValidationSchema } from './validations';

const Router = require('koa-router');

const clientRouter = new Router();

clientRouter.post('/addClient', superAdminAuth(), Validate(addClientValidationSchema), ClientController.addClient);
clientRouter.put('/updateClient/:id', superAdminAuth(), Validate(addClientValidationSchema), ClientController.updateClient);
clientRouter.get('/getClients', superAdminAuth(), ClientController.getClients);
clientRouter.post('/addEmployee/:id', superAdminAuth(), Validate(addClientEmployeeValidationsSchema), ClientController.addEmployee);
clientRouter.put('/updateEmployee/:id', superAdminAuth(), Validate(addClientEmployeeValidationsSchema), ClientController.updateEmployee);
clientRouter.get('/getAllEmployees', superAdminAuth(), ClientController.getAllEmployees);

export default clientRouter;
