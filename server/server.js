import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import appointmentRoutes from './routes/appointments.js';
import adminRoutes from './routes/admin.js';
import authRoutes from './routes/auth.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { startReminderScheduler, getSchedulerStatus } from './services/reminderService.js';
import { loadPendingConfirmations, clearAllScheduledConfirmations } from './services/confirmationScheduler.js';

dotenv.config();

/**
 * Initialize Express App
 */
const app = express();
const PORT = process.env.PORT || 5000;

/**
 * Middleware
 */
const localDevOrigins = ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175', 'http://localhost:5176', 'http://localhost:5177'];
const allowedOrigins = [
  ...new Set([
    ...localDevOrigins,
    ...(process.env.FRONTEND_URL || 'http://localhost:5173')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
  ]),
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`CORS policy does not allow access from origin ${origin}`));
      }
    },
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/**
 * Request logging middleware
 */
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.path}`);
  next();
});

/**
 * Health Check Route
 */
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
  });
});

/**
 * Status Route
 */
app.get('/api/status', (req, res) => {
  res.json({
    success: true,
    environment: process.env.NODE_ENV || 'development',
    reminderScheduler: getSchedulerStatus(),
    timestamp: new Date().toISOString(),
  });
});

/**
 * API Routes
 */
app.use('/api/auth', authRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/admin', adminRoutes);

/**
 * Error Handling
 */
app.use(notFoundHandler);
app.use(errorHandler);

/**
 * Start Server
 */
let server = null;

const gracefulShutdown = async (signal) => {
  console.log(`\n🚦 Received ${signal}. Shutting down gracefully...`);
  stopReminderScheduler();
  clearAllScheduledConfirmations();

  if (server) {
    server.close(() => {
      console.log('✅ HTTP server closed');
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
};

process.once('SIGINT', () => gracefulShutdown('SIGINT'));
process.once('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.once('SIGUSR2', async () => {
  await gracefulShutdown('SIGUSR2');
  process.kill(process.pid, 'SIGUSR2');
});

const startServer = async () => {
  try {
    server = app.listen(PORT);

    server.on('listening', () => {
      console.log('\n╔════════════════════════════════════════════╗');
      console.log('║   Appointment Reminder System - Backend    ║');
      console.log('╚════════════════════════════════════════════╝\n');
      console.log(`✓ Server running on port ${PORT}`);
      console.log(`✓ Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`✓ Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:5173'}`);

      // Start reminder scheduler
      startReminderScheduler();

      // Load and schedule pending confirmations
      loadPendingConfirmations();

      console.log('\n✓ Server is ready to accept requests\n');
    });

    server.on('error', (err) => {
      console.error('✗ Server error:', err.message);
      process.exit(1);
    });
  } catch (error) {
    console.error('✗ Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();

export default app;
