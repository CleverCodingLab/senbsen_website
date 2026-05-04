/**
 * Public API client for fetching website data and submitting forms.
 * Falls back to mockData when API is unavailable or in development.
 */
import { PUBLIC_API_URL, API_BASE_URL } from './config';
import type { Product, Category, ContactInfo, SocialLinks, FAQ, TeamMember } from '@/data/mockData';
import type { BlogPost } from '@/data/blogPosts';
import {
  products as mockProducts,
  homeProducts as mockHomeProducts,
  categories as mockCategories,
  contactInfo as mockContactInfo,
  socialLinks as mockSocialLinks,
  faqs as mockFaqs,
  teamMembers as mockTeamMembers,
  heroSlides as mockHeroSlides,
} from '@/data/mockData';
import { blogPosts as mockBlogPosts } from '@/data/blogPosts';

const USE_API = true; // Set to false to always use mockData

async function fetchOrFallback<T>(
  url: string,
  fallback: T,
  parser?: (data: unknown) => T
): Promise<T> {
  if (!USE_API) return fallback;
  try {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) throw new Error('API error');
    const json = await res.json();
    const data = json.data ?? json;
    return parser ? parser(data) : (data as T);
  } catch {
    return fallback;
  }
}

export async function fetchProducts(params?: { category?: string; featured?: boolean }): Promise<Product[]> {
  const q = new URLSearchParams();
  if (params?.category && params.category !== 'all') q.set('category', params.category);
  if (params?.featured) q.set('featured', 'true');
  const url = `${PUBLIC_API_URL}/products${q.toString() ? '?' + q : ''}`;
  if (!USE_API) {
    return params?.featured ? mockHomeProducts : mockProducts;
  }

  try {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) throw new Error(`Products API error: ${res.status}`);
    const json = await res.json();
    const data = json.data ?? json;
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Failed to fetch products:', error);
    return [];
  }
}

export async function fetchHomeProducts(): Promise<Product[]> {
  if (!USE_API) return mockHomeProducts;
  try {
    const res = await fetch(`${PUBLIC_API_URL}/home-products`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`Home products API error: ${res.status}`);
    const json = await res.json();
    const data = json.data ?? json;
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Failed to fetch home products:', error);
    return [];
  }
}

export async function fetchBlogPosts(): Promise<BlogPost[]> {
  if (!USE_API) return [];
  try {
    const res = await fetch(`${PUBLIC_API_URL}/blog-posts`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Blog posts API error');
    const json = await res.json();
    const data = json.data ?? json;
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export async function fetchBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  if (!USE_API) {
    return null;
  }
  try {
    const res = await fetch(`${PUBLIC_API_URL}/blog-posts/slug/${encodeURIComponent(slug)}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const json = await res.json();
    return (json.data ?? json) as BlogPost;
  } catch {
    return null;
  }
}

export async function fetchProductBySlug(slug: string): Promise<Product | null> {
  if (!USE_API) {
    return mockProducts.find((p) => p.slug === slug) ?? null;
  }
  try {
    const res = await fetch(`${PUBLIC_API_URL}/products/slug/${encodeURIComponent(slug)}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const json = await res.json();
    return (json.data ?? json) as Product;
  } catch {
    return null;
  }
}

export async function fetchCategories(): Promise<Category[]> {
  return fetchOrFallback(`${PUBLIC_API_URL}/categories`, mockCategories, (d) =>
    Array.isArray(d) ? d : []
  ) as Promise<Category[]>;
}

export async function fetchSettings(): Promise<{
  contactInfo: ContactInfo | null;
  socialLinks: SocialLinks | null;
  heroSlides: unknown;
  teamMembers: TeamMember[] | null;
  faqs: FAQ[] | null;
  videos: unknown;
}> {
  const fallback = {
    contactInfo: mockContactInfo,
    socialLinks: mockSocialLinks,
    heroSlides: mockHeroSlides,
    teamMembers: mockTeamMembers,
    faqs: mockFaqs,
    videos: null,
  };
  return fetchOrFallback(`${PUBLIC_API_URL}/settings`, fallback, (d) => {
    const o = d as Record<string, unknown>;
    return {
      contactInfo: (o.contactInfo ?? fallback.contactInfo) as ContactInfo,
      socialLinks: (o.socialLinks ?? fallback.socialLinks) as SocialLinks,
      heroSlides: o.heroSlides ?? fallback.heroSlides,
      teamMembers: (o.teamMembers ?? fallback.teamMembers) as TeamMember[],
      faqs: (o.faqs ?? fallback.faqs) as FAQ[],
      videos: o.videos ?? fallback.videos,
    };
  });
}

// Form submissions
export async function submitLead(data: {
  name: string;
  mobile: string;
  email?: string;
  city?: string;
  company?: string;
  source?: string;
}): Promise<{ error?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/submit-lead`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) return { error: json.error || 'Failed to submit' };
    return {};
  } catch (e) {
    return { error: (e as Error).message || 'Network error' };
  }
}

export async function submitQuote(data: {
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
  productId?: string;
}): Promise<{ error?: string }> {
  const name = data.name?.trim();
  const email = data.email?.trim();
  const phone = data.phone?.trim();
  if (!name || !email || !phone) {
    return { error: 'Name, email and phone are required' };
  }
  try {
    const res = await fetch(`${API_BASE_URL}/submit-quote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, phone, message: data.message || '', productId: data.productId }),
    });
    const json = await res.json();
    if (!res.ok) return { error: json.error || 'Failed to submit' };
    return {};
  } catch (e) {
    return { error: (e as Error).message || 'Network error' };
  }
}

export async function submitContact(data: {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}): Promise<{ error?: string }> {
  const name = data.name?.trim();
  const email = data.email?.trim();
  const subject = data.subject?.trim();
  const message = data.message?.trim();
  if (!name || !email || !subject || !message) {
    return { error: 'Name, email, subject and message are required' };
  }
  try {
    const res = await fetch(`${API_BASE_URL}/submit-contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, subject, message }),
    });
    const json = await res.json();
    if (!res.ok) return { error: json.error || 'Failed to submit' };
    return {};
  } catch (e) {
    return { error: (e as Error).message || 'Network error' };
  }
}
