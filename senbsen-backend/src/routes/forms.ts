import { Router } from 'express';
import {
  submitLead,
  submitQuote,
  submitContact,
  validateLead,
  validateQuote,
  validateContact,
} from '../controllers/formController';

const router = Router();

// Public form submission endpoints
router.post('/submit-lead', validateLead, submitLead);
router.post('/submit-quote', validateQuote, submitQuote);
router.post('/submit-contact', validateContact, submitContact);

export default router;