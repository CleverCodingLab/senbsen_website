import { describe, it, expect } from 'vitest';
import { PAGE_SEO, buildBlogPostSeo, buildProductDetailSeo } from '../config/pageSeo';

describe('SEO Path and Trailing Slash Consistency', () => {
  it('all static page SEO configs must end with a trailing slash', () => {
    for (const [key, config] of Object.entries(PAGE_SEO)) {
      if (config.path) {
        expect(
          config.path.endsWith('/'),
          `PAGE_SEO.${key}.path "${config.path}" should end with a trailing slash`
        ).toBe(true);
      }
    }
  });

  it('buildBlogPostSeo generates canonical path ending with a trailing slash', () => {
    const post = {
      id: 'test-1',
      title: 'Test Post',
      slug: 'my-test-post',
      section: 'Guides',
      category: 'CNC',
      author: 'Admin',
      date: '2026-09-22',
      readTime: '3 min',
      image: '',
      content: ['Paragraph'],
    };
    const seo = buildBlogPostSeo(post);
    expect(seo.path).toBe('/blog/my-test-post/');
  });

  it('buildProductDetailSeo generates canonical path ending with a trailing slash', () => {
    const product = {
      id: 'prod-1',
      name: 'Panel Saw',
      slug: 'f45dk-panel-saw',
      category: 'Panel Saw',
      categorySlug: 'panel-saw',
      shortDescription: 'Short desc',
      fullDescription: 'Full desc',
      image: '',
      images: [],
      features: [],
    };
    const seo = buildProductDetailSeo(product);
    expect(seo.path).toBe('/products/f45dk-panel-saw/');
  });
});
