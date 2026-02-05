import express from 'express';
import multer from 'multer';
import { User } from '../models/index.js';
import { authenticate, requireSuperAdmin } from '../middleware/auth.js';
import crypto from 'crypto';
import emailService from '../services/emailService.js';
import csv from 'csv-parser';
import { Readable } from 'stream';

const router = express.Router();

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({ 
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['text/csv', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'];
    if (allowedTypes.includes(file.mimetype) || file.originalname.endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV and Excel files are allowed'));
    }
  }
});

// All routes require authentication
router.use(authenticate);

// Bulk upload users from CSV/Excel
router.post('/', requireSuperAdmin, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const results = [];
    const errors = [];
    let rowNumber = 1; // Start from 1 (header is row 0)

    // Parse CSV
    const stream = Readable.from(req.file.buffer.toString());
    
    stream
      .pipe(csv())
      .on('data', (row) => {
        rowNumber++;
        results.push({ row: rowNumber, data: row });
      })
      .on('end', async () => {
        let successCount = 0;
        let failedCount = 0;

        for (const { row, data } of results) {
          try {
            // Validate required fields
            if (!data.name || !data.email) {
              errors.push({ row, error: 'Name and email are required' });
              failedCount++;
              continue;
            }

            // Validate email format
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(data.email)) {
              errors.push({ row, error: 'Invalid email format' });
              failedCount++;
              continue;
            }

            // Check if user already exists
            const existingUser = await User.findOne({ where: { email: data.email.trim().toLowerCase() } });
            if (existingUser) {
              errors.push({ row, error: `User with email ${data.email} already exists` });
              failedCount++;
              continue;
            }

            // Validate role if provided
            const validRoles = ['CLIENT', 'CONTRACTOR', 'CONSULTANT', 'ADMIN', ''];
            const role = data.role ? data.role.trim().toUpperCase() : '';
            if (role && !validRoles.includes(role)) {
              errors.push({ row, error: `Invalid role: ${data.role}. Must be CLIENT, CONTRACTOR, CONSULTANT, or ADMIN` });
              failedCount++;
              continue;
            }

            // Generate invite token
            const inviteToken = crypto.randomBytes(32).toString('hex');
            const inviteTokenExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

            // Create user
            await User.create({
              email: data.email.trim().toLowerCase(),
              name: data.name.trim(),
              phone: data.phone ? data.phone.trim() : null,
              designation: data.designation ? data.designation.trim() : null,
              role: role || null,
              inviteToken,
              inviteTokenExpiry,
              isActive: true
            });

            // Send invitation email
            try {
              await emailService.sendInvitation({
                email: data.email.trim().toLowerCase(),
                name: data.name.trim(),
                inviteToken
              });
            } catch (emailError) {
              console.error('Email sending error:', emailError);
              // Don't fail the user creation if email fails
            }

            successCount++;
          } catch (error) {
            console.error(`Error processing row ${row}:`, error);
            errors.push({ row, error: error.message || 'Failed to create user' });
            failedCount++;
          }
        }

        res.json({
          success: successCount,
          failed: failedCount,
          errors: errors.slice(0, 50) // Limit to first 50 errors
        });
      })
      .on('error', (error) => {
        console.error('CSV parsing error:', error);
        res.status(500).json({ error: 'Failed to parse CSV file' });
      });
  } catch (error) {
    console.error('Bulk upload error:', error);
    res.status(500).json({ error: 'Failed to process bulk upload' });
  }
});

export default router;
