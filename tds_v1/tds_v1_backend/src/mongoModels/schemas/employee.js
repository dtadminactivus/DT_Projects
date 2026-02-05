import { EMPLOYEE_DESIGNATIONS } from 'constants/employee';
import { ROLES } from 'constants/users';
import mongoose from 'mongoose';
const { Schema } = require('libs/mongo');
const mongooseDelete = require('mongoose-delete');

const employeeSchema = new Schema({
  employeeId: {
    type     : mongoose.Schema.Types.ObjectId,
    required : true,
  },
  name: {
    type     : String,
    required : true,
  },
  designation: {
    type     : String,
    required : true,
    enum     : Object.values(EMPLOYEE_DESIGNATIONS),
  },
  type: {
    type     : String,
    required : true,
    enum     : Object.values(ROLES).filter(val => val === ROLES.client || val === ROLES.contractor),
  },
}, {
  timestamps : true,
  minimize   : true,
});

employeeSchema.plugin(mongooseDelete, { deletedAt: true, overrideMethods: true });

export { employeeSchema };
