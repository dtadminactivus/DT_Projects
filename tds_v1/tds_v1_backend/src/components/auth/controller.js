import { ControllerMethod } from 'decorators';
import AuthService from './service';

class AuthController {
  @ControllerMethod()
  static async userLogin(ctx) {
    const { body } = ctx.request;
    return AuthService.userLogin(body);
  }

  @ControllerMethod()
  static async validateOtp(ctx) {
    const { body } = ctx.request;
    return AuthService.validateOtp(body);
  }
}

export default AuthController;
