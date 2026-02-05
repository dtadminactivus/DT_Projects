/**
 * Admin Routes - Super Admin Only Operations
 * Includes dangerous operations like database reset
 */

import express from 'express';
import { authenticate, requireSuperAdmin } from '../middleware/auth.js';
import sequelize from '../database/config.js';

const router = express.Router();

// All admin routes require authentication
router.use(authenticate);

// Reset Database - DANGEROUS! Super Admin Only
router.post('/reset-database', requireSuperAdmin, async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const { confirmationCode } = req.body;
    
    // Safety check: Require confirmation code
    if (confirmationCode !== 'RESET_ALL_DATA') {
      return res.status(400).json({ 
        error: 'Invalid confirmation code. Please type: RESET_ALL_DATA' 
      });
    }

    console.log('⚠️  DATABASE RESET INITIATED by user:', req.userId);

    // Get super admin details before deletion
    const [superAdmins] = await sequelize.query(`
      SELECT id, email, password, name, "isSuperAdmin", "isActive", role
      FROM users 
      WHERE "isSuperAdmin" = true;
    `, { transaction });

    if (superAdmins.length === 0) {
      await transaction.rollback();
      return res.status(400).json({ 
        error: 'No super admin found! Cannot proceed with reset.' 
      });
    }

    const resetResults = {
      deleted: {},
      preserved: [],
      errors: []
    };

    // Order matters - delete in reverse order of dependencies
    const tablesToClear = [
      'tds_documents',
      'workflow_states', 
      'tds_requests',
      'project_charters',
      'project_members',
      'workflow_configs',
      'notifications',
      'audit_logs',
      'projects',
      'users'
    ];

    for (const table of tablesToClear) {
      try {
        console.log(`🗑️  Clearing table: ${table}`);
        
        if (table === 'users') {
          // Delete all users EXCEPT super admins
          const [result] = await sequelize.query(`
            DELETE FROM users WHERE "isSuperAdmin" = false;
          `, { transaction });
          
          resetResults.deleted[table] = result.rowCount || 0;
          resetResults.preserved = superAdmins.map(sa => sa.email);
          
          console.log(`   Deleted ${resetResults.deleted[table]} users, preserved ${superAdmins.length} super admin(s)`);
        } else {
          // Delete all records from other tables
          const [result] = await sequelize.query(`
            DELETE FROM ${table};
          `, { transaction });
          
          resetResults.deleted[table] = result.rowCount || 0;
          console.log(`   Deleted ${resetResults.deleted[table]} records from ${table}`);
        }
      } catch (error) {
        console.error(`Error clearing ${table}:`, error.message);
        resetResults.errors.push({
          table,
          error: error.message
        });
        // Continue with other tables even if one fails
      }
    }

    // Commit transaction
    await transaction.commit();

    console.log('✅ DATABASE RESET COMPLETED');
    console.log('Preserved super admins:', resetResults.preserved);

    // Create audit log entry (manual, since audit middleware won't work)
    try {
      await sequelize.query(`
        INSERT INTO audit_logs 
        (id, "userId", "userRole", action, details, "ipAddress", "userAgent", "createdAt")
        VALUES 
        (gen_random_uuid(), $1, 'SUPER_ADMIN', 'database_reset', $2, $3, $4, NOW());
      `, {
        bind: [
          req.userId,
          JSON.stringify({ 
            confirmationCode: 'CONFIRMED',
            deletedTables: resetResults.deleted,
            preservedAdmins: resetResults.preserved
          }),
          req.ip,
          req.get('user-agent')
        ]
      });
    } catch (auditError) {
      console.error('Failed to create audit log:', auditError.message);
    }

    res.json({
      success: true,
      message: 'Database reset successfully. All data cleared except super admin account(s).',
      results: resetResults
    });

  } catch (error) {
    await transaction.rollback();
    console.error('❌ DATABASE RESET FAILED:', error);
    res.status(500).json({ 
      error: 'Failed to reset database', 
      details: error.message 
    });
  }
});

// Get database statistics - Super Admin Only
router.get('/database-stats', requireSuperAdmin, async (req, res) => {
  try {
    const stats = {};

    const tables = [
      'users', 'projects', 'project_members', 'tds_requests',
      'tds_documents', 'notifications', 'audit_logs', 
      'workflow_states', 'workflow_configs', 'project_charters'
    ];

    for (const table of tables) {
      try {
        const [result] = await sequelize.query(`SELECT COUNT(*) as count FROM ${table};`);
        stats[table] = parseInt(result[0].count);
      } catch (error) {
        stats[table] = 'Error: ' + error.message;
      }
    }

    res.json({ stats });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ error: 'Failed to get database statistics' });
  }
});

export default router;
