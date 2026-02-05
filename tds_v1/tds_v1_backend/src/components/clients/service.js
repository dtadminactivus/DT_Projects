import { DEFAULT_ERROR } from 'constants/errors';
import HttpError from 'libs/errors';
import { HttpResponse } from 'libs/http';
import {
  Client, ClientEmployee, Contractor, Employee,
} from 'mongoModels';
import { isValidObjectId } from 'mongoose';

class ClientService {
  static async addClient(body) {
    const { email, contactNumber } = body;

    try {
      const emailExistsPromises = await Promise.all([
        Contractor.findOne({ email }),
        Client.findOne({ email }),
        Employee.findOne({ email }),
      ]);

      const emailExistsInDatabase =   emailExistsPromises.find(value => value !== null);
      if (emailExistsInDatabase) return new HttpResponse('User with this email already exists', 400);

      const contactNumberExistsPromises = await Promise.all([
        Contractor.findOne({ contactNumber }),
        Client.findOne({ contactNumber }),
        Employee.findOne({ contactNumber }),
      ]);

      const contactNumberExistInDatabase =   contactNumberExistsPromises.find(value => value !== null);
      if (contactNumberExistInDatabase) return new HttpResponse('User with this contact number already exists', 400);
      await Client.create({ ...body });
      return { message: 'Client added successfully' };
    }
    catch (err) {
      throw new HttpError(err, 500, DEFAULT_ERROR);
    }
  }

  static async updateClient(body, _id) {
    const { email, contactNumber } = body;
    if (!_id) return new HttpResponse('Client ID is requried', 400);
    if (!isValidObjectId(_id)) return new HttpResponse('Invalid Client ID', 400);

    try {
      const clientExists = await Client.findById(_id);
      if (!clientExists) return new HttpResponse('Client does not exists', 400);

      const emailExistsPromises = await Promise.all([
        Contractor.findOne({ email }),
        Client.findOne({ email }),
        Employee.findOne({ email }),
      ]);

      const emailExistsInDatabase =   emailExistsPromises.find(value => value !== null);
      if (emailExistsInDatabase) return new HttpResponse('User with this email already exists', 400);

      const contactNumberExistsPromises = await Promise.all([
        Contractor.findOne({ contactNumber }),
        Client.findOne({ contactNumber }),
        Employee.findOne({ contactNumber }),
      ]);

      const contactNumberExistInDatabase =   contactNumberExistsPromises.find(value => value !== null);
      if (contactNumberExistInDatabase) return new HttpResponse('User with this contact number already exists', 400);

      await Client.updateOne({ _id }, { ...body });
      return { message: 'Client updated successfully' };
    }
    catch (err) {
      throw new HttpError(err, 500, DEFAULT_ERROR);
    }
  }

  static async getClients() {
    try {
      const clients = await Client.find();
      return { clients };
    }
    catch (err) {
      throw new HttpError(err, 500, DEFAULT_ERROR);
    }
  }

  static async addEmployee(body, _id) {
    const { email, contactNumber, designation } = body;
    if (!_id) return new HttpResponse('Client ID is requried', 400);
    if (!isValidObjectId(_id)) return new HttpResponse('Invalid clinet ID', 400);
    try {
      const collections = [ClientEmployee, Employee, Client, Contractor];
      const contactNumberExistsInDatabase = await Promise.any(
        collections.map(collection => collection.findOne({ contactNumber })),
      ).catch(() => null);

      if (contactNumberExistsInDatabase) {
        return new HttpResponse('User with this contact number already exists', 400);
      }

      const emailExistsInDatabase = await Promise.any(
        collections.map(collection => collection.findOne({ email })),
      ).catch(() => null);

      if (emailExistsInDatabase) {
        return new HttpResponse('User with this contact number already exists', 400);
      }

      const clientExists = await Client.findById(_id);
      if (!clientExists) return new HttpResponse('Client not found', 400);
      const employeeWithDesignationExists = await ClientEmployee.findOne({ clientId: _id, designation });
      if (employeeWithDesignationExists) return new HttpResponse('Employee for this designation has been already assigned', 400);
      await ClientEmployee.create({ clientId: _id, ...body });
      return { message: 'Employee added successfully' };
    }
    catch (err) {
      throw new HttpError(err, 500, DEFAULT_ERROR);
    }
  }

  static async updateEmployee(body, _id) {
    const { contactNumber, email, designation } = body;
    if (!_id) return new HttpResponse('Employee ID is required', 400);
    if (!isValidObjectId(_id)) return new HttpResponse('Invalid employee ID', 400);
    try {
      const employeeExists = await ClientEmployee.findById(_id);
      if (!employeeExists) return new HttpResponse('Employee not found', 400);

      const collections = [ClientEmployee, Employee, Client, Contractor];
      if (employeeExists.contactNumber !== contactNumber) {
        const contactNumberExistsInDatabase = await Promise.any(
          collections.map(collection => collection.findOne({ contactNumber })),
        ).catch(() => null);

        if (contactNumberExistsInDatabase) {
          return new HttpResponse('User with this contact number already exists', 400);
        }
      }

      if (employeeExists.email !== email) {
        const emailExistsInDatabase = await Promise.any(
          collections.map(collection => collection.findOne({ email })),
        ).catch(() => null);

        if (emailExistsInDatabase) {
          return new HttpResponse('User with this contact number already exists', 400);
        }
      }

      if (employeeExists.designation !== designation) {
        const designationExists = await ClientEmployee.findOne({ clientId: employeeExists.clientId, designation });
        if (designationExists) return new HttpResponse('Employee as been already assigned to this designation', 400);
      }
      await ClientEmployee.updateOne({ _id }, { ...body });
      return { message: 'Employee Details updated succesfully' };
    }
    catch (err) {
      throw new HttpError(err, 500, DEFAULT_ERROR);
    }
  }

  static async getAllEmployees() {
    try {
      const clientEmployees = await ClientEmployee.find();
      return { clientEmployees };
    }
    catch (err) {
      throw new HttpError(err, 500, DEFAULT_ERROR);
    }
  }
}

export default ClientService;
