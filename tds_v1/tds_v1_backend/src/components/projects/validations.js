import { PROJECT_EMPLOYEE_LEVELS } from 'constants/project';
import { isValidObjectId } from 'mongoose';

const { object, string, array } = require('yup');

export const createProjectValidations = object().shape({
  body: object().shape({
    name: string()
      .typeError('Name must be of type string')
      .required('Name is required')
      .max(250, 'Name must not exceed 250 characters'),
    consultantTeam: array()
      .typeError('Consultant team must be of type array(of objects)')
      .required('Consultant team members is requried')
      .min(3, 'Atleast three consultant team members required to create a project')
      .of(
        object().shape({
          employeeId: string()
            .typeError('Employee must be of type string')
            .required('Employee Id is required')
            .test('Check valid employee ID', 'Invalid employee ID',
                  employeeId => isValidObjectId(employeeId)),
          level: string()
            .typeError('Level must be of type string')
            .required('Employee Level is required')
            .oneOf(Object.values(PROJECT_EMPLOYEE_LEVELS), 'Invalid Level or level is required')
          ,
        }),
      ),
    clientTeam: array()
      .typeError('Client team must be of type array(of objects)')
      .required('Client team members is required')
      .min(3, 'Atleast three client team members required to create a project')
      .of(
        object().shape({
          employeeId: string()
            .typeError('Client employee must be of type string')
            .required('Client employee Id is required')
            .test('Check valid client employee ID', 'Invalid clientemployee ID',
                  employeeId => isValidObjectId(employeeId)),
          level: string()
            .typeError('Client employee Level must be of type string')
            .required('Client employee Level is required')
            .oneOf(Object.values(PROJECT_EMPLOYEE_LEVELS), 'Invalid client level or client employee level is required')
          ,
        }),
      )
      .test('Check client employee level duplicates exists', 'Same client employee Level cannot be assigned to two or more employees', clientTeam => {
        let result = true;
        if (clientTeam) {
          if (clientTeam.length > 0) {
            const levels = clientTeam.map(emp => emp.level);
            const set = new Set(levels);
            if (set.size !== levels.length) result = false;
          }
        }
        return result;
      }),
    contractorId: string()
      .typeError('Contractor ID must be of type string')
      .required('Contractor ID is required')
      .test('Check valid contractor ID', 'Invalid contractor ID', contractorId => isValidObjectId(contractorId)),
    clientId: string()
      .typeError('Client ID must be of type string')
      .required('Client ID is required')
      .test('Check valid client ID', 'Invalid client ID', clientId => isValidObjectId(clientId)),
    documents: array()
      .typeError('Documents must of type string')
      .min(1, 'Atleast one document is requried')
      .max(5, 'Only five documents can be upload at once')
      .of(object().shape({
        name: string()
          .typeError('Document name of type string')
          .required('Document name is required')
          .max(50, 'Document name must of exceed 50 characters'),
        url: string()
          .typeError('Url must be of type string')
          .url('Invalid document url'),
      }))
    ,
  }),
}).strict();
