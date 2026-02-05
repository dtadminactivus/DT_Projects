import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import * as crypto from 'crypto';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import { PrismaService } from '../../prisma/prisma.service';
import { MailService } from '../common/mail/mail.service';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private mailService: MailService,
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
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const { hashedOTP, expiry, plainOTP } = await this.generateOTP();
    await this.mailService.sendOTP(user.email, plainOTP);

    await this.prisma.user.update({ 
      where: { email }, 
      data: { otp: hashedOTP, otp_expiry: expiry },
      }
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
  ): Promise<{ token: string; user: any }> {
    const user = await this.prisma.user.findUnique({ where: { email } });

    if (!user || !user.otp) {
      throw new UnauthorizedException('Error: OTP not generated');
    }

    const isMatch = await bcrypt.compare(otpInput, user.otp);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid OTP');
    }

    if (user.otp_expiry && new Date(user.otp_expiry) < new Date()) {
      throw new UnauthorizedException('OTP has expired');
    }

    const token = jwt.sign({ id: user.id, role: user.role }, this.jwtSecret);

    await this.prisma.user.update({
      where: { email },
      data: {
        otp: null,
        otp_expiry: null,
      },
    });

    const { otp, otp_expiry, ...filteredUser } = user;

    return { token, user: filteredUser };
  }

  /**
   * Registers a new user with the given email and role.
   *
   * @param email - The email of the new user.
   * @param role - The role assigned to the new user.
   *
   * @returns The created user object.
   *
   * @throws {Error} If the user creation or sending welcome email fails.
   */
  async signup(email: string, role: any) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: email },
    });

    if (existingUser) {
      throw new ConflictException('User already exists');
    }

    await this.mailService.sendWelcomeEmail(email);
    await this.prisma.user.create({
      data: {
        email: email,
        role: role || 'USER',
      },
    });

    return { message: 'Invitation sent to the provided email' };
  }

  async inviteUser(email: string): Promise<{ message: string }> {
    await this.mailService.sendWelcomeEmail(email);
    return { message: `Invitation sent to ${email}` };
  }
}
