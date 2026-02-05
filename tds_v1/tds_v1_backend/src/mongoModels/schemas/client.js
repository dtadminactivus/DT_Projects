import mongoose from 'mongoose';

const { Schema } = require('libs/mongo');
const mongooseDelete = require('mongoose-delete');

const clientSchema = new Schema({
  clientId: {
    type     : mongoose.Schema.Types.ObjectId,
    required : true,
    ref      : 'User',
  },
  name: {
    type     : String,
    required : true,
    trim     : true,
  },
}, {
  timestamps : true,
  minimize   : true,
});

clientSchema.plugin(mongooseDelete, { deletedAt: true, overrideMethods: true });

export { clientSchema };
