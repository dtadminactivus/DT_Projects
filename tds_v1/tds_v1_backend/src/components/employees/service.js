import { DEFAULT_ERROR } from 'constants/errors';
import HttpError from 'libs/errors';
import { HttpResponse } from 'libs/http';
import {   Client, Contractor, Employee } from 'mongoModels';
import { isValidObjectId } from 'mongoose';

class EmployeeService {
  static async addEmployee(body, _id) {
    const {
      email, contactNumber, designation,
    } = body;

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

      const employeeWithDesignationExists = await Employee.findOne({ designation });
      if (employeeWithDesignationExists) return new HttpResponse('Employee with this designation already exists', 400);

      await Employee.create({ ...body });
      return { message: 'Successfully created employee' };
    }
    catch (err) {
      throw new HttpError(err, 500, DEFAULT_ERROR);
    }
  }

  static async updateEmployee(body, _id) {
    const { designation, email, contactNumber } = body;
    if (!_id) return new HttpResponse('Employee Id is requried', 400);
    if (!isValidObjectId(_id)) return new HttpResponse('Invalid Employee Id is required', 400);

    try {
      const employeeExists = await Employee.findById(_id);
      if (!employeeExists) return new HttpResponse('Employee does not exists', 400);

      if (designation !== employeeExists.designation) {
        const roleExists = await Employee.findOne({ designation });
        if (roleExists) return new HttpResponse('Employee with this designation already exists', 400);
      }

      if (email !== employeeExists.email) {
        const emailExists = await Employee.findOne({ email });
        if (emailExists) new HttpResponse('Employee with this email already exists', 400);
      }

      if (contactNumber !== employeeExists.contactNumber) {
        const contactNumberExist = await Employee.findOne({ contactNumber });
        if (contactNumberExist) new HttpResponse('Employee with this contact number already exists', 400);
      }
      await Employee.updateOne({ _id }, { ...body, _id });
      return { message: 'Successfully updated employee details' };
    }
    catch (err) {
      throw new HttpError(err, 500, DEFAULT_ERROR);
    }
  }

  static async getAllEmployees() {
    try {
      const employees = await Employee.find();
      return { message: employees };
    }
    catch (err) {
      throw new HttpError(err, 500, DEFAULT_ERROR);
    }
  }

  static async deleteEmployee(_id) {
    if (!_id) return new HttpResponse('Employee ID is required', 400);
    if (!isValidObjectId(_id)) return new HttpResponse('Invalid Employee ID', 400);

    try {
      const employeeExist = await Employee.findById(_id);
      if (!employeeExist) return new HttpResponse('Employee does not exists', 400);
      await Employee.findByIdAndDelete(_id);
      return { message: 'Employee Deleted successfully' };
    }
    catch (err) {
      throw new HttpError(err, 500, DEFAULT_ERROR);
    }
  }
}

export default EmployeeService;
