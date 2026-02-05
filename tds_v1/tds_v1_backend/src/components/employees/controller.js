import { ControllerMethod } from 'decorators';
import EmployeeService from './service';

class EmployeeController {
  @ControllerMethod()
  static async addEmployee(ctx) {
    const { body } = ctx.request;

    return EmployeeService.addEmployee(body);
  }

  @ControllerMethod()
  static async updateEmployee(ctx) {
    const { body } = ctx.request;
    const { id } = ctx.params;

    return EmployeeService.updateEmployee(body, id);
  }

  @ControllerMethod()
  static async getAllEmployees() {
    return EmployeeService.getAllEmployees();
  }

  @ControllerMethod()
  static async deleteEmployee(ctx) {
    const { id } = ctx.params;

    return EmployeeService.deleteEmployee(id);
  }
}

export default EmployeeController;
