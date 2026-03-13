// Environment configuration with validation
const API_URL = import.meta.env.VITE_API_URL;

if (!API_URL && import.meta.env.PROD) {
  throw new Error('VITE_API_URL environment variable is required in production');
}

if (!API_URL && import.meta.env.DEV) {
  console.warn('VITE_API_URL not set, using localhost fallback');
}

// Export validated API URLs
export const API_BASE_URL = API_URL || 'http://localhost:3000/api';
export const ADMIN_API_URL = `${API_BASE_URL}/admin`;
export const PUBLIC_API_URL = `${API_BASE_URL}/public`;

// Environment checks
export const isProduction = import.meta.env.PROD;
export const isDevelopment = import.meta.env.DEV;