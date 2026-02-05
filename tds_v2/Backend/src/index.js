// CRITICAL: dotenv.config() MUST be called BEFORE any imports
// to ensure environment variables are available when modules initialize
import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import sequelize from './database/config.js';
import './models/index.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import projectRoutes from './routes/projects.js';
import tdsRoutes from './routes/tds.js';
import documentRoutes from './routes/documents.js';
import auditRoutes from './routes/audit.js';
import notificationRoutes from './routes/notifications.js';
import projectActivationRoutes from './routes/projectActivation.js';
import bulkUploadRoutes from './routes/bulkUpload.js';
import adminRoutes from './routes/admin.js';
import tdsWorkflowRoutes from './routes/tdsWorkflow.js';
import { logAudit } from './middleware/auditLog.js';
import runMigrations from './run-migrations.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware - Simple CORS Configuration for Azure
app.use(cors({
  origin: [
    'https://activus-tds-frontend.azurewebsites.net',
    'http://localhost:3000',
    'http://localhost:3001'
  ],
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/projects', tdsRoutes);
app.use('/api/projects', documentRoutes);
app.use('/api/projects', projectActivationRoutes);
app.use('/api/projects', tdsWorkflowRoutes);
app.use('/api/projects/:projectId', auditRoutes);  // Project-specific audit logs
app.use('/api/audit', auditRoutes);  // System-wide audit logs
app.use('/api/notifications', notificationRoutes);
app.use('/api/users', bulkUploadRoutes);
app.use('/api/admin', adminRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  
  if (err.name === 'UnauthorizedError') {
    return res.status(401).json({ error: 'Invalid token' });
  }
  
  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: err.message });
  }
  
  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Database connection and server start
async function startServer() {
  try {
    // Test database connection
    await sequelize.authenticate();
    console.log('Database connection established successfully');

    // Run migrations automatically
    console.log('Running automatic database migrations...');
    try {
      await runMigrations();
      console.log('Migrations completed successfully');
    } catch (migrationError) {
      console.warn('Migration warning:', migrationError.message);
      console.log('Continuing server startup...');
    }

    // Sync database (use { alter: true } in development, migrations in production)
    if (process.env.NODE_ENV === 'development') {
      await sequelize.sync({ alter: true });
      console.log('Database synchronized');
    }

    // Start server
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`API URL: http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Unable to start server:', error);
    process.exit(1);
  }
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Promise Rejection:', err);
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received. Closing server gracefully...');
  await sequelize.close();
  process.exit(0);
});

startServer();
