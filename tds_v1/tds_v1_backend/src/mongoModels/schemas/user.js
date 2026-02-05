import { ROLES } from 'constants/users';

const { Schema } = require('libs/mongo');
const mongooseDelete = require('mongoose-delete');

const userSchema = new Schema({
  email: {
    type     : String,
    required : true,
    trim     : true,
  },
  contactNumber: {
    type     : String,
    required : true,
  },
  role: {
    type     : String,
    required : true,
    enum     : Object.values(ROLES),
  },
}, {
  timestamps : true,
  minimize   : true,
});

userSchema.plugin(mongooseDelete, { deletedAt: true, overrideMethods: true });

export { userSchema };
