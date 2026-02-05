import HttpError from 'libs/errors';
import CONFIG from 'configs';
import crypto from 'crypto';

class PaymentService {
  static async orders(instance) {
    let orderDetails;
    try {
      const options = {
        amount   : 100 * 100,
        currency : 'INR',
      };
      await instance.orders.create(options, (error, order) => {
        orderDetails = { orderId: order.id, createdAt: order.created_at };
        if (error) {
          throw new HttpError(error, 500, 'Something went wrong');
        }
      });

      return { orderDetails };
    }
    catch (err) {
      throw new HttpError(err, 500, 'Something went wrong');
    }
  }

  static async verify(body) {
    try {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =  body;
      const sign = `${razorpay_order_id}|${razorpay_payment_id}`;
      const expectedSign = crypto.createHmac('sha256', CONFIG.razorPay.secret_id)
        .update(sign.toString())
        .digest('hex');

      if (razorpay_signature === expectedSign) {
        return { data: 'Payment verified succesfully!!' };
      }
    }
    catch (error) {
      throw new HttpError(error, 500, 'Something went wrong!');
    }
  }
}

export default PaymentService;
