import { EMPLOYEE_DESIGNATIONS } from 'constants/employee';
import { ROLES } from 'constants/users';
import { CONTACT_NUMBER_REGEX } from 'constants/validators';
const { object, string } = require('yup');

export const adduserSchema = object().shape({
  body: object().shape({
    name: string()
      .typeError('Name must be of type string')
      .required('Name is required')
      .max(250, 'Name must not exceed 250 charatcers'),
    email: string()
      .typeError('Email must of type string')
      .required('Email is required')
      .email('Invalid Email'),
    contactNumber: string()
      .typeError('Contact Number must be of type string')
      .required('Contact Number is required')
      .test('Check contact number', 'Invalid Contact Number', contactNumber => CONTACT_NUMBER_REGEX.test(contactNumber)),
    role: string()
      .typeError('Role must be of type string')
      .required('Role is requried')
      .oneOf(Object.values(ROLES), 'Invalid role'),
    designation: string()
      .typeError('Designation must be of type string')
      .when('role', {
        is   : ROLES.employee,
        then : schema => schema.required('Designation is required')
          .oneOf(Object.values(EMPLOYEE_DESIGNATIONS), 'Invalid Designation'),
      }),
    employeeType: string()
      .typeError('Employee Type must be of type string')
      .when('role', {
        is   : ROLES.employee,
        then : schema => schema.required('Employee Type is required')
          .oneOf(Object.values(ROLES).filter(val => (val === ROLES.client || val === ROLES.contractor)), 'Invalid Employee Type')
        ,
      })
    ,
  }),
}).strict();
