# INSTALLATION GUIDE – TDS Tool (V1)

This document describes the procedure to install and run **TDS Tool – Version 1** in a **local / on-premise environment**. This guide is intended for **client IT teams and system administrators**.

---

## 1. System Requirements

Ensure the local server or machine meets the following requirements:

- **Operating System**: Linux / macOS / Windows
- **Node.js**: v18.x or later
- **npm**: v9+ (or yarn / pnpm)
- **Database**: PostgreSQL / MySQL (as configured)
- **Git**: Latest stable version

---

## 2. Project Structure

```
TDS-Tool-V1/
│
├── tds-tool-backend-main/     # Backend API
│   └── package.json
│
├── tds-tool-frontend-main/    # Frontend Web Application
│   └── package.json
│
└── README.md
```

---

## 3. Backend Installation

### 3.1 Navigate to Backend Directory

```bash
cd tds-tool-backend-main
```

### 3.2 Install Dependencies

```bash
npm install
```

---

### 3.3 Backend Environment Configuration

Create a `.env` file in the backend root:

```env
DATABASE_URL=database_connection_string
PORT=4000
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=1d
```

> ⚠️ Ensure the database server is running and the database is created before starting the backend.

---

### 3.4 Database Setup (If Applicable)

If database migrations are configured:

```bash
npm run migrate
```

---

### 3.5 Start Backend Server

```bash
npm run start
```

Backend will be available at:
```
http://localhost:4000
```

---

## 4. Frontend Installation

### 4.1 Navigate to Frontend Directory

```bash
cd tds-tool-frontend-main
```

### 4.2 Install Dependencies

```bash
npm install
```

---

### 4.3 Frontend Environment Configuration

Create a `.env.local` file:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000
```

---

### 4.4 Start Frontend Server

```bash
npm run dev
```

Frontend will be accessible at:
```
http://localhost:3000
```

---

## 5. Production Deployment (On-Prem)

### 5.1 Backend (Production Mode)

```bash
npm run build
npm run start:prod
```

**Using PM2 (Recommended):**

```bash
npm install -g pm2
pm2 start dist/main.js --name tds-backend
pm2 save
```

---

### 5.2 Frontend (Production Mode)

```bash
npm run build
npm run start
```

Use **Nginx / Apache** as a reverse proxy for HTTPS and port management.

---

## 6. Ports Used

| Service | Port |
|------|------|
| Backend API | 4000 |
| Frontend Web | 3000 |
| Database | 5432 / 3306 |

---

## 7. Common Issues & Fixes

### Backend Not Starting
- Verify `.env` values
- Confirm database connectivity

### Frontend API Errors
- Check `NEXT_PUBLIC_API_BASE_URL`
- Ensure backend service is running

---

## 8. Security & Compliance Notes

- Change all secrets before production deployment
- Restrict database access to internal network
- Use HTTPS (SSL certificates) in production
- Enable periodic database backups

---

## 9. Client Branding & Ownership

This application (**TDS Tool – V1**) is deployed under the **client’s local infrastructure**.

- Source code is provided as per commercial agreement
- Hosting, server security, and backups are managed by the client IT team
- Enhancements or version upgrades follow formal change requests

---

**Document Name**: INSTALLATION.md  
**Document Version**: 1.0 (TDS V1)  
**Prepared For**: Client IT / Local Hosting Team  
**Prepared By**: Brightbox