import { ControllerMethod } from 'decorators';
import ProjectService from './service';

class ProjectController {
  @ControllerMethod()
  static async createProject(ctx) {
    const { body } = ctx.request;

    return ProjectService.createProject(body);
  }

  @ControllerMethod()
  static async startTdsProcess(ctx) {
    const { body } = ctx.request;
    const { id } = ctx.params;

    return ProjectService.startTdsProcess(body, id);
  }
}

export default ProjectController;
