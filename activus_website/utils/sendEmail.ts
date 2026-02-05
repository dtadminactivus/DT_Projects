import nodemailer from "nodemailer";
import fs from "fs/promises";
import handlebars from "handlebars";

const sendEmail = async (
    to: string,
    cc: string,
    subject: string,
    templateData: Record<string, any>,
    templatePath: string,
    from: string,
    replyTo: string
) => {
    try {
        // Create a nodemailer transporter with your email provider settings
        const transporter = nodemailer.createTransport({
            host: 'smtpout.secureserver.net', // e.g., 'smtp.gmail.com'
            port: 465, // e.g., 587
            secure: true, // Use true for port 465, false for other ports
            auth: {
                user: 'contact@activusdesignbuild.in',
                pass: 'KanasucontactG06'
            },
        });

        // Read the Handlebars template file
        const templateFile = await fs.readFile(templatePath, 'utf-8');

        // Compile the template
        const template = handlebars.compile(templateFile);

        // Replace variables in the template with actual data
        const html = template(templateData);

        // Setup email data
        const mailOptions = {
            from,
            replyTo,
            cc,
            to,
            subject,
            html,
        };

        // Send email
        const info = await transporter.sendMail(mailOptions);

        console.log('Email sent: ', info);
        return { success: true, message: 'Email sent successfully' };
    } catch (error) {
        console.error('Error sending email: ', error);
        return { success: false, message: 'Failed to send email' };
    }
};

export default sendEmail;
