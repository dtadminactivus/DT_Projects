import { CONTACT_NUMBER_REGEX } from 'constants/validators';

const { object, string } = require('yup');

const addContractorValidationSchema = object().shape({
  body: object().shape({
    name: string()
      .typeError('Name must of type string')
      .required('Name is requried')
      .max(250, 'Name must not exceed 250 characters'),
    email: string()
      .typeError('Email must be of type string')
      .required('Email is required')
      .email('Invalid email ID'),
    contactNumber: string()
      .typeError('Contact number must be of type string')
      .required('Contact number is required')
      .test('Check valid contact number', 'Invalid contact number', contactNumber => CONTACT_NUMBER_REGEX.test(contactNumber)),
  }),
}).strict();

export { addContractorValidationSchema };
