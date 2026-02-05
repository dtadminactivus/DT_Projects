const { Schema } = require('libs/mongo');
const mongooseDelete = require('mongoose-delete');

const contractorSchema = new Schema({
  contractorId: {
    type     : String,
    required : true,
    ref      : 'Contractor',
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

contractorSchema.plugin(mongooseDelete, { deletedAt: true, overrideMethods: true });

export { contractorSchema };
