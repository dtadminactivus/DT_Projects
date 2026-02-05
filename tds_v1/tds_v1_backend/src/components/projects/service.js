import { DEFAULT_ERROR } from 'constants/errors';
import { PROJECT_STATUS } from 'constants/project';
import { USERS } from 'constants/users';
import HttpError from 'libs/errors';
import { HttpResponse } from 'libs/http';
import {
  Client, ClientEmployee, Contractor, Employee,
  Project,
  ProjectStatus,
} from 'mongoModels';
import { isValidObjectId } from 'mongoose';

class ProjectService {
  static async createProject(body) {
    const {
      contractorId, name, clientId, consultantTeam, clientTeam,
    } = body;
    try {
      const contractorExist = await Contractor.findById(contractorId);
      if (!contractorExist) return new HttpResponse('Contractor does not exists', 400);
      const clientExists = await Client.findById(clientId);
      if (!clientExists) return new HttpResponse('Client does not exists', 400);
      const teamPromises = await Promise.all(consultantTeam.map(async team => {
        const response =  Employee.findById(team.employeeId);
        return response;
      }));
      if (teamPromises.length !== 3) return new HttpResponse('One of the employee does not exists', 400);

      const clietTeamPromises = await Promise.all(clientTeam.map(async team => {
        const response =  ClientEmployee.findById(team.employeeId);
        return response;
      }));
      if (clietTeamPromises.length !== 3) return new HttpResponse('One of the client employee does not exists', 400);

      let count = await Project.countDocuments();
      await Project.create({ ...body, projectId: `${name.trim()}-00${++count}` });
      return { message: 'Project created successfully' };
    }
    catch (err) {
      throw new HttpError(err, 500, DEFAULT_ERROR);
    }
  }

  static async startTdsProcess(body, _id) {
    // const { comment } = body;
    if (!_id) return new HttpResponse('Project ID is required', 400);
    if (!isValidObjectId(_id)) return new HttpResponse('Invalid project id', 400);
    try {
      const projectExists = await Project.findById(_id);
      if (!projectExists) return new HttpResponse('Project does not exists', 400);
      const projectStatusExist = await ProjectStatus.findOne({ projectId: _id });
      if (projectStatusExist) return new HttpResponse('TDS process for this project has already as started', 400);
      const processFlowStatus = [{
        assignedBy : USERS.superAdmin,
        assignedTo : USERS.employeeL1,
        status     : PROJECT_STATUS.pending,
      }];
      // const processLogs = [{
      //   comment,

      // }];
      await ProjectStatus.create({ projectId: _id, processFlowStatus });
      return { message: 'TDS process for this project is started successfully' };
    }
    catch (err) {
      throw new HttpError(err, 500, DEFAULT_ERROR);
    }
  }

  static async updateTdsStatus(body, _id) {
    if (!_id) return new HttpResponse('Project ID is required', 400);
    if (!isValidObjectId(_id)) return new HttpResponse('Invalid project ID', 400);
    try {
      const projectExists = await Project.findById(_id);
      if (!projectExists) return new HttpResponse('Project does not exists', 400);
      const projectStatus = await ProjectStatus.findOne({ projectId: _id });
      if (!projectStatus) {
      }
      await ProjectStatus.create({ projectId: _id });
    }
    catch (err) {
      throw new HttpError(err, 500, DEFAULT_ERROR);
    }
  }
}

export default ProjectService;
