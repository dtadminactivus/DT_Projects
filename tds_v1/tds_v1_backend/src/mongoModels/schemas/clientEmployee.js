import { CLIENT_EMPLOYEE_DESIGNATIONS } from 'constants/employee';
import mongoose from 'mongoose';

const { Schema } = require('libs/mongo');
const mongooseDelete = require('mongoose-delete');

const clientEmployeeSchema =  new Schema({
  clientId: {
    type     : mongoose.Schema.Types.ObjectId,
    required : true,
  },
  name: {
    type     : String,
    required : true,
    trim     : true,
  },
  email: {
    type     : String,
    required : true,
    trim     : true,
  },
  contactNumber: {
    type     : String,
    required : true,
  },
  designation: {
    type     : String,
    required : true,
    enum     : Object.values(CLIENT_EMPLOYEE_DESIGNATIONS),
  },
}, {
  timestamps : true,
  minimize   : true,
});

clientEmployeeSchema.plugin(mongooseDelete, { overrideMethods: true, deletedAt: true });

export { clientEmployeeSchema };

