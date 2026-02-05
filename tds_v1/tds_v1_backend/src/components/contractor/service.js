import { DEFAULT_ERROR } from 'constants/errors';
import HttpError from 'libs/errors';
import { HttpResponse } from 'libs/http';
import { Client, Employee } from 'mongoModels';
import Contractor from 'mongoModels/contractor';
import { isValidObjectId } from 'mongoose';

class ContractorService {
  static async addContractor(body) {
    const { email, contactNumber } = body;

    try {
      const emailExistsPromise = await Promise.all(
        [
          Client.findOne({ email }),
          Employee.findOne({ email }),
          Contractor.findOne({ email }),
        ],
      );
      emailExistsPromise.find(value => value !== null);
      if (emailExistsPromise) return new HttpResponse('User with this email already exists in database', 400);

      const contactNumberExistsPromise = await Promise.all(
        [
          Client.findOne({ contactNumber }),
          Employee.findOne({ contactNumber }),
          Contractor.findOne({ contactNumber }),
        ],
      );
      contactNumberExistsPromise.find(value => value !== null);
      if (contactNumberExistsPromise) return new HttpResponse('User with this email already exists in database', 400);

      await Contractor.create({ ...body });
      return { message: 'Successfully added consultant' };
    }
    catch (err) {
      throw new HttpError(err, 500, DEFAULT_ERROR);
    }
  }

  static async updateContractor(body, _id) {
    const { email, contactNumber } = body;
    if (!_id) return new HttpResponse('Consultant ID is required', 400);
    if (!isValidObjectId(_id)) return new HttpResponse('Invalid consultant ID', 400);

    try {
      const consultantExist = await Contractor.findOne({ _id });
      if (!consultantExist) return new HttpResponse('Consultant does not exists', 400);
      if (email !== consultantExist.email) {
        const emailExistsPromise = await Promise.all(
          [
            Client.findOne({ email }),
            Employee.findOne({ email }),
            Contractor.findOne({ email }),
          ],
        );
        emailExistsPromise.find(value => value !== null);
        if (emailExistsPromise) return new HttpResponse('User with this email already exists in database', 400);
      }

      if (contactNumber !== consultantExist.contactNumber) {
        const contactNumberExistsPromise = await Promise.all(
          [
            Client.findOne({ contactNumber }),
            Employee.findOne({ contactNumber }),
            Contractor.findOne({ contactNumber }),
          ],
        );
        contactNumberExistsPromise.find(value => value !== null);
        if (contactNumberExistsPromise) return new HttpResponse('User with this email already exists in database', 400);
      }
      await Contractor.updateOne({ _id }, {
        ...body,
      });
      return { message: 'Successfully updated consultant details' };
    }
    catch (err) {
      throw new HttpError(err, 500, DEFAULT_ERROR);
    }
  }

  static async getAllContractors() {
    try {
      const allConsultants = await Contractor.find();
      return { allConsultants };
    }
    catch (err) {
      throw new HttpError(err, 500, DEFAULT_ERROR);
    }
  }
}

export default ContractorService;
