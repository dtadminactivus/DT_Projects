import CONFIG from 'configs';
import { DEFAULT_ERROR } from 'constants/errors';
import { ROLES } from 'constants/users';
import HttpError from 'libs/errors';
import { HttpResponse } from 'libs/http';
import JWT from 'libs/jwt';
import { generateOTP } from 'libs/utilis';
import {
  Otp,
  SuperAdmin,
  User,
} from 'mongoModels';
const nodemailer = require('nodemailer');

class AuthService {
  static async userLogin(body) {
    const { email } = body;

    try {
      const otp = generateOTP();
      const userExists = await User.findOne({ email });
      if (!userExists) return new HttpResponse('User not found', 400);

      let transporter = nodemailer.createTransport({
        service : 'gmail',
        host    : 'smtp.gmail.com',
        port    : 587,
        secure  : false,
        auth    : {
          user : CONFIG.EMAIL.user,
          pass : CONFIG.EMAIL.pass,
        },
      });

      let mailOptions = {
        from    : CONFIG.EMAIL.user,
        to      : `${email}`,
        subject : 'Login OTP',
        text    : 'Your one-time password is genarated.',
        html    : `<p>${otp}</p>`,
      };

      await transporter.sendMail(mailOptions);
      await Otp.create({ email, otp });
      return { message: 'OTP has been successfully generated' };
    }

    catch (err) {
      throw new HttpResponse(err, 500, DEFAULT_ERROR);
    }
  }

  static async validateOtp(body) {
    const { otp, email } = body;
    let name = '';

    try {
      const otpExists = await Otp.findOne({ email });
      if (!otpExists) return new HttpResponse('Otp as expired', 400);
      if (otpExists.otp !== otp) return new HttpResponse('Invalid Otp', 400);
      const optExits = await Otp.find({ email, otp });
      if (!optExits) return new HttpResponse('Opt as expired', 400);
      await Otp.deleteOne({ email, otp });
      const user = await User.findOne({ email });
      if (!user) return new HttpResponse('User not found', 400);
      if (user.role === ROLES.superAdmin) {
        const superAdminExist = await SuperAdmin.findOne({ superAdminId: user._id });
        name = superAdminExist.name;
      }

      const token = await JWT.createToken({
        _id  : user._id,
        name,
        role : user.role,
      });

      return { message: 'Successfully Logged In', token };
    }
    catch (err) {
      throw new HttpError(err, 500, DEFAULT_ERROR);
    }
  }
}

export default AuthService;
