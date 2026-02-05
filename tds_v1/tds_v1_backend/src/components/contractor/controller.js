import { ControllerMethod } from 'decorators';
import ContractorService from './service';

class ContractorController {
  @ControllerMethod()
  static async addContractor(ctx) {
    const { body } = ctx.request;

    return ContractorService.addContractor(body);
  }

  @ControllerMethod()
  static async updateContractor(ctx) {
    const { body } = ctx.request;
    const { id } = ctx.params;

    return ContractorService.updateContractor(body, id);
  }

  @ControllerMethod()
  static async getAllContractors() {
    return ContractorService.getAllContractors();
  }
}

export default ContractorController;
