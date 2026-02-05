import mongoose from 'mongoose';

const { Schema } = require('libs/mongo');

const superAdminSchema = new Schema({
  superAdminId: {
    type     : mongoose.Schema.Types.ObjectId,
    required : true,
  },
  name: {
    type     : String,
    required : true,
  },
}, {
  timestamps : true,
  minimize   : true,
});

export { superAdminSchema };
