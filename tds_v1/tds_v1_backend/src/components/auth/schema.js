import { object, string } from 'yup';

export const userValidationSchema = object().shape({
  body: object().shape({
    email: string()
      .typeError('Email must be of type string')
      .required('Email is required')
      .email('Invalid email ID'),
  }),
}).strict();

export const validateOptValidationSchema = object().shape({
  body: object().shape({
    email: string()
      .typeError('Email must be of type string')
      .required('Email is required')
      .email('Invalid email ID'),
    otp: string()
      .typeError('Otp must be of type string')
      .required('Otp is required')
      .min(6, 'Invalid Otp')
      .max(6, 'Invalid Otp'),
  }),
}).strict();
