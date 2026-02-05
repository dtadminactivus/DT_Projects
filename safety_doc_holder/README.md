# Safety Document Holder

## Overview
The **Safety Document Holder** is a secure document management system designed to store, manage, and control access to sensitive safety documents. This system ensures that documents are only accessible by authorized users with detailed activity tracking and strict security measures.

## Features

### 1. **Authentication & Security**
- OTP-based login for users and administrators.
- Auto logout after a predefined period of inactivity.
- Role-based access control (RBAC) to manage document access.
- Secure API calls with token validation.

### 2. **User Management**
- Super Admin can send email invitations to onboard new users.
- Admins can activate/deactivate user accounts.

### 3. **Document Management**
- Upload, view, and manage safety documents.
- Store documents securely with restricted access.
- Users can only view or download documents based on permissions.
- Prevent screenshots while viewing documents.

### 4. **Access Control & Permissions**
- Assign view/download permissions to specific users.
- Restrict unauthorized access using pre-signed URLs with expiration.
- Generate role-based access for sensitive documents.

### 5. **Activity Logging & Audit Trail**
- Log user activities (login, document view, download).

## Project Structure
This project follows a monorepo structure using TurboRepo for managing both frontend and backend.

### Directory Structure
```
safety-doc-holder/
├── apps/
│   ├── backend/       # Backend API (NestJS, MongoDB, AWS S3)
│   ├── frontend/      # Frontend (Next.js)
├── packages/
│   ├── eslint-config/ # Shared ESLint configuration
│   ├── typescript-config/ # Shared TypeScript configuration
├── .gitignore
├── package.json
├── turbo.json
├── README.md
```

## Technology Stack
- **Frontend**: Next.js, TailwindCSS, TypeScript
- **Backend**: NestJS, MongoDB (NoSQL), Prisma ORM
- **Storage**: AWS S3 (with Pre-signed URLs for access control)
- **Authentication**: OTP-based login (email verification)
- **Security**: JWT-based authentication, Role-based access control (RBAC), Audit logs

## Installation

### Prerequisites
Before you begin, ensure you have the following installed:
- **Node.js**
- **npm** or **yarn**
- **MongoDB** (local or cloud instance)
- **AWS S3** (for secure file storage)

### Setup
1. Clone the repository:
```bash
git clone https://github.com/Dhanush1357/safety-doc-holder.git
cd safety-doc-holder
```

2. Install dependencies:
```bash
npm install
```

3. Follow the steps in the backend & frontend README :

4. Run the development environment in the root of the project:
```bash
npm run dev
```

## Security Measures
✅ **Role-Based Access Control (RBAC)** to restrict unauthorized access.  
✅ **Pre-signed URLs** for document downloads with expiration.  
✅ **Prevent Screenshot Capture** using CSS & JavaScript.  
✅ **Audit Logs** for tracking document access and modifications.  
✅ **Auto Logout** for inactive sessions.  

## Contributing

1. Fork the repository.
2. Create a new branch for your feature/bugfix.
3. Write tests for new features or bug fixes.
4. Make changes to the code.
5. Run the tests and ensure everything works.
6. Create a pull request.

### Commit Message Convention
- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation update
- `style:` Code formatting
- `refactor:` Code refactoring
- `test:` Add or update tests
- `chore:` Maintenance tasks
