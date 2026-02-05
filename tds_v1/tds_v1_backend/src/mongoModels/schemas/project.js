import { PROJECT_EMPLOYEE_LEVELS } from 'constants/project';
import Client from 'mongoModels/clients';
import Contractor from 'mongoModels/contractor';
import Employee from 'mongoModels/employees';
import mongoose from 'mongoose';

const { Schema } = require('libs/mongo');
const mongooseDelete = require('mongoose-delete');

const projectSchema = new Schema({
  name: {
    type     : String,
    required : true,
    trim     : true,
  },
  projectId: {
    type     : String,
    required : true,
    trim     : true,
  },
  consultantTeam: [
    {
      employeeId: {
        type     : mongoose.Schema.Types.ObjectId,
        required : true,
        ref      : Employee,
      },
      level: {
        type     : String,
        required : true,
        enum     : Object.values(PROJECT_EMPLOYEE_LEVELS),
      },
    },
  ],
  clientTeam: [
    {
      employeeId: {
        type     : mongoose.Schema.Types.ObjectId,
        required : true,
        ref      : Employee,
      },
      level: {
        type     : String,
        required : true,
        enum     : Object.values(PROJECT_EMPLOYEE_LEVELS),
      },
    },
  ],
  contractorId: {
    type     : mongoose.Schema.Types.ObjectId,
    required : true,
    ref      : Contractor,
  },
  clientId: {
    type     : mongoose.Schema.Types.ObjectId,
    required : true,
    ref      : Client,
  },
  documents: {
    type: [{
      name: {
        type     : String,
        required : true,
      },
      url: {
        type     : String,
        required : true,
      },
    }],
    required: true,
  },
}, {
  timestamps : true,
  minimize   : true,
});

projectSchema.plugin(mongooseDelete, { deletedAt: true, overrideMethods: true });

export { projectSchema };
