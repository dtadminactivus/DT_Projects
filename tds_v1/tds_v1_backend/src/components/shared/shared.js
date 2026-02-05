import { COUNTRY_CODE } from 'constants/countryCodes';
import { ROLES } from 'constants/users';
import HttpError from 'libs/errors';
import { Area } from 'mongoModels';

class SharedServices {
  static async getAllAreas() {
    try {
      const areas = await Area.find({}, {
        __v: 0, updatedAt: 0, createdAt: 0, superAdminId: 0,
      });
      return { areas };
    }
    catch (err) {
      throw new HttpError(err, 500, 'Something went wrong');
    }
  }

  static async getUserRoles() {
    const roles = Object.values(ROLES).map(value => ({ label: value, value }));
    return { roles };
  }

  static async getCountryCodes() {
    const countryCodes = COUNTRY_CODE.map(obj => ({ value: obj.dial_code, label: `(${obj.dial_code})${obj.name}` }));
    return { countryCodes };
  }
}

export default SharedServices;
