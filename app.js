/**
 * MediConnect — Production Application Entry Point
 *
 * Clean bootstrap: env → db → middleware stack → routes → socket → listen
 * No business logic here — everything delegated to src/
 */

import dotenv from 'dotenv';
dotenv.config(); // Must be first — loads env vars before any imports that use them

import { validateEnv } from './src/config/env.js';
validateEnv(); // Fail fast if required env vars are missing

import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import helmet from 'helmet';
import cors from 'cors';
import mongoSanitize from 'express-mongo-sanitize';
import xss from 'xss-clean';
import compression from 'compression';
import morgan from 'morgan';

import connectDB from './src/config/db.js';
import { initSocket } from './src/socket/index.js';
import { apiLimiter } from './src/middleware/rateLimiter.js';
import errorHandler from './src/middleware/errorHandler.js';
import { sendError } from './src/utils/apiResponse.js';

// Route imports
import viewRoutes from './src/routes/view.routes.js';
import authRoutes from './src/routes/auth.routes.js';
import patientRoutes from './src/routes/patient.routes.js';
import doctorRoutes from './src/routes/doctor.routes.js';

// ── Setup ─────────────────────────────────────────────────────────────────
const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

// ── Database ──────────────────────────────────────────────────────────────
await connectDB(process.env.DATABASE_URL);

// ── Security Middleware ────────────────────────────────────────────────────
// Helmet sets security-relevant HTTP response headers
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: [
          "'self'",
          "'unsafe-inline'", // Required for inline scripts in EJS views
          'https://cdn.jsdelivr.net',
          'https://cdnjs.cloudflare.com',
          'https://cdn.socket.io',
          'https://fonts.googleapis.com',
          'https://unpkg.com',
        ],
        styleSrc: [
          "'self'",
          "'unsafe-inline'",
          'https://cdn.jsdelivr.net',
          'https://cdnjs.cloudflare.com',
          'https://fonts.googleapis.com',
          'https://unpkg.com',
        ],
        fontSrc: [
          "'self'",
          'https://fonts.gstatic.com',
          'https://cdnjs.cloudflare.com',
        ],
        imgSrc: ["'self'", 'data:', 'https://tile.openstreetmap.org', 'https://*.tile.openstreetmap.org'],
        connectSrc: [
          "'self'",
          'https://nominatim.openstreetmap.org',
          'https://overpass-api.de',
          process.env.CLIENT_ORIGIN || 'http://localhost:3000',
        ],
        mediaSrc: ["'self'"],
        frameSrc: ["'none'"],
      },
    },
    // WHY: Prevent clickjacking attacks
    frameguard: { action: 'deny' },
  })
);

// WHY: Restrict CORS to known origin instead of wildcard '*'
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);

// WHY: Prevents NoSQL injection (e.g., { "$gt": "" } in query strings)
app.use(mongoSanitize());

// WHY: Strips HTML tags to prevent XSS via stored content
app.use(xss());

// ── Performance Middleware ─────────────────────────────────────────────────
// WHY: Compresses responses, reducing bandwidth by ~70% for text payloads
app.use(compression());

// ── Logging ───────────────────────────────────────────────────────────────
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// ── Body Parsing ──────────────────────────────────────────────────────────
// WHY: Removed body-parser (deprecated). Express 4.16+ includes this built-in.
app.use(express.json({ limit: '10kb' })); // Limit body size to prevent DoS
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// ── View Engine ───────────────────────────────────────────────────────────
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ── Static Files ──────────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, 'public')));

// ── Routes ────────────────────────────────────────────────────────────────
// Apply general rate limiter to all API routes
app.use('/api', apiLimiter);

// Page routes
app.use('/', viewRoutes);

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/patient', patientRoutes);
app.use('/api/doctor', doctorRoutes);

// ── 404 Handler ───────────────────────────────────────────────────────────
app.use((req, res) => {
  if (req.accepts('html')) {
    return res.status(404).render('404');
  }
  return sendError(res, { statusCode: 404, message: 'Route not found' });
});

// ── Global Error Handler ──────────────────────────────────────────────────
// Must be registered AFTER all routes
app.use(errorHandler);

// ── HTTP Server + Socket.io ───────────────────────────────────────────────
const server = http.createServer(app);
initSocket(server);

server.listen(PORT, () => {
  console.log(`\n🚀  MediConnect server running`);
  console.log(`   Local:   http://localhost:${PORT}`);
  console.log(`   Mode:    ${process.env.NODE_ENV || 'development'}\n`);
});

// ── Graceful Shutdown ─────────────────────────────────────────────────────
// WHY: Ensures DB connections close cleanly; prevents data corruption
const gracefulShutdown = (signal) => {
  console.log(`\n⚠️  Received ${signal}. Graceful shutdown...`);
  server.close(() => {
    console.log('✅  HTTP server closed');
    process.exit(0);
  });
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// WHY: Catch unhandled promise rejections — log and exit instead of running in broken state
process.on('unhandledRejection', (reason) => {
  console.error('💥  Unhandled Rejection:', reason);
  server.close(() => process.exit(1));
});

export default app;