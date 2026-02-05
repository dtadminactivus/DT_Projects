import { Injectable } from '@nestjs/common';
import { Invoice } from '@prisma/client';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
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
        text: `Login using your email address at ${process.env.FRONTEND}`,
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

  async sendInvoiceCreatedMail(
    invoice: any,
    attachments: any[],
  ): Promise<void> {
    try {
      const emailSet = new Set<string>();

      // Add user email
      if (invoice.user?.email) {
        emailSet.add(invoice.user.email);
      }

      // Add vendor emails
      if (invoice.vendor?.primary_email) {
        emailSet.add(invoice.vendor.primary_email);
      }
      if (invoice.vendor?.secondary_email) {
        emailSet.add(invoice.vendor.secondary_email);
      }
      const usersToSend = Array.from(emailSet).filter(Boolean); // Filter out any null/undefined

      if (usersToSend.length === 0) {
        throw new Error('No recipient email found in invoice');
      }

      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: usersToSend,
        subject: 'Invoice Generated',
        text: `Invoice with ID ${invoice.id} has been generated. Please check the attachments for complete details.`,
        attachments: attachments,
      };

      await this.transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Failed to send email:', error);
      throw new Error('Failed to send email');
    }
  }
}
