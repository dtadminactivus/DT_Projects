import superAdminAuth from 'middleware/superAdminAuth';
import Validate from 'middleware/validate';
import ProjectController from './controller';
import { createProjectValidations } from './validations';

const Router = require('koa-router');

const projectRouter = new Router();

projectRouter.post('/createProject', superAdminAuth(), Validate(createProjectValidations), ProjectController.createProject);
projectRouter.post('/startTdsProcess/:id', superAdminAuth(), ProjectController.startTdsProcess);

export default projectRouter;
