import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { login, getMe, createInitialAdmin } from '../controllers/authController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// Login rate limiting - more restrictive for security
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 login attempts per 15 minutes
  message: 'Too many login attempts. Please wait for 15 minutes before trying again.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Public routes
router.post('/login', loginLimiter, login);

// Protected routes
router.get('/me', authenticateToken, getMe);

// Admin setup (one-time use)
router.post('/create-admin', createInitialAdmin);

export default router;