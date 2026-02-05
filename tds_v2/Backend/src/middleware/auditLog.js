import { AuditLog } from '../models/index.js';

export const logAudit = async (data) => {
  try {
    await AuditLog.create({
      projectId: data.projectId || null,
      entityType: data.entityType,
      entityId: data.entityId,
      userId: data.userId,
      userRole: data.userRole || null,
      action: data.action,
      details: data.details || {},
      ipAddress: data.ipAddress || null,
      userAgent: data.userAgent || null
    });
  } catch (error) {
    console.error('Audit log error:', error);
    // Don't throw error - audit logging should not break main flow
  }
};

export const auditMiddleware = (action, entityType) => {
  return async (req, res, next) => {
    // Store original data for before/after comparison
    const beforeData = {};
    
    // Store original send method
    const originalSend = res.send;

    res.send = function(data) {
      // Only log on successful responses
      if (res.statusCode >= 200 && res.statusCode < 300) {
        // Extract action details
        let actionDescription = action;
        const bodyWithoutSensitive = {...req.body};
        delete bodyWithoutSensitive.password;
        
        // Enhanced details with before/after values
        const details = {
          action: actionDescription,
          method: req.method,
          path: req.path,
          changes: bodyWithoutSensitive,
          params: req.params,
          query: req.query,
          timestamp: new Date().toISOString()
        };

        // Add human-readable action description
        if (action === 'create_project') {
          details.description = `Created project "${req.body.name}" (${req.body.projectCode})`;
        } else if (action === 'update_project') {
          details.description = `Updated project details`;
        } else if (action === 'invite_user') {
          details.description = `Invited user ${req.body.email} as ${req.body.role || 'team member'}`;
        } else if (action === 'create_tds') {
          details.description = `Created TDS request: ${req.body.title}`;
        } else if (action === 'update_tds_status') {
          details.description = `Changed TDS status to ${req.body.status}`;
        } else {
          details.description = `Performed ${action} on ${entityType}`;
        }

        logAudit({
          projectId: req.params.projectId || req.body.projectId,
          entityType,
          entityId: req.params.id || req.params.projectId || req.body.id || null,
          userId: req.userId,
          userRole: req.projectRole || (req.user?.isSuperAdmin ? 'SUPER_ADMIN' : null),
          action,
          details,
          ipAddress: req.ip,
          userAgent: req.get('user-agent')
        }).catch(err => console.error('Audit log failed:', err));
      }

      // Call original send
      originalSend.call(this, data);
    };

    next();
  };
};
