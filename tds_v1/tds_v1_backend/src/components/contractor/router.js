import Validate from 'middleware/validate';
import superAdminAuth from 'middleware/superAdminAuth';
import ContractorController from './controller';
import { addContractorValidationSchema } from './schema';

const Router = require('koa-router');

const contractorRouter = new Router();

contractorRouter.post('/addContractor', superAdminAuth(), Validate(addContractorValidationSchema), ContractorController.addContractor);
contractorRouter.put('/updateContractor/:id', superAdminAuth(), Validate(addContractorValidationSchema), ContractorController.addContractor);

// employee
contractorRouter.get('/getAllContractors', superAdminAuth(), ContractorController.getAllContractors);

// superadmin

export default contractorRouter;
