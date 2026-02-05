import { DEFAULT_ERROR } from 'constants/errors';
import { ROLES, USERS } from 'constants/users';
import HttpError from 'libs/errors';
import { HttpResponse } from 'libs/http';
import {
  Client, Contractor, Employee, User,
} from 'mongoModels';
import { isValidObjectId } from 'mongoose';

class UserService {
  static async getUserRoles() {
    return { users: USERS };
  }

  static async addUser(body) {
    const {
      email, contactNumber, role, designation, name, employeeType,
    } = body;
    try {
      const query = {
        $or: [
          { email },
          { contactNumber },
        ],
      };
      const userDetailsExists = await User.findOne(query);
      if (userDetailsExists) return new HttpResponse('User with this details already exists', 400);
      const user = await User.create({ email, contactNumber, role });

      if (role === ROLES.client) {
        await Client.create({ clientId: user.id, name });
      }

      if (role === ROLES.contractor) {
        await Contractor.create({ contractorId: user.id, name });
      }

      if (role === ROLES.employee) {
        await Employee.create({
          employeeId: user.id, name, designation, employeeType,
        });
      }

      return { messsage: 'User added Successfully' };
    }
    catch (err) {
      throw new HttpError(err, 500, DEFAULT_ERROR);
    }
  }

  static async getUserDetails(_id) {
    if (!_id) return new HttpResponse('User ID is required', 400);
    if (!isValidObjectId(_id)) return new HttpResponse('Invalid User ID', 400);

    try {
      const userDetails = await User.findById(_id);
      if (!userDetails) {
        return new HttpResponse('User does not exists', 400);
      }

      return { userDetails };
    }
    catch (err) {
      throw new HttpError(err, 500, DEFAULT_ERROR);
    }
  }
}

export default UserService;
