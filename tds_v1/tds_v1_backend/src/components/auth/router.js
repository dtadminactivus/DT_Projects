import Validate from 'middleware/validate';
import AuthController from './controller';
import {  userValidationSchema, validateOptValidationSchema } from './schema';

const Router = require('koa-router');

const authRouter = new Router();
authRouter.post('/userLogin', Validate(userValidationSchema), AuthController.userLogin);
authRouter.post('/validateOtp', Validate(validateOptValidationSchema), AuthController.validateOtp);

export default authRouter;
