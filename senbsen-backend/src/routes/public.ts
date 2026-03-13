import { Router, Request, Response } from 'express';
import { prisma } from '../utils/database';
import { ApiResponse } from '../types';

const router = Router();

// Public product/category endpoints for the website (no auth required)

// Get all active products
router.get('/products', async (req: Request, res: Response<ApiResponse>): Promise<void> => {
  try {
    const { category, featured } = req.query;

    const where: any = { isActive: true };
    if (category && category !== 'all') {
      where.category = { slug: category };
    }
    if (featured === 'true') {
      where.isFeatured = true;
    }

    const products = await prisma.product.findMany({
      where,
      include: {
        category: {
          select: { id: true, name: true, slug: true },
        },
      },
      orderBy: { displayOrder: 'asc' },
    });

    // Transform to match frontend Product interface
    const transformed = products.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      category: p.category?.name || '',
      categorySlug: p.category?.slug || '',
      shortDescription: p.shortDescription || '',
      fullDescription: p.fullDescription || '',
      image: p.imageUrl || '',
      images: (Array.isArray(p.images) ? p.images : p.images ? JSON.parse(String(p.images)) : []) as string[],
      pdfUrl: p.pdfUrl || undefined,
      videoUrl: p.videoUrl || undefined,
      features: (Array.isArray(p.features) ? p.features : p.features ? JSON.parse(String(p.features)) : []) as string[],
    }));

    res.json({ success: true, data: transformed });
  } catch (error) {
    console.error('Public products error:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// Get single product by slug
router.get('/products/slug/:slug', async (req: Request, res: Response<ApiResponse>): Promise<void> => {
  try {
    const { slug } = req.params;

    const product = await prisma.product.findFirst({
      where: { slug, isActive: true },
      include: {
        category: {
          select: { id: true, name: true, slug: true },
        },
      },
    });

    if (!product) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    const transformed = {
      id: product.id,
      name: product.name,
      slug: product.slug,
      category: product.category?.name || '',
      categorySlug: product.category?.slug || '',
      shortDescription: product.shortDescription || '',
      fullDescription: product.fullDescription || '',
      image: product.imageUrl || '',
      images: (Array.isArray(product.images)
        ? product.images
        : product.images
          ? JSON.parse(String(product.images))
          : []) as string[],
      pdfUrl: product.pdfUrl || undefined,
      videoUrl: product.videoUrl || undefined,
      features: (Array.isArray(product.features)
        ? product.features
        : product.features
          ? JSON.parse(String(product.features))
          : []) as string[],
    };

    res.json({ success: true, data: transformed });
  } catch (error) {
    console.error('Public product by slug error:', error);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

// Get all active categories
router.get('/categories', async (req: Request, res: Response<ApiResponse>): Promise<void> => {
  try {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    const transformed = categories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description || '',
      productCount: c._count.products,
    }));

    res.json({ success: true, data: transformed });
  } catch (error) {
    console.error('Public categories error:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// Get home products (products featured on home page with custom home images)
router.get('/home-products', async (req: Request, res: Response<ApiResponse>): Promise<void> => {
  try {
    const homeProducts = await prisma.homeProduct.findMany({
      where: { product: { isActive: true } },
      include: {
        product: {
          include: {
            category: { select: { id: true, name: true, slug: true } },
          },
        },
      },
      orderBy: { displayOrder: 'asc' },
    });

    const transformed = homeProducts.map((hp) => {
      const p = hp.product;
      const homeImage = hp.homeImageUrl || (Array.isArray(hp.homeImages) && hp.homeImages[0] ? hp.homeImages[0] : null) || p.imageUrl || '';
      return {
        id: p.id,
        name: p.name,
        slug: hp.routeSlug || p.slug,
        category: p.category?.name || '',
        categorySlug: p.category?.slug || '',
        shortDescription: p.shortDescription || '',
        fullDescription: p.fullDescription || '',
        image: homeImage,
        images: (Array.isArray(hp.homeImages) && hp.homeImages.length ? hp.homeImages : [homeImage]) as string[],
        pdfUrl: p.pdfUrl || undefined,
        videoUrl: p.videoUrl || undefined,
        features: (Array.isArray(p.features) ? p.features : p.features ? JSON.parse(String(p.features)) : []) as string[],
      };
    });

    res.json({ success: true, data: transformed });
  } catch (error) {
    console.error('Public home products error:', error);
    res.status(500).json({ error: 'Failed to fetch home products' });
  }
});

// Get website settings (contact, social, hero, team, faqs, videos)
router.get('/settings', async (req: Request, res: Response<ApiResponse>): Promise<void> => {
  try {
    const [settings, faqs] = await Promise.all([
      prisma.adminSettings.findMany(),
      prisma.fAQ.findMany({
        where: { isActive: true },
        orderBy: { displayOrder: 'asc' },
        select: { id: true, question: true, answer: true },
      }),
    ]);
    const map: Record<string, unknown> = {};
    for (const s of settings) {
      map[s.key] = s.value;
    }

    res.json({
      success: true,
      data: {
        contactInfo: map.contact_info ?? null,
        socialLinks: map.social_links ?? null,
        heroSlides: map.hero_slides ?? null,
        teamMembers: map.team_members ?? null,
        faqs,
        videos: map.videos ?? null,
      },
    });
  } catch (error) {
    console.error('Public settings error:', error);
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

export default router;
