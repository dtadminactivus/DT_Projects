import { otpSchema } from './schemas';

const { model } = require('libs/mongo');

const Otp = model('otp', otpSchema);

export default Otp;
