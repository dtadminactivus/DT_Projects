const { Schema } = require('libs/mongo');

const otpSchema = new Schema({
  email: {
    type     : String,
    required : true,
  },
  otp: {
    type     : String,
    required : true,
  },

  createdAt: {
    type    : Date,
    default : Date.now,
    expires : 60 * 5,
  },
}, {
  timestamps : true,
  minimize   : true,
});

export { otpSchema };

