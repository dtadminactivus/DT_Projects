# Activus TDS Management Portal - Local Installation Guide

## Overview
This document provides step-by-step instructions to install and run the Activus TDS (Tax Deduction at Source) Management Portal locally.

---

## Prerequisites

### Software Requirements

| Software | Version | Download Link |
|----------|---------|---------------|
| Node.js | v18.x or higher | https://nodejs.org/ |
| PostgreSQL | v14.x or higher | https://www.postgresql.org/download/ |
| Git | Latest | https://git-scm.com/downloads |
| npm | v9.x or higher | (Comes with Node.js) |

### Verify Installation
Open terminal/command prompt and run:
```bash
node --version    # Should show v18.x.x or higher
npm --version     # Should show v9.x.x or higher
psql --version    # Should show PostgreSQL version
git --version     # Should show git version
```

---

## Folder Structure

```
activus-tds/
├── backend/          # Node.js Express API Server
│   ├── src/
│   │   ├── database/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── index.js
│   ├── package.json
│   └── .env
│
└── frontend/         # Next.js React Application
    ├── src/
    │   ├── app/
    │   ├── components/
    │   └── lib/
    ├── public/
    ├── package.json
    └── .env
```

---

## Step 1: Database Setup (PostgreSQL)

### 1.1 Create Database
Open PostgreSQL command line (psql) or pgAdmin and execute:

```sql
-- Create database
CREATE DATABASE tds_tool_db;

-- Create user (optional - you can use existing postgres user)
CREATE USER tdsadmin WITH PASSWORD 'YourSecurePassword123!';

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE tds_tool_db TO tdsadmin;
```

### 1.2 Verify Database Connection
```bash
psql -h localhost -U tdsadmin -d tds_tool_db
```

---

## Step 2: Backend Setup

### 2.1 Navigate to Backend Directory
```bash
cd backend
```

### 2.2 Install Dependencies
```bash
npm install
```

### 2.3 Configure Environment Variables
Create or edit the `.env` file in the `backend` folder:

```env
# Server Configuration
PORT=8001
NODE_ENV=development

# Database Configuration (PostgreSQL - Local)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=tds_tool_db
DB_USER=tdsadmin
DB_PASSWORD=YourSecurePassword123!
DB_SSL=false

# JWT Secret (Change this to a secure random string)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-12345

# Azure Communication Services (Email) - Optional for local testing
# If not configured, email notifications will be logged to console
AZURE_COMMUNICATION_CONNECTION_STRING=your-azure-communication-connection-string
AZURE_COMMUNICATION_FROM_ADDRESS=your-email@azurecomm.net

# Azure Storage (for file uploads) - Optional for local testing
# If not configured, file uploads will be stored locally
AZURE_STORAGE_ACCOUNT_NAME=your-storage-account
AZURE_STORAGE_ACCOUNT_KEY=your-storage-key
AZURE_STORAGE_CONTAINER_NAME=tds-documents

# Frontend URL (for email links)
FRONTEND_URL=http://localhost:3000
```

### 2.4 Run Database Migrations
This will create all required tables:
```bash
npm run start
```
The application will automatically sync the database schema on first run.

### 2.5 Start Backend Server
```bash
# Development mode (with auto-reload)
npm run dev

# OR Production mode
npm run start
```

**Expected Output:**
```
🚀 Server running on http://localhost:8001
✅ Database connected successfully
✅ Database synced
```

### 2.6 Verify Backend is Running
Open browser or use curl:
```bash
curl http://localhost:8001/api/health
```
Should return: `{"status":"ok"}`

---

## Step 3: Frontend Setup

### 3.1 Navigate to Frontend Directory
Open a **new terminal** and navigate:
```bash
cd frontend
```

### 3.2 Install Dependencies
```bash
npm install
```

### 3.3 Configure Environment Variables
Create or edit the `.env` file in the `frontend` folder:

```env
NEXT_PUBLIC_API_URL=http://localhost:8001/api
```

### 3.4 Build the Application (First Time)
```bash
npm run build
```

### 3.5 Start Frontend Server
```bash
# Development mode (with hot-reload)
npm run dev

# OR Production mode
npm run start
```

