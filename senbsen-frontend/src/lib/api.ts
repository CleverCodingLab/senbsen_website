import type { LeadFormData, QuoteFormData, ContactFormData } from "./validations";

import { API_BASE_URL } from './config';

interface LeadData extends LeadFormData {
  source?: string;
}

type QuoteData = QuoteFormData & {
  productId?: string;
};

type ContactData = ContactFormData;

interface ApiResponse {
  success?: boolean;
  error?: string;
  message?: string;
  id?: string;
}

export async function submitLead(data: LeadData): Promise<ApiResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/submit-lead`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json();
      return { error: errorData.error || "Failed to submit lead" };
    }

    const responseData = await response.json();
    return { success: true, ...responseData };
  } catch (err) {
    console.error("Lead submission exception:", err);
    return { error: "An unexpected error occurred" };
  }
}

export async function submitQuote(data: QuoteData): Promise<ApiResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/submit-quote`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json();
      return { error: errorData.error || "Failed to submit quote request" };
    }

    const responseData = await response.json();
    return { success: true, ...responseData };
  } catch (err) {
    console.error("Quote submission exception:", err);
    return { error: "An unexpected error occurred" };
  }
}

export async function submitContact(data: ContactData): Promise<ApiResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/submit-contact`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json();
      return { error: errorData.error || "Failed to submit message" };
    }

    const responseData = await response.json();
    return { success: true, ...responseData };
  } catch (err) {
    console.error("Contact submission exception:", err);
    return { error: "An unexpected error occurred" };
  }
}