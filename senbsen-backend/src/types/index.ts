export interface LeadData {
  name: string;
  mobile: string;
  email?: string;
  city?: string;
  company?: string;
  source?: string;
}

export interface QuoteData {
  name: string;
  phone: string;
  email: string;
  message?: string;
  productId?: string;
}

export interface ContactData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ApiResponse {
  success?: boolean;
  error?: string;
  message?: string;
  id?: string;
  data?: any;
}

import { Request } from 'express';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    role: string;
  };
}