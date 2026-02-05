# INSTALLATION GUIDE – MoM Management System

This document explains how to install and run the **MoM Management** application in a **local/on‑premise environment**. The setup includes a **Backend (NestJS + Prisma)** and a **Frontend (Next.js)**.

---

## 1. System Requirements

Ensure the server or local machine meets the following requirements:

- **Operating System**: Linux / macOS / Windows
- **Node.js**: v18.x or later
- **npm**: v9+ (or yarn / pnpm)
- **PostgreSQL**: v13+
- **Git**: Latest stable version

---

## 2. Project Structure

```
MoM-Management-main/
│
├── apps/
│   ├── backend/        # NestJS API + Prisma
│   └── frontend/       # Next.js Web Application
│
├── packages/           # Shared ESLint & TS configs
├── package.json        # Turbo monorepo config
└── turbo.json
```

---

## 3. Backend Installation (NestJS)

### 3.1 Navigate to Backend

```bash
cd MoM-Management-main/apps/backend
```

### 3.2 Install Dependencies

```bash
npm install
```

---

### 3.3 Environment Configuration

Create a `.env` file using the example provided:

```bash
cp .env.example .env
```

Update the following values in `.env`:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE"
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1d
MAIL_HOST=
MAIL_PORT=
MAIL_USER=
MAIL_PASSWORD=
FRONTEND_URL=http://localhost:3000
```

> ⚠️ Ensure PostgreSQL is running and the database exists.

---

### 3.4 Prisma Setup & Database Migration

```bash
npx prisma generate
npx prisma migrate deploy
```

(Optional – for local dev only)
```bash
npx prisma migrate dev
```

---

### 3.5 Start Backend Server

```bash
npm run start:dev
```

Backend will be available at:
```
http://localhost:4000
```

---

## 4. Frontend Installation (Next.js)

### 4.1 Navigate to Frontend

```bash
cd MoM-Management-main/apps/frontend
```

### 4.2 Install Dependencies

```bash
npm install
```

---

### 4.3 Environment Configuration

Create a `.env.local` file:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000
```

---

### 4.4 Start Frontend Server

```bash
npm run dev
```

Frontend will be available at:
```
http://localhost:3000
```

---

## 5. Production Deployment (Local Server)

### 5.1 Backend (Production)

```bash
npm run build
npm run start:prod
```

Use **PM2** (recommended):

```bash
npm install -g pm2
pm2 start dist/main.js --name mom-backend
pm2 save
```

---

### 5.2 Frontend (Production)

```bash
npm run build
npm run start
```

Use **PM2** or **Nginx reverse proxy** for production stability.

---

## 6. Ports Used

| Service   | Port |
|---------|------|
| Backend | 4000 |
| Frontend | 3000 |
| PostgreSQL | 5432 |

---

## 7. Common Issues & Fixes

### Prisma Client Error
```bash
npx prisma generate
```

### Database Connection Error
- Check `DATABASE_URL`
- Ensure PostgreSQL service is running

### CORS Issues
- Verify `FRONTEND_URL` in backend `.env`

---

## 8. Security Notes (On‑Prem)

- Change all default secrets
- Restrict DB access to local network
- Use HTTPS via Nginx/SSL in production
- Enable regular DB backups

---

## 9. Support & Maintenance

For upgrades or schema changes:

```bash
npx prisma migrate deploy
```

Restart services after updates.

---

---

## 10. Client Branding & Ownership

This software is deployed as an **on‑premise / locally hosted system** under the client’s infrastructure.

- Source code ownership remains with the client as per agreement
- Hosting, backups, and server security are managed by the client IT team
- Application updates or enhancements require controlled deployment

---

**Document Name**: INSTALLATION.md  
**Document Version**: 1.1  
**Prepared For**: Client Local Hosting / IT Team  
**Deployment Type**: Local / On‑Premise  
**Prepared By**: Brightbox Media

