import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../users/user.schema';
import { MailService } from '../common/mail/mail.service';
import * as crypto from 'crypto';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import { LogsService } from 'src/activity/log.service';
import { LogAction } from 'src/activity/log.schema';
import { Types } from 'mongoose';

@Injectable()
export class AuthService {
  constructor(
    private mailService: MailService,
    private readonly logsService: LogsService,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  private readonly jwtSecret = process.env.JWT_SECRET || 'default-secret-key';

  /**
   * Generates a One-Time Password (OTP), hashes it, and sets an expiry time.
   *
   * The OTP consists of a random 6-digit number combined with the last two digits of the current timestamp.
   * The expiry time is set to 5 minutes from the time of generation.
   *
   * @returns An object containing the generated OTP and its expiry date.
   */
  async generateOTP() {
    const plainOTP =
      crypto.randomInt(100000, 999999).toString() +
      Date.now().toString().slice(-2);
    const expiry = new Date();
    expiry.setMinutes(expiry.getMinutes() + 5);
    const hashedOTP = await bcrypt.hash(plainOTP, 10);
    return { hashedOTP, expiry, plainOTP };
  }

  /**
   * Logs in a user with the given email address by generating a One-Time
   * Password (OTP) and sending it to the user's email address.
   *
   * If the user is not found, throws a NotFoundException.
   *
   * @param email The email address of the user to log in.
   * @returns A promise that resolves to an object containing a success message.
   */
  async login(email: string): Promise<{ message: string }> {
    const user = await this.userModel.findOne({ email });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const { hashedOTP, expiry, plainOTP } = await this.generateOTP();
    await this.mailService.sendOTP(user.email, plainOTP);

    await this.userModel.updateOne(
      { email },
      { otp: hashedOTP, otpExpiry: expiry },
    );
    return { message: `OTP sent to ${email}` };
  }

  /**
   * Verifies a One-Time Password (OTP) sent to the user's email address.
   *
   * If the OTP is valid, generates a JSON Web Token (JWT) for the user and
   * removes the OTP from the user's document. If the OTP is invalid, throws an
   * UnauthorizedException. If the OTP has expired, throws an UnauthorizedException
   * with a different message.
   *
   * @param email The email address of the user to verify the OTP for.
   * @param otp The OTP sent to the user's email address.
   * @returns A promise that resolves to an object containing the generated JWT.
   */
  async verifyOTP(
    email: string,
    otpInput: string,
  ): Promise<{ token: string; user: User }> {
    const user = await this.userModel.findOne({ email });

    if (!user || !user.otp) {
      throw new UnauthorizedException('Error: OTP not generated');
    }

    const isMatch = await bcrypt.compare(otpInput, user.otp);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid OTP');
    }

    if (user.otpExpiry && new Date(user.otpExpiry) < new Date()) {
      throw new UnauthorizedException('OTP has expired');
    }

    const token = jwt.sign({ id: user._id, role: user.role }, this.jwtSecret);

    await this.userModel.updateOne(
      { email },
      { $unset: { otp: 1, otpExpiry: 1 }, $set: { last_login: new Date() } },
    );

    const userObject = user.toObject();

    const { otp, otpExpiry, ...filteredUser } = userObject;

    const data = {
      userId: new Types.ObjectId(user._id as string),
      action: LogAction.LOGGED_IN,
    };
    await this.logsService.createLog(data);

    return { token, user: filteredUser };
  }

  /**
   * Creates a new user with the given email address and sends a welcome email to the same.
   *
   * If the user already exists, throws a ConflictException.
   *
   * @param body An object containing the email address of the user to create.
   * @returns A promise that resolves to an object containing a success message.
   */
  async signup(body: {
    email: string;
    role: string;
  }): Promise<{ message: string }> {
    const existingUser = await this.userModel.findOne({ email: body.email });

    if (existingUser) {
      throw new ConflictException('User already exists');
    }

    await this.mailService.sendWelcomeEmail(body.email);
    const createdUser = await this.userModel.create({
      email: body.email,
      role: body.role || 'USER',
    });

    await this.logsService.createLog({
      userId: new Types.ObjectId(createdUser._id as string),
      action: LogAction.CREATED,
    });
    return { message: 'Invitation sent to the provided email' };
  }

  async inviteUser(
    email: string,
  ): Promise<{ message: string }> {
    await this.mailService.sendWelcomeEmail(email);
    const existingUser = await this.userModel.findOne({ email });
    await this.logsService.createLog({
      userId: new Types.ObjectId(existingUser!._id as string),
      action: LogAction.RE_INVITED,
    });
    return { message: `Invitation sent to ${email}` };
  }
}
