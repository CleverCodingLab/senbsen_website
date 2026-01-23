import { Router } from 'express';
import { authenticateAdmin } from '../middleware/auth';
import { checkAdminRole } from '../controllers/authController';
import {
  getLeads,
  updateLead,
  deleteLead,
  getQuoteRequests,
  updateQuoteRequest,
  getContactEnquiries,
  updateContactEnquiry,
  exportData,
  getDashboardStats,
  getRecentLeads,
  getRecentQuotes,
} from '../controllers/adminController';

const router = Router();

// Public admin check (used by frontend)
router.get('/is-admin/:userId', checkAdminRole);

// Apply authentication to all other admin routes
router.use(authenticateAdmin);

// Dashboard stats
router.get('/dashboard/stats', getDashboardStats);
router.get('/dashboard/recent-leads', getRecentLeads);
router.get('/dashboard/recent-quotes', getRecentQuotes);

// Leads management
router.get('/leads', getLeads);
router.put('/leads/:id', updateLead);
router.delete('/leads/:id', deleteLead);

// Quote requests management
router.get('/quotes', getQuoteRequests);
router.put('/quotes/:id', updateQuoteRequest);

// Contact enquiries management
router.get('/contacts', getContactEnquiries);
router.put('/contacts/:id', updateContactEnquiry);

// Export data
router.get('/export-data', exportData);

export default router;