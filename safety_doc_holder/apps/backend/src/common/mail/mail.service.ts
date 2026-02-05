import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  constructor() {}

  private transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: true,
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });

  async sendWelcomeEmail(to: string) {
    try {
      const mailOptions = {
        from: process.env.EMAIL_USER,
        to,
        subject: 'Welcome to our platform!',
        text: `Access Documents stored using your email address at ${process.env.FRONTEND}`,
      };
      await this.transporter.sendMail(mailOptions);
    } catch (error) {
      throw new Error(`Failed to send welcome email: ${error.message}`);
    }
  }

  async sendOTP(to: string, otp: string) {
    try {
      const mailOptions = {
        from: process.env.EMAIL_USER,
        to,
        subject: 'One-Time Password (OTP) to Login',
        text: `Your OTP is: ${otp} Please use this to log in to your account. Valid for 5 minutes only.`,
      };
      await this.transporter.sendMail(mailOptions);
    } catch (error) {
      throw new Error(`Failed to send OTP email: ${error.message}`);
    }
  }
}
