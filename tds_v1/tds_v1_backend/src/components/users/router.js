import Validate from 'middleware/validate';
import userAuth from 'middleware/userAuth';
import superAdminAuth from 'middleware/superAdminAuth';
import UserController from './controller';
import { adduserSchema } from './validations';

const Router = require('koa-router');
const userRouter = new Router();

userRouter.post('/addUser', userAuth(), Validate(adduserSchema), UserController.addUser);
userRouter.get('/getUserRoles', UserController.getUserRoles);
userRouter.get('/getUserDetails/:id', superAdminAuth(), UserController.getUserDetails);
userRouter.get('/getCountryCodes', superAdminAuth(), UserController.getCountryCodes);

export default userRouter;
