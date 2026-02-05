import { NextRequest, NextResponse } from 'next/server';
import sendEmail from '../../../utils/sendEmail';

export async function POST(req: NextRequest) {
    try {
        const { name, email, phone, message } = await req.json();

        const templateData = {
            name,
            email,
            phone,
            message
        };

        // Send welcome email to the user
        const userResponse = await sendEmail(
            email, 
            '', 
            'Welcome to Activus!', 
            templateData, 
            './templates/welcome.hbs', 
            'contact@activusdesignbuild.in', 
            email
        );

        // Send admin notification email
        const adminResponse = await sendEmail(
            'contact@activusdesignbuild.in', 
            '', 
            'New Form Submission', 
            templateData, 
            './templates/admin.hbs', 
            email, 
            'contact@activusdesignbuild.in'
        );

        if (userResponse.success && adminResponse.success) {
            return NextResponse.json({ success: true, message: 'Emails sent successfully' });
        } else {
            return NextResponse.json({ success: false, message: 'Failed to send one or more emails' });
        }
    } catch (error) {
        console.error('Error sending emails:', error);
        return NextResponse.json({ success: false, message: 'Failed to send emails' });
    }
}
