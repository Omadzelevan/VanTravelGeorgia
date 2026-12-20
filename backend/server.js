// backend/server.js
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'path';
import { fileURLToPath } from 'node:url';
import bookingRoutes from './routes/bookings.js';
import contactRoutes from './routes/contact.js';
import { errorHandler, notFoundHandler } from './middleware/error.js';
import { logger } from './utils/logger.js';
import mongoose from 'mongoose';
import tourRoutes from './routes/tours.js';
import adminAuthRoutes from './routes/adminAuth.js';
import emailLogRoutes from './routes/emailLogs.js';
import mediaRoutes from './routes/media.js';
import auditRoutes from './routes/audit.js';
import seoRoutes from './routes/seo.js';
import { processBookingEmails } from './utils/bookingScheduler.js';
import contentRoutes from './routes/content.js';
import siteSettingsRoutes from './routes/settings.js';

dotenv.config({ path: path.resolve(process.cwd(), '.env'), quiet: true });
dotenv.config({ path: path.resolve(process.cwd(), 'backend/.env'), quiet: true });

const app = express();
const PORT = process.env.PORT || 5000;
const configuredOrigins = (
  process.env.CLIENT_URLS ||
  process.env.CLIENT_URL ||
  ''
)
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

// Middleware
app.disable('x-powered-by');
app.set('trust proxy', process.env.TRUST_PROXY_HOPS === '1' ? 1 : false);
app.use((_req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
  next();
});
app.use(cors({
  origin: (origin, callback) => {
    const isLocalDevOrigin = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin || '');
    if (!origin || (process.env.NODE_ENV !== 'production' && isLocalDevOrigin) || configuredOrigins.includes(origin)) {
      callback(null, true);
      return;
    }
    callback(Object.assign(new Error('Origin denied'), { statusCode: 403 }));
  },
  credentials: true
}));
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true }));
app.use((req, res, next) => {
  const startedAt = Date.now();
  res.on('finish', () => {
    logger.info('http_request', {
      method: req.method,
      path: req.route?.path || 'unmatched',
      status: res.statusCode,
      durationMs: Date.now() - startedAt
    });
  });
  next();
});

// Routes
app.use('/api/bookings', bookingRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/tours', tourRoutes);
app.use('/api/admin', adminAuthRoutes);
app.use('/api/email-logs', emailLogRoutes);
app.use('/api/media', mediaRoutes);
app.use('/api/admin/audit', auditRoutes);
app.use('/api/seo', seoRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/settings', siteSettingsRoutes);

// Health check
app.get('/api/health', (req, res) => {
  const ready = mongoose.connection.readyState === 1;
  res.status(process.env.NODE_ENV === 'production' && !ready ? 503 : 200).json({
    status: ready ? 'OK' : 'DEGRADED',
    database: ready ? 'connected' : 'disconnected',
    message: 'VanTravelGeorgia API is running'
  });
});

app.use(notFoundHandler);
app.use(errorHandler);

async function start() {
  if (process.env.NODE_ENV === 'production') {
    const required = ['MONGODB_URI', 'ADMIN_USERNAME', 'ADMIN_PASSWORD_HASH', 'ADMIN_SESSION_SECRET', 'RESEND_API_KEY', 'EMAIL_FROM', 'ADMIN_EMAIL', 'CLIENT_URLS', 'PUBLIC_SITE_URL'];
    const missing = required.filter((key) => !process.env[key]);
    if (missing.length) throw new Error(`Missing production configuration: ${missing.join(', ')}`);
    if (process.env.ADMIN_SESSION_SECRET.length < 32) throw new Error('ADMIN_SESSION_SECRET must be at least 32 characters');
    let publicUrl;
    try { publicUrl = new URL(process.env.PUBLIC_SITE_URL); } catch { throw new Error('PUBLIC_SITE_URL must be a valid HTTPS URL'); }
    if (publicUrl.protocol !== 'https:' || publicUrl.pathname !== '/' || publicUrl.search || publicUrl.hash) throw new Error('PUBLIC_SITE_URL must be the HTTPS site origin without a path');
    for (const origin of process.env.CLIENT_URLS.split(',').map((value) => value.trim()).filter(Boolean)) {
      let parsedOrigin;
      try { parsedOrigin = new URL(origin); } catch { throw new Error('Every CLIENT_URLS entry must be a valid HTTPS origin'); }
      if (parsedOrigin.protocol !== 'https:' || parsedOrigin.origin !== origin) throw new Error('Every CLIENT_URLS entry must be a valid HTTPS origin without a trailing path');
    }
  }
  let mongoUri = process.env.MONGODB_URI;
  if (!mongoUri && process.env.NODE_ENV !== 'production') {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const dbPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '.data/mongodb');
    fs.mkdirSync(dbPath, { recursive: true });
    const localMongo = await MongoMemoryServer.create({ instance: { dbPath, storageEngine: 'wiredTiger' } });
    mongoUri = localMongo.getUri('vantravelgeorgia');
    logger.info('local_database_started', { dbPath });
  }
  if (mongoUri) {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 10_000 });
    logger.info('database_connected');
    processBookingEmails().catch((error) => logger.error('booking_scheduler_failed', { error: error.message }));
    const scheduler = setInterval(() => processBookingEmails().catch((error) => logger.error('booking_scheduler_failed', { error: error.message })), 15 * 60_000);
    scheduler.unref();
  } else if (process.env.NODE_ENV === 'production') {
    throw new Error('MONGODB_URI must be configured in production');
  }
  app.listen(PORT, () => logger.info('server_started', { port: PORT }));
}

if (process.env.NODE_ENV !== 'test') start().catch((error) => {
  logger.error('server_start_failed', { error: error.message });
  process.exitCode = 1;
});

export default app;
 
