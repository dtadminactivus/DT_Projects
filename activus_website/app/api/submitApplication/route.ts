import { NextResponse } from "next/server";
import mysql, { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { promises as fs } from "fs";
import path from "path";

// Create a MySQL connection pool Local DB
// const db = mysql.createPool({
//     host: "localhost",
//     user: "root",
//     password: "",
//     database: "activus_job_portal",
// });

// Create a MySQL connection pool Live DB

const db = mysql.createPool({
    host: "mi3-ss111.a2hosting.com",
    user: "ccvhhogn_activus",
    password: ",Ex+2^u24L$r", // Update if necessary
    database: "ccvhhogn_activus_crm3",
});

// Directory where resumes will be stored in local storage
// const uploadDir = path.join(process.cwd(), "/../activus_job_portal/public/assets/", "files");

// Directory where resumes will be stored in live storage
const uploadDir = path.join(process.cwd(), "/../careers.activusdesignbuild.in/public/assets/", "files");

async function generateRefId() {
    const [rows] = await db.query<RowDataPacket[]>("SELECT ref_id FROM candidates_details ORDER BY id DESC LIMIT 1");

    if (rows.length === 0) {
        return "AIDB001";
    } else {
        const lastRefId = rows[0].ref_id as string;
        const numericPart = parseInt(lastRefId.slice(4), 10);
        const nextNumber = numericPart + 1;
        return `AIDB${String(nextNumber).padStart(3, "0")}`;
    }
}

export async function POST(request: Request) {
    try {
        const formData = await request.formData();

        const job_id = formData.get("job_id");
        const name = formData.get("name");
        const email = formData.get("email");
        const phone = formData.get("phone");
        const gender = formData.get("gender");
        const qualification = formData.get("qualification");
        const exp = formData.get("exp");
        const position = formData.get("position") || "";
        const location = formData.get("location");
        const native_location = formData.get("native_location");
        const current_location = formData.get("current_location");
        const relocate = formData.get("relocate");
        const resume = formData.get("resume") as File;

        let fileName = null;
        let candidateId: number | null = null;

        // Generate the next ref_id
        const refId = await generateRefId();

        // Insert the candidate details into the database
        const [result] = await db.query<ResultSetHeader>(
            "INSERT INTO candidates_details (job_id, applied_on, name, email, contact, gender, qualification, exp, position, location, native_location, current_location, opt_relocation, `ref_id`, created_at) VALUES (?, NOW(), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())",
            [
                job_id,
                name,
                email,
                phone,
                gender,
                qualification,
                exp,
                position,
                location,
                native_location,
                current_location,
                relocate,
                refId
            ]
        );

        candidateId = result.insertId;

        // Check if a resume file is provided
        if (resume && candidateId) {
            // Ensure the upload directory exists
            await fs.mkdir(uploadDir, { recursive: true });

            // Use the candidate ID as the file name (e.g., 1234.pdf)
            fileName = `${candidateId}-${resume.name}`;

            // Convert the file to an array buffer
            const buffer = Buffer.from(await resume.arrayBuffer());

            // Save the resume file to the server
            const filePath = path.join(uploadDir, fileName);
            await fs.writeFile(filePath, buffer);

            // Update the candidate's record with the file name
            await db.query(
                "UPDATE candidates_details SET file_name = ? WHERE id = ?",
                [fileName, candidateId]
            );
        }

        return NextResponse.json({
            success: true, message: "Application submitted", ref_id: refId, // Include the generated ref_id here
        }, { status: 200 });

    } catch (error) {
        if (error instanceof Error) {
            console.error("Error saving application:", error.message);
            return NextResponse.json({ success: false, message: "Error saving application", error: error.message }, { status: 500 });
        } else {
            console.error("Unknown error:", error);
            return NextResponse.json({ success: false, message: "An unknown error occurred" }, { status: 500 });
        }
    }
}

