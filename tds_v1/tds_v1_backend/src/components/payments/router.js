import Router from 'koa-router';
import CommonAuth from 'middleware/commonAuth';
import PaymentController from './controller';

const payemntRouter = new Router();
const commonAuth = CommonAuth();

payemntRouter.post('/orders', commonAuth, PaymentController.orders);
payemntRouter.post('/verify', commonAuth, PaymentController.verify);

export default payemntRouter;

