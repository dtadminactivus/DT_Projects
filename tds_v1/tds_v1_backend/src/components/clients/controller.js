import { ControllerMethod } from 'decorators';
import ClientService from './service';

class ClientController {
  @ControllerMethod()
  static async addClient(ctx) {
    const { body } = ctx.request;

    return ClientService.addClient(body);
  }

  @ControllerMethod()
  static async updateClient(ctx) {
    const { body } = ctx.request;
    const { id } = ctx.params;

    return ClientService.updateClient(body, id);
  }

  @ControllerMethod()
  static async getClients() {
    return ClientService.getClients();
  }

  @ControllerMethod()
  static async addEmployee(ctx) {
    const { body } = ctx.request;
    const { id } = ctx.params;

    return ClientService.addEmployee(body, id);
  }

  @ControllerMethod()
  static async updateEmployee(ctx) {
    const { body } = ctx.request;
    const { id } = ctx.params;

    return ClientService.updateEmployee(body, id);
  }

  @ControllerMethod()
  static async getAllEmployees() {
    return ClientService.getAllEmployees();
  }
}

export default ClientController;
