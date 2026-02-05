import express from 'express';
import multer from 'multer';
import xlsx from 'xlsx';
import { body, validationResult } from 'express-validator';
import { User, ProjectMember } from '../models/index.js';
import { authenticate, requireSuperAdmin, generateInviteToken } from '../middleware/auth.js';
import { sendInvitationEmail } from '../utils/emailService.js';
import { auditMiddleware } from '../middleware/auditLog.js';
import emailService from '../services/emailService.js';
import sequelize from '../database/config.js';
import bcrypt from 'bcryptjs';

const router = express.Router();

// Configure multer for file upload
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB max
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/csv'
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only Excel and CSV files are allowed'), false);
    }
  }
});

// All routes require authentication
router.use(authenticate);

// Get current user profile
router.get('/me', async (req, res) => {
  try {
    const user = await User.findByPk(req.userId, {
      attributes: ['id', 'email', 'name', 'phone', 'designation', 'role', 'isSuperAdmin', 'isActive', 'lastLogin', 'createdAt']
    });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user profile' });
  }
});

// Get current user role
router.get('/me/role', async (req, res) => {
  try {
    const user = await User.findByPk(req.userId, {
      attributes: ['id', 'role', 'isSuperAdmin']
    });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({
      userId: user.id,
      role: user.role,
      isSuperAdmin: user.isSuperAdmin
    });
  } catch (error) {
    console.error('Get user role error:', error);
    res.status(500).json({ error: 'Failed to fetch user role' });
  }
});

