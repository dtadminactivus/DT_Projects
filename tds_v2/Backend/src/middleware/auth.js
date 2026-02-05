import jwt from 'jsonwebtoken';
import { User, ProjectMember } from '../models/index.js';

export const authenticate = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.userId);

    if (!user || !user.isActive) {
      return res.status(401).json({ error: 'Invalid token or user inactive' });
    }

    req.user = user;
    req.userId = user.id;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};

export const requireSuperAdmin = (req, res, next) => {
  if (!req.user?.isSuperAdmin) {
    return res.status(403).json({ error: 'Super Admin access required' });
  }
  next();
};

export const requireProjectAccess = (roles = []) => {
  return async (req, res, next) => {
    try {
      const projectId = req.params.projectId || req.body.projectId || req.query.projectId;
      
      if (!projectId) {
        return res.status(400).json({ error: 'Project ID required' });
      }

      // Super Admin has access to all projects - SKIP role checks
      if (req.user.isSuperAdmin) {
        req.projectRole = 'SUPER_ADMIN';
        return next(); // Super admin bypasses all role checks
      }

      // Check if user is a member of the project
      const membership = await ProjectMember.findOne({
        where: {
          projectId,
          userId: req.userId,
          isActive: true
        }
      });

      if (!membership) {
        return res.status(403).json({ error: 'No access to this project' });
      }

      // If specific roles are required, check them
      if (roles.length > 0 && !roles.includes(membership.role)) {
        return res.status(403).json({ error: 'Insufficient permissions for this action' });
      }

      req.projectRole = membership.role;
      req.projectMembership = membership;
      next();
    } catch (error) {
      return res.status(500).json({ error: 'Error checking project access' });
    }
  };
};

export const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRY || '24h' }
  );
};

export const generateInviteToken = () => {
  return jwt.sign(
    { type: 'invite', timestamp: Date.now() },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );
};
