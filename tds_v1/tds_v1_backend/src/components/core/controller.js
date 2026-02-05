import { ControllerMethod } from 'decorators';
import CoreService from './service';

class CoreController {
    @ControllerMethod()
  static async upload(ctx) {
    const { request:{ body }, files:{ files } } = ctx;
    const user = ctx.state.userId;
    return CoreService.upload(files[0], user, body);
  }

@ControllerMethod()
    static async uploadFiles(ctx) {
      const { files:{ files } } = ctx;
      return CoreService.uploadFiles(files);
    }
}

export default CoreController;