// Update current user profile
router.put('/me', async (req, res) => {
  try {
    const { name, phone, designation } = req.body;
    const user = await User.findByPk(req.userId);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update allowed fields
    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (designation !== undefined) user.designation = designation;
    
    await user.save();
    
    res.json({
      message: 'Profile updated successfully',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        designation: user.designation,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Change password
router.put('/me/password', [
  body('currentPassword').notEmpty(),
  body('newPassword').isLength({ min: 8 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { currentPassword, newPassword } = req.body;
    const user = await User.findByPk(req.userId);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Verify current password
    const isValid = await user.validatePassword(currentPassword);
    if (!isValid) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }

    // Hash and save new password
    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    
    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Failed to change password' });
  }
});

// Get all users (Super Admin only) with optional role filtering
router.get('/', requireSuperAdmin, async (req, res) => {
  try {
    const { role } = req.query;
    
    // Build where clause
    const where = {};
    if (role && ['CLIENT', 'CONTRACTOR', 'CONSULTANT'].includes(role.toUpperCase())) {
      where.role = role.toUpperCase();
    }
    
    const users = await User.findAll({
      where,
      attributes: ['id', 'email', 'name', 'phone', 'designation', 'role', 'isSuperAdmin', 'isActive', 'lastLogin', 'createdAt'],
      order: [['createdAt', 'DESC']]
    });
    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Invite new user (Super Admin only)
router.post('/invite', requireSuperAdmin, auditMiddleware('invite_user', 'user'), [
  body('email').isEmail(),
  body('name').notEmpty(),
  body('phone').optional(),
  body('designation').optional(),
  body('role').optional().isIn(['CLIENT', 'CONTRACTOR', 'CONSULTANT', 'ADMIN'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, name, phone, designation, role } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    // Generate invite token
    const inviteToken = generateInviteToken();
    const expiryDate = new Date();
    expiryDate.setHours(expiryDate.getHours() + 24); // 24 hour expiry

    // Create user
    const user = await User.create({
      email,
      name,
      phone: phone || null,
      designation: designation || null,
      role: role || null, // Optional global role
      inviteToken,
      inviteTokenExpiry: expiryDate,
      isActive: true
    });

    // Send invitation email
    await sendInvitationEmail(email, name, inviteToken);

    res.status(201).json({
      message: 'User invited successfully',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Invite user error:', error);
    res.status(500).json({ error: 'Failed to invite user' });
  }
});

// Update user (Super Admin only)
router.patch('/:id', requireSuperAdmin, auditMiddleware('update_user', 'user'), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, isActive, phone, designation } = req.body;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (name) user.name = name;
    if (typeof isActive !== 'undefined') user.isActive = isActive;
    if (phone !== undefined) user.phone = phone;
    if (designation !== undefined) user.designation = designation;

    await user.save();

    res.json({
      message: 'User updated successfully',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        designation: user.designation,
        isActive: user.isActive
      }
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// Delete user (Super Admin only)
router.delete('/:id', requireSuperAdmin, auditMiddleware('delete_user', 'user'), async (req, res) => {
  try {
    const { id } = req.params;

    // Prevent deleting self
    if (id === req.userId) {
      return res.status(400).json({ error: 'Cannot delete your own account' });
    }

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Soft delete by deactivating
    user.isActive = false;
    await user.save();

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// Bulk user upload (TDS007 - Super Admin only)
router.post('/bulk-upload', requireSuperAdmin, upload.single('file'), auditMiddleware('bulk_upload_users', 'user'), async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Parse Excel/CSV file
    const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json(worksheet);

    if (data.length === 0) {
      await transaction.rollback();
      return res.status(400).json({ error: 'File is empty or invalid format' });
    }

    const results = {
      success: [],
      failed: [],
      total: data.length
    };

    // Process each row
    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      const rowNumber = i + 2; // Excel row number (accounting for header)

      try {
        // Validate required fields
        if (!row.name || !row.email) {
          results.failed.push({
            row: rowNumber,
            email: row.email || 'N/A',
            error: 'Missing required fields (name or email)'
          });
          continue;
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(row.email)) {
          results.failed.push({
            row: rowNumber,
            email: row.email,
            error: 'Invalid email format'
          });
          continue;
        }

        // Check if user already exists
        const existingUser = await User.findOne({
          where: { email: row.email.toLowerCase().trim() }
        });

        if (existingUser) {
          results.failed.push({
            row: rowNumber,
            email: row.email,
            error: 'User already exists'
          });
          continue;
        }

        // Create user
        const defaultPassword = row.password || 'ChangeMe@123';
        const hashedPassword = await bcrypt.hash(defaultPassword, 10);

        const newUser = await User.create({
          name: row.name.trim(),
          email: row.email.toLowerCase().trim(),
          password: hashedPassword,
          role: row.role || 'CLIENT',
          isActive: true,
          isSuperAdmin: false
        }, { transaction });

        // Send welcome email (async, don't block)
        (async () => {
          try {
            await emailService.notifyProjectUpdate({
              recipientEmail: newUser.email,
              recipientName: newUser.name,
              projectName: 'Activus ProVault',
              projectCode: 'SYSTEM',
              updateType: 'Account Created',
              updateDetails: `Your account has been created. Please login with your email and the temporary password: ${defaultPassword}. You will be prompted to change your password on first login.`
            });
          } catch (emailError) {
            console.error('Welcome email error:', emailError);
          }
        })();

        results.success.push({
          row: rowNumber,
          email: newUser.email,
          name: newUser.name,
          role: newUser.role
        });
      } catch (rowError) {
        results.failed.push({
          row: rowNumber,
          email: row.email || 'N/A',
          error: rowError.message || 'Unknown error'
        });
      }
    }

    await transaction.commit();

    res.json({
      message: `Bulk upload complete. ${results.success.length} users created, ${results.failed.length} failed.`,
      results
    });
  } catch (error) {
    await transaction.rollback();
    console.error('Bulk upload error:', error);
    res.status(500).json({ error: 'Failed to process bulk upload', details: error.message });
  }
});

// Download bulk upload template
router.get('/bulk-upload-template', requireSuperAdmin, (req, res) => {
  try {
    // Create sample template
    const templateData = [
      {
        name: 'John Doe',
        email: 'john.doe@example.com',
        role: 'CLIENT',
        password: 'Optional - Leave blank for default'
      },
      {
        name: 'Jane Smith',
        email: 'jane.smith@example.com',
        role: 'PM',
        password: ''
      }
    ];

    const worksheet = xlsx.utils.json_to_sheet(templateData);
    const workbook = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(workbook, worksheet, 'Users');

    // Set column widths
    worksheet['!cols'] = [
      { wch: 20 }, // name
      { wch: 30 }, // email
      { wch: 15 }, // role
      { wch: 35 }  // password
    ];

    const buffer = xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=user_bulk_upload_template.xlsx');
    res.send(buffer);
  } catch (error) {
    console.error('Template download error:', error);
    res.status(500).json({ error: 'Failed to generate template' });
  }
});

export default router;