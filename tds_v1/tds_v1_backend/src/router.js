import { authRouter } from 'components/auth';
import { clientRouter } from 'components/clients';
import {  } from 'components/contractor';
import contractorRouter from 'components/contractor/router';
import { employeeRouter } from 'components/employees';
import { projectRouter } from 'components/projects';
import { userRouter } from 'components/users';
import Router from 'koa-router';

const appRouter = new Router();

appRouter.use('/budget', userRouter.routes(), userRouter.allowedMethods());
appRouter.use('/auth', authRouter.routes(), userRouter.allowedMethods());
appRouter.use('/employee', employeeRouter.routes(), employeeRouter.allowedMethods());
appRouter.use('/contractor', contractorRouter.routes(), contractorRouter.allowedMethods());
appRouter.use('/project', projectRouter.routes(), projectRouter.allowedMethods());
appRouter.use('/client', clientRouter.routes(), clientRouter.allowedMethods());
appRouter.use('/user', userRouter.routes(), userRouter.allowedMethods());

export default appRouter;