**Expected Output:**
```
▲ Next.js 14.0.4
- Local:        http://localhost:3000
- Environments: .env

✓ Ready in 2.5s
```

### 3.6 Access the Application
Open browser and go to:
```
http://localhost:3000
```

---

## Step 4: Default Login Credentials

After successful setup, use these credentials to log in:

| Role | Email | Password |
|------|-------|----------|
| Super Admin | dtsuperadmin@activusdesignbuild.in | Admin@123456 |

**Note:** Change the default password after first login for security.

---

## Step 5: Verify Installation

### Checklist
- [ ] Backend server running on `http://localhost:8001`
- [ ] Frontend server running on `http://localhost:3000`
- [ ] Login page loads without errors
- [ ] Can login with Super Admin credentials
- [ ] Dashboard loads after login

---

## Troubleshooting

### Issue 1: Database Connection Failed
**Error:** `ECONNREFUSED 127.0.0.1:5432`

**Solution:**
1. Ensure PostgreSQL service is running:
   - Windows: Check Services → PostgreSQL
   - macOS: `brew services start postgresql`
   - Linux: `sudo systemctl start postgresql`

2. Verify database credentials in `.env`

### Issue 2: Module Not Found
**Error:** `Cannot find module 'xyz'`

**Solution:**
```bash
rm -rf node_modules package-lock.json
npm install
```

### Issue 3: Port Already in Use
**Error:** `EADDRINUSE: address already in use`

**Solution:**
```bash
# Find process using the port
# Windows:
netstat -ano | findstr :8001

# macOS/Linux:
lsof -i :8001

# Kill the process
# Windows:
taskkill /PID <PID> /F

# macOS/Linux:
kill -9 <PID>
```

### Issue 4: CORS Error
**Error:** `Access-Control-Allow-Origin` error in browser console

**Solution:**
Ensure `FRONTEND_URL` in backend `.env` matches your frontend URL:
```env
FRONTEND_URL=http://localhost:3000
```

### Issue 5: JWT Token Invalid
**Error:** `JsonWebTokenError: invalid signature`

**Solution:**
Ensure `JWT_SECRET` in backend `.env` is set and consistent.

---

## Optional: Email Configuration

For email notifications to work (user invitations, password reset), you need Azure Communication Services:

1. Create Azure Communication Services resource in Azure Portal
2. Get the connection string from Azure Portal
3. Update `.env`:
```env
AZURE_COMMUNICATION_CONNECTION_STRING=endpoint=https://your-resource.communication.azure.com/;accesskey=YOUR_KEY
AZURE_COMMUNICATION_FROM_ADDRESS=DoNotReply@your-domain.azurecomm.net
```

**Note:** Without email configuration, the application will still work, but email notifications will only be logged to console.

---

## Optional: File Storage Configuration

For file uploads (TDS documents), you can use:

### Option A: Azure Blob Storage (Recommended for Production)
```env
AZURE_STORAGE_ACCOUNT_NAME=your-storage-account
AZURE_STORAGE_ACCOUNT_KEY=your-storage-key
AZURE_STORAGE_CONTAINER_NAME=tds-documents
```

### Option B: Local Storage (For Testing)
If Azure Storage is not configured, files will be stored in `/uploads` folder locally.

---

## Running Both Servers Together

### Option 1: Two Terminal Windows
- Terminal 1: `cd backend && npm run dev`
- Terminal 2: `cd frontend && npm run dev`

### Option 2: Using Concurrently (Optional)
Install concurrently globally:
```bash
npm install -g concurrently
```

Create a script or run:
```bash
concurrently "cd backend && npm run dev" "cd frontend && npm run dev"
```

---

## Production Deployment Notes

For production deployment:

1. Set `NODE_ENV=production` in backend `.env`
2. Use proper SSL certificates
3. Configure proper database credentials
4. Set strong `JWT_SECRET`
5. Build frontend: `npm run build`
6. Use process manager like PM2 for backend:
   ```bash
   npm install -g pm2
   pm2 start src/index.js --name "tds-backend"
   ```

---

