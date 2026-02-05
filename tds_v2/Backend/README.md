# TDS Tool Backend

## Overview
Production-ready backend for the TDS (Tax Deduction at Source) Tool with Azure PostgreSQL, Azure Blob Storage, and Azure Communication Services.

## Tech Stack
- **Node.js** + **Express.js**
- **PostgreSQL** (Azure)
- **Sequelize** ORM
- **Azure Blob Storage** for file management
- **Azure Communication Services** for email
- **JWT** for authentication

## Features
- ✅ User authentication (login-only, no signup)
- ✅ Email invitation system
- ✅ Per-project role-based access control
- ✅ Project charter workflow (L2/L3 approval)
- ✅ TDS request workflow (BH/L1/L2/L1 approval)
- ✅ Document upload with versioning
- ✅ Rejection with mandatory comments
- ✅ Comprehensive audit logging
- ✅ Azure Blob Storage integration
- ✅ Azure Communication Services for emails

## Database Schema

### Tables
1. **users** - User management
2. **projects** - Project information
3. **project_members** - Per-project role assignments
4. **project_charters** - Charter workflow tracking
5. **tds_requests** - TDS list workflow tracking
6. **tds_documents** - Document storage with versioning
7. **workflow_states** - Complete workflow history
8. **audit_logs** - System-wide audit trail
9. **workflow_configs** - Configurable approval levels

## Setup Instructions

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Configure Environment
Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

**Required Environment Variables:**
- `DB_HOST` - Azure PostgreSQL hostname
- `DB_NAME` - Database name
- `DB_USER` - Database username
- `DB_PASSWORD` - Database password
- `JWT_SECRET` - Secret key for JWT tokens
- `AZURE_STORAGE_ACCOUNT_NAME` - Azure Storage account name
- `AZURE_STORAGE_ACCOUNT_KEY` - Azure Storage access key
- `AZURE_COMMUNICATION_CONNECTION_STRING` - Azure Communication Services connection string
- `AZURE_COMMUNICATION_EMAIL_FROM` - Sender email address

### 3. Run Database Migration
```bash
npm run migrate
```

### 4. Seed Initial Data
```bash
npm run seed
```

This creates a super admin user with credentials from .env file.

### 5. Start Server

**Development:**
```bash
npm run dev
```

**Production:**
```bash
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/accept-invite` - Accept invitation and set password
- `POST /api/auth/request-reset` - Request password reset
- `POST /api/auth/reset-password` - Reset password

### Users
- `GET /api/users/me` - Get current user profile
- `GET /api/users` - Get all users (Super Admin)
- `POST /api/users/invite` - Invite new user (Super Admin)
- `PATCH /api/users/:id` - Update user (Super Admin)
- `DELETE /api/users/:id` - Deactivate user (Super Admin)

### Projects
- `GET /api/projects` - Get all accessible projects
- `GET /api/projects/:projectId` - Get project details
- `POST /api/projects` - Create project (Super Admin)
- `PATCH /api/projects/:projectId` - Update project (Super Admin)
- `POST /api/projects/:projectId/members` - Add member (Super Admin)
- `PATCH /api/projects/:projectId/members/:memberId` - Update member role (Super Admin)
- `DELETE /api/projects/:projectId/members/:memberId` - Remove member (Super Admin)
- `PATCH /api/projects/:projectId/workflow-config` - Update workflow config (Super Admin)

### Project Charter
- `GET /api/projects/:projectId/charter` - Get charter
- `POST /api/projects/:projectId/charter` - Create charter (PM)
- `POST /api/projects/:projectId/charter/approve` - Approve charter (L2/L3)
- `POST /api/projects/:projectId/charter/reject` - Reject charter (L2/L3)
- `POST /api/projects/:projectId/charter/amend` - Amend and resubmit (PM)
- `POST /api/projects/:projectId/charter/activate` - Activate charter (PM)

