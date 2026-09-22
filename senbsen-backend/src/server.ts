import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { prisma, ensureISTTimezone } from './utils/database';

// Import routes
import formRoutes from './routes/forms';
import adminRoutes from './routes/admin';
import authRoutes from './routes/auth';
import productsRoutes from './routes/products';
import homeProductsRoutes from './routes/homeProducts';
import blogPostsRoutes from './routes/blogPosts';
import publicRoutes from './routes/public';
import uploadsRoutes from './routes/uploads';

// Load environment variables
dotenv.config();

// Validate required environment variables
const requiredEnvVars = [
  'DATABASE_URL',
  'JWT_SECRET',
  'ADMIN_SECRET'
];

const optionalEnvVars = [
  'PORT',
  'NODE_ENV',
  'ALLOWED_ORIGINS',
  'RESEND_API_KEY',
  'ADMIN_EMAIL',
  'WHATSAPP_API_TOKEN',
  'WHATSAPP_PHONE_NUMBER_ID',
  'GOOGLE_SHEET_ID',
  'GOOGLE_CLIENT_EMAIL',
  'GOOGLE_PRIVATE_KEY',
  'SHEET_NAME'
];

function validateEnvironmentVariables() {
  const missingRequired = requiredEnvVars.filter(varName => !process.env[varName]);

  if (missingRequired.length > 0) {
    console.error('❌ Missing required environment variables:');
    missingRequired.forEach(varName => console.error(`   - ${varName}`));
    console.error('\n💡 Please set these variables in your .env file');
    process.exit(1);
  }

  // Log optional variables status
  console.log('✅ Environment variables validation:');
  console.log(`   - Required variables: ✅ All present`);
  console.log(`   - Optional variables: ${optionalEnvVars.filter(varName => process.env[varName]).length}/${optionalEnvVars.length} configured`);
}

const app = express();
app.set('trust proxy', 1);
const PORT = process.env.PORT || 3000;

// Upload root directory for static serving (actual upload handled in uploads router)
const uploadDir = process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 400, // limit each IP to 400 requests per window (enough for normal browsing)
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Skip rate limiting for admin routes when admin is authenticated (Bearer or x-admin-secret)
    if (req.path.startsWith('/api/admin')) {
      const auth = req.headers.authorization;
      const adminSecret = req.headers['x-admin-secret'];
      if ((auth && auth.startsWith('Bearer ')) || (adminSecret && adminSecret === process.env.ADMIN_SECRET)) {
        return true;
      }
    }
    return false;
  },
});

// Login rate limiting - more restrictive
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 login attempts per windowMs
  message: 'Too many login attempts. Please try again in 15 minutes.',
  standardHeaders: true,
  legacyHeaders: false,
});

// CORS configuration
const corsOptions = {
  origin: process.env.NODE_ENV === 'production'
    ? (process.env.ALLOWED_ORIGINS
      ? process.env.ALLOWED_ORIGINS.split(',').map(origin => origin.trim())
      : ['https://senbsen.in', 'https://www.senbsen.in'])
    : ['http://localhost:4173', 'http://localhost:8080'], // Vite dev server ports only
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-admin-secret'],
};

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https://graph.facebook.com"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));
app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve uploaded assets from the upload root.
// Examples:
//   /storage/uploads/products/...
//   /storage/uploads/team/...
//   /storage/uploads/<hero-file>
app.use('/uploads', express.static(uploadDir));
app.use('/storage/uploads', express.static(uploadDir));

// Apply rate limiting to all requests except auth
app.use('/api/', (req, res, next) => {
  // Skip rate limiting for auth routes (they have their own limiter)
  if (req.path.startsWith('/auth/')) {
    return next();
  }
  return limiter(req, res, next);
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api', formRoutes);
app.use('/api/auth', authRoutes);
app.use('/sitemap.xml', (req, res, next) => {
  req.url = '/sitemap.xml';
  publicRoutes(req, res, next);
});
app.use('/api/public', (req, res, next) => {
  res.setHeader('Cache-Control', 'public, max-age=10, s-maxage=10');
  next();
}, publicRoutes);
// Admin sub-routes must be registered before /api/admin (more specific first)
app.use('/api/admin/home-products', homeProductsRoutes);
app.use('/api/admin/products', productsRoutes);
app.use('/api/admin/blog-posts', blogPostsRoutes);
app.use('/api/admin/uploads', uploadsRoutes);
app.use('/api/admin', adminRoutes);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err.message
  });
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully');
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down gracefully');
  await prisma.$disconnect();
  process.exit(0);
});

async function startServer() {
  try {
    // Validate environment variables
    validateEnvironmentVariables();

    await ensureISTTimezone();
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🕰️ MySQL session time_zone set to +05:30`);
      console.log(`🔒 Security: Helmet enabled, Rate limiting active`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

startServer();

export default app;
