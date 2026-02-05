# INSTALLATION GUIDE – Safety Doc Holder System

This document provides step-by-step instructions to install and run the **Safety Doc Holder** application in a **local / on‑premise environment**. This guide is intended for **client IT teams and system administrators**.

---

## 1. System Requirements

Ensure the server or local machine meets the following minimum requirements:

- **Operating System**: Linux / macOS / Windows
- **Node.js**: v18.x or later
- **npm**: v9+ (or yarn / pnpm)
- **Database**: PostgreSQL / MySQL (as configured in environment)
- **Git**: Latest stable version

---

## 2. Project Structure

```
Safety-Doc-Holder-main/
│
├── backend/            # API / Server-side application
├── frontend/           # Web UI application
├── package.json
└── README.md
```

---

## 3. Backend Installation

### 3.1 Navigate to Backend Directory

```bash
cd Safety-Doc-Holder-main/backend
```

### 3.2 Install Dependencies

```bash
npm install
```

---

### 3.3 Environment Configuration

Create a `.env` file in the backend directory:

```env
DATABASE_URL=database_connection_string
PORT=4000
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=1d
```

> ⚠️ Ensure the database service is running and the database is created.

---

### 3.4 Database Setup (If ORM Used)

If migrations are configured:

```bash
npm run migrate
```

---

### 3.5 Start Backend Server

```bash
npm run start
```

Backend will run on:
```
http://localhost:4000
```

---

## 4. Frontend Installation

### 4.1 Navigate to Frontend Directory

```bash
cd Safety-Doc-Holder-main/frontend
```

### 4.2 Install Dependencies

```bash
npm install
```

---

### 4.3 Environment Configuration

Create `.env.local` file:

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

### 5.1 Backend

```bash
npm run build
npm run start:prod
```

**Using PM2 (Recommended):**

```bash
npm install -g pm2
pm2 start dist/main.js --name safety-doc-backend
pm2 save
```

---

### 5.2 Frontend

```bash
npm run build
npm run start
```

Frontend can be placed behind **Nginx / Apache** as a reverse proxy.

---

## 6. Ports Used

| Service | Port |
|------|------|
| Backend API | 4000 |
| Frontend Web | 3000 |
| Database | 5432 / 3306 |

---

## 7. Common Issues & Resolutions

### Backend Not Starting
- Verify `.env` values
- Check database connectivity

### API Not Reachable From Frontend
- Confirm `NEXT_PUBLIC_API_BASE_URL`
- Check firewall / port rules

---

## 8. Security & Compliance Notes

- Change all secrets before production
- Restrict database to internal network
- Use HTTPS with SSL certificates
- Enable scheduled backups

---

## 9. Client Branding & Ownership

This application is deployed under the **client’s local infrastructure**.

- Source code access is provided as per agreement
- Hosting and infrastructure management is handled by client IT
- Any enhancements or upgrades must follow change management

---

**Document Name**: INSTALLATION.md  
**Document Version**: 1.0  
**Prepared For**: Client IT / Local Hosting Team  
**Prepared By**: Brightbox Media

