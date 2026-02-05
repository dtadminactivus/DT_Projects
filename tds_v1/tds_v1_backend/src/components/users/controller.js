import { ControllerMethod } from 'decorators';
import { SharedServices } from 'components/shared';
import UserService from './service';

class UserController {
  @ControllerMethod()
  static async addUser(ctx) {
    const { body } = ctx.request;

    return UserService.addUser(body);
  }

  @ControllerMethod()
  static async getUserRoles() {
    return SharedServices.getUserRoles();
  }

  @ControllerMethod()
  static async getUserDetails(ctx) {
    const { id } = ctx.params;

    return UserService.getUserDetails(id);
  }

  @ControllerMethod()
  static async getCountryCodes() {
    return SharedServices.getCountryCodes();
  }
}

export default UserController;
