import { Router } from 'express';
import { authenticateAdmin } from '../middleware/auth';
import { checkAdminRole } from '../controllers/authController';
import {
  getLeads,
  updateLead,
  deleteLead,
  getQuoteRequests,
  updateQuoteRequest,
  deleteQuoteRequest,
  getContactEnquiries,
  updateContactEnquiry,
  deleteContactEnquiry,
  exportData,
  getDashboardStats,
  getRecentLeads,
  getRecentQuotes,
  getLeadTrends,
} from '../controllers/adminController';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/categoriesController';
import {
  getFaqs,
  createFaq,
  updateFaq,
  deleteFaq,
} from '../controllers/faqsController';
import {
  getSettings,
  updateSettings,
} from '../controllers/settingsController';

const router = Router();

// Public admin check (used by frontend)
router.get('/is-admin/:userId', checkAdminRole);

// Apply authentication to all other admin routes
router.use(authenticateAdmin);

// Dashboard stats
router.get('/dashboard/stats', getDashboardStats);
router.get('/dashboard/recent-leads', getRecentLeads);
router.get('/dashboard/recent-quotes', getRecentQuotes);
router.get('/dashboard/lead-trends', getLeadTrends);

// Leads management
router.get('/leads', getLeads);
router.put('/leads/:id', updateLead);
router.delete('/leads/:id', deleteLead);

// Quote requests management
router.get('/quotes', getQuoteRequests);
router.put('/quotes/:id', updateQuoteRequest);
router.delete('/quotes/:id', deleteQuoteRequest);

// Contact enquiries management
router.get('/contacts', getContactEnquiries);
router.put('/contacts/:id', updateContactEnquiry);
router.delete('/contacts/:id', deleteContactEnquiry);

// Categories management
router.get('/categories', getCategories);
router.post('/categories', createCategory);
router.put('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

// FAQs management
router.get('/faqs', getFaqs);
router.post('/faqs', createFaq);
router.put('/faqs/:id', updateFaq);
router.delete('/faqs/:id', deleteFaq);

// Settings management
router.get('/settings', getSettings);
router.put('/settings', updateSettings);

// Export data
router.get('/export-data', exportData);

export default router;
