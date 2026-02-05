import { EMPLOYEE_DESIGNATIONS } from 'constants/employee';
import { CONTACT_NUMBER_REGEX } from 'constants/validators';

const { object, string } = require('yup');

export const addEmployeeSchema = object().shape({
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
    designation: string()
      .typeError('Designation must be of type string')
      .required('Designation is required')
      .oneOf(Object.values(EMPLOYEE_DESIGNATIONS), 'Invalid Designation'),
  }),
}).strict();

export const updateEmployeeSchema = object().shape({
  name: string()
    .typeError('Name must be of type string')
    .required('Name is required')
    .max(250, 'Name must not exceed 250 charatcers'),
  body: object().shape({
    email: string()
      .typeError('Email must of type string')
      .required('Email is required')
      .email('Invalid Email'),
    contactNumber: string()
      .typeError('Contact Number must be of type string')
      .required('Contact Number is required')
      .test('Check contact number', 'Invalid Contact Number',
            contactNumber => CONTACT_NUMBER_REGEX.test(contactNumber)),
    designation: string()
      .typeError('Designation must be of type string')
      .required('Designation is required')
      .oneOf(Object.values(EMPLOYEE_DESIGNATIONS), 'Invalid Designation'),
  }),
}).strict();

