import fs from 'fs';

const content = fs.readFileSync('src/middleware/auth.js', 'utf8');

const oldMiddleware = `      // Super Admin has access to all projects
      if (req.user.isSuperAdmin) {
        req.projectRole = 'SUPER_ADMIN';
        return next();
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
      }`;

const newMiddleware = `      // Super Admin has access to all projects - SKIP role checks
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
      }`;

const fixed = content.replace(oldMiddleware, newMiddleware);
fs.writeFileSync('src/middleware/auth.js', fixed);
console.log('✅ Fixed requireProjectAccess middleware for Super Admin');
