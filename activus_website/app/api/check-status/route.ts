import { NextResponse } from 'next/server';
import mysql, { RowDataPacket } from 'mysql2/promise';

interface CandidateRow extends RowDataPacket {
    status: string;
}

//Create a MySQL connection pool Local DB

// const db = mysql.createPool({
//     host: 'localhost',
//     user: 'root',
//     password: '',  // Update with your password
//     database: 'activus_job_portal',  // Update with your database name
// });

// Create a MySQL connection pool Live DB

const db = mysql.createPool({
    host: "mi3-ss111.a2hosting.com",
    user: "ccvhhogn_activus",
    password: ",Ex+2^u24L$r", // Update if necessary
    database: "ccvhhogn_activus_crm3",
});

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { ref_id, email } = body;

        if (!ref_id || !email) {
            return NextResponse.json({ message: 'Reference ID and email are required' }, { status: 400 });
        }

        const query = 'SELECT status FROM candidates_details WHERE ref_id = ? AND email = ?';
        const [rows] = await db.query<CandidateRow[]>(query, [ref_id, email]);

        if (rows.length === 0) {
            return NextResponse.json({ message: 'No application found with the provided reference ID and email.' }, { status: 404 });
        }

        const status = rows[0].status;
        let statusMessage = '';

        if (status === 'pending') {
            statusMessage = 'Your application has been submitted and is currently pending review.';
        } else if (status === 'shortlisted') {
            statusMessage = 'Your application has been shortlisted for further consideration.';
        } else if (status === 'interviewed') {
            statusMessage = 'You have successfully completed the interview stage. Awaiting team approval.';
        } else if (status === 'hired') {
            statusMessage = 'Congratulations! You have been hired.';
        } else if (status === 'reject') {
            statusMessage = 'After review, we have chosen to proceed with other candidates.';
        } else if (status === 'bench') {
            statusMessage = 'Your application is on hold as we continue our selection process.';
        } else {
            statusMessage = 'Unknown status. Please contact HR for further details.';
        }

        return NextResponse.json({ statusMessage });
    } catch (error) {
        console.error('Error checking status:', error);
        return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
    }
}

