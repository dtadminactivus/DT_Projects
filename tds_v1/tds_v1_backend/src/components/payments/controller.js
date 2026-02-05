import { ControllerMethod } from 'decorators';
import Razorpay from 'razorpay';
import CONFIG from 'configs';
import PaymentService from './service';

class PaymentController {
  @ControllerMethod()
  static async orders() {
    const instance = new Razorpay({ key_id: CONFIG.razorPay.id, key_secret: CONFIG.razorPay.secret_id });
    return PaymentService.orders(instance);
  }

  @ControllerMethod()
  static async verify(ctx) {
    const { body } = ctx.request;
    const { userId } = ctx.state;
    return PaymentService.verify(body, userId);
  }
}

export default PaymentController;
