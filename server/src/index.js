import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';

import { requireAuth } from './middleware/authMiddleware.js';
import { apiRateLimiter } from './middleware/rateLimiter.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

import healthRoutes from './routes/healthRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import planRoutes from './routes/planRoutes.js';
import profileRoutes from './routes/profileRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load server/.env even when launched from the repository root (`node server/src/index.js`)
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';
const RENDER_EXTERNAL_URL = process.env.RENDER_EXTERNAL_URL || '';

// Trust Render's reverse proxy so express-rate-limit reads real client IPs correctly
if (process.env.NODE_ENV === 'production' || RENDER_EXTERNAL_URL) {
  app.set('trust proxy', 1);
}

// Security headers with CSP configured to support Google Fonts, Recharts styles, and Supabase
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        imgSrc: ["'self'", 'data:', 'blob:'],
        connectSrc: ["'self'", 'https://*.supabase.co', 'wss://*.supabase.co'],
      },
    },
  })
);

// Strict CORS scoped to CLIENT_URL (+ RENDER_EXTERNAL_URL when deployed on Render)
const allowedOrigins = [
  ...CLIENT_URL.split(',').map((o) => o.trim()),
  RENDER_EXTERNAL_URL.trim(),
]
  .filter(Boolean)
  .map((o) => o.replace(/\/+$/, ''));

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin.replace(/\/+$/, ''))) {
        return callback(null, true);
      }
      const err = new Error(`CORS blocked for origin: ${origin}`);
      err.statusCode = 403;
      return callback(err);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Parse JSON with safe body limit
app.use(express.json({ limit: '1mb' }));

// General API rate limit
app.use('/api', apiRateLimiter);

// Public health check
app.use('/api/health', healthRoutes);

// Protected API routes (verify Supabase Bearer JWT)
app.use('/api/dashboard', requireAuth, dashboardRoutes);
app.use('/api/plans', requireAuth, planRoutes);
app.use('/api/profile', requireAuth, profileRoutes);

// 404 for unknown API routes
app.use('/api/*', notFoundHandler);

// Serve built React SPA when client/dist exists (single-service deployment)
const clientDistPath = path.resolve(__dirname, '../../client/dist');
const clientIndexPath = path.join(clientDistPath, 'index.html');

if (fs.existsSync(clientIndexPath)) {
  app.use(express.static(clientDistPath));

  // React Router SPA fallback for all non-API GET routes
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    return res.sendFile(clientIndexPath);
  });
}

// Global error handler
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`[PitchCraft AI] Running on http://localhost:${PORT}`);
  console.log(`[PitchCraft AI] Allowed CORS origin(s): ${allowedOrigins.join(', ')}`);
  console.log(
    `[PitchCraft AI] Serving frontend SPA: ${fs.existsSync(clientIndexPath) ? 'YES (client/dist)' : 'NO (API-only mode)'}`
  );
});

export default app;
