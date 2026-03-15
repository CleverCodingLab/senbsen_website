/**
 * React Query hooks for website data (products, categories, settings).
 * Fetches from API with fallback to mockData.
 * Uses refetchOnWindowFocus: false to avoid extra requests (rate limit friendly).
 */
import { useQuery } from '@tanstack/react-query';
import {
  fetchProducts,
  fetchProductBySlug,
  fetchHomeProducts,
  fetchBlogPosts,
  fetchBlogPostBySlug,
  fetchCategories,
  fetchSettings,
} from '@/lib/api';
import type { Product, Category } from '@/data/mockData';
import type { BlogPost } from '@/data/blogPosts';

const PUBLIC_QUERY_OPTIONS = {
  refetchOnWindowFocus: false,
  retry: 2,
} as const;

export function useProducts(params?: { category?: string; featured?: boolean }) {
  return useQuery({
    queryKey: ['public-products', params?.category, params?.featured],
    queryFn: () => fetchProducts(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
    placeholderData: [],
    ...PUBLIC_QUERY_OPTIONS,
  });
}

export function useHomeProducts() {
  return useQuery({
    queryKey: ['public-home-products'],
    queryFn: fetchHomeProducts,
    staleTime: 5 * 60 * 1000,
    placeholderData: [],
    ...PUBLIC_QUERY_OPTIONS,
  });
}

export function useBlogPosts() {
  return useQuery({
    queryKey: ['public-blog-posts'],
    queryFn: fetchBlogPosts,
    staleTime: 5 * 60 * 1000,
    placeholderData: [] as BlogPost[],
    ...PUBLIC_QUERY_OPTIONS,
  });
}

export function useBlogPostBySlug(slug: string | undefined) {
  return useQuery({
    queryKey: ['public-blog-post', slug],
    queryFn: () => (slug ? fetchBlogPostBySlug(slug) : Promise.resolve(null)),
    enabled: !!slug,
    ...PUBLIC_QUERY_OPTIONS,
  });
}

export function useProductBySlug(slug: string | undefined) {
  return useQuery({
    queryKey: ['public-product', slug],
    queryFn: () => (slug ? fetchProductBySlug(slug) : Promise.resolve(null)),
    enabled: !!slug,
    ...PUBLIC_QUERY_OPTIONS,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ['public-categories'],
    queryFn: fetchCategories,
    staleTime: 10 * 60 * 1000,
    placeholderData: [],
    ...PUBLIC_QUERY_OPTIONS,
  });
}

export function useSettings() {
  return useQuery({
    queryKey: ['public-settings'],
    queryFn: fetchSettings,
    staleTime: 10 * 60 * 1000,
    ...PUBLIC_QUERY_OPTIONS,
  });
}
