import { Router } from 'express';
import { authenticateAdmin } from '../middleware/auth';
import {
  getDashboardStats,
  getRecentLeads,
  getRecentQuotes,
} from '../controllers/dashboardController';

const router = Router();

// Apply admin authentication to all dashboard routes
router.use(authenticateAdmin);

// Dashboard statistics
router.get('/stats', getDashboardStats);

// Recent data
router.get('/recent-leads', getRecentLeads);
router.get('/recent-quotes', getRecentQuotes);

export default router;