### TDS Requests
- `GET /api/projects/:projectId/tds` - Get all TDS requests
- `GET /api/projects/:projectId/tds/:tdsId` - Get TDS request details
- `POST /api/projects/:projectId/tds` - Create TDS request (PM)
- `POST /api/projects/:projectId/tds/:tdsId/sme-validate` - SME validation
- `POST /api/projects/:projectId/tds/:tdsId/pm-validate` - PM validation
- `POST /api/projects/:projectId/tds/:tdsId/bh-action` - BH approval/rejection
- `POST /api/projects/:projectId/tds/:tdsId/l1-consultant-action` - L1 consultant action
- `POST /api/projects/:projectId/tds/:tdsId/l2-action` - L2 action (if configured)
- `POST /api/projects/:projectId/tds/:tdsId/l1-final-action` - L1 final action
- `POST /api/projects/:projectId/tds/:tdsId/contractor-sign` - Contractor signature
- `POST /api/projects/:projectId/tds/:tdsId/amend` - Amend and resubmit (PM)

### Documents
- `GET /api/projects/:projectId/tds/:tdsId/documents` - Get all documents
- `POST /api/projects/:projectId/tds/:tdsId/documents` - Upload documents (Contractor)
- `POST /api/projects/:projectId/tds/:tdsId/documents/:documentId/reupload` - Re-upload document (Contractor)
- `POST /api/projects/:projectId/tds/:tdsId/documents/sme-validate` - SME validation
- `POST /api/projects/:projectId/tds/:tdsId/documents/pm-approve` - PM final approval
- `GET /api/projects/:projectId/tds/:tdsId/documents/:documentId/history` - Get version history

### Audit Logs
- `GET /api/:projectId/audit` - Get project audit logs
- `GET /api/:projectId/audit/:entityType/:entityId` - Get entity audit logs
- `GET /api/system/all` - Get all system logs (Super Admin)
- `GET /api/user/:userId/activity` - Get user activity (Super Admin)

## Roles

- **SUPER_ADMIN** - Global access, creates projects and manages users
- **PM** - Project Manager
- **SME** - Subject Matter Expert
- **BH** - Business Head
- **L1_APPROVER** - Level 1 Approver
- **L2_APPROVER** - Level 2 Approver (optional)
- **L3_APPROVER** - Level 3 Approver (optional)
- **CONTRACTOR** - Contractor

## Workflow States

### Charter Workflow
1. `draft` → `pending_l2` → `pending_l3` → `approved` → `activated`
2. Any rejection returns to `rejected` status, PM can amend

### TDS Request Workflow
1. `draft` → `pending_sme` → `pending_pm` → `pending_bh`
2. → `pending_l1_consultant` → `pending_l2` (if configured) → `pending_l1_final`
3. → `approved_for_contractor` → `contractor_signed` → `documents_uploaded`
4. → `pending_sme_validation` → `pending_pm_approval` → `completed`
5. Any rejection returns to `rejected`, PM can amend and resubmit

## Security Features

- JWT-based authentication
- Role-based access control (RBAC)
- Project-level permissions
- Comprehensive audit logging
- Password hashing with bcrypt
- File type validation
- File size limits
- SQL injection protection (Sequelize)
- XSS protection

## Error Handling

- All routes have try-catch blocks
- Database transactions for multi-step operations
- Proper HTTP status codes
- Detailed error messages in development
- Generic error messages in production

## Development

### Running Tests
```bash
npm test
```

### Linting
```bash
npm run lint
```

### Database Reset (Development Only)
```bash
# Drop all tables and recreate
DROP_TABLES=true npm run migrate
```

## Production Deployment

1. Set `NODE_ENV=production` in environment
2. Use proper database migrations instead of `sync()`
3. Set strong `JWT_SECRET`
4. Configure CORS properly
5. Enable SSL for database connection
6. Set up proper logging (e.g., Winston to file/service)
7. Use environment variables for all credentials
8. Enable rate limiting
9. Set up monitoring and alerts

## Support

For issues or questions, contact the development team.
