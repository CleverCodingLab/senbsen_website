import { Request, Response } from 'express';
import { prisma } from '../utils/database';
import { ApiResponse, AuthRequest } from '../types';
import { triggerRebuild, deleteStaticRoute } from '../utils/rebuild';

const STORAGE_BASE_URL = (process.env.STORAGE_BASE_URL || 'https://senbsen.in').replace(/\/+$/, '');
const STORAGE_PRODUCTS_BASE_URL = `${STORAGE_BASE_URL}/storage/uploads/products`;

const getFileNameFromUrl = (value?: string | null): string | null => {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const withoutQuery = trimmed.split('?')[0];
  const fileName = withoutQuery.split('/').pop();
  return fileName ? fileName.trim() : null;
};

const normalizeImageUrl = (value?: string | null): string | null => {
  const fileName = getFileNameFromUrl(value);
  if (!fileName) return null;
  return `${STORAGE_PRODUCTS_BASE_URL}/${encodeURIComponent(fileName)}`;
};

const normalizePdfUrl = (value?: string | null): string | null => {
  const fileName = getFileNameFromUrl(value);
  if (!fileName) return null;
  return `${STORAGE_PRODUCTS_BASE_URL}/brochures/${encodeURIComponent(fileName)}`;
};

const normalizeImageList = (values: unknown): string[] => {
  if (!Array.isArray(values)) return [];
  return values
    .map((value) => normalizeImageUrl(typeof value === 'string' ? value : null))
    .filter((value): value is string => Boolean(value));
};

// Get products with filtering and pagination
export const getProducts = async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const { search, categoryId, isActive, page = '1', limit = '50' } = req.query;
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    let where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search as string } },
        { slug: { contains: search as string } },
        { shortDescription: { contains: search as string } },
      ];
    }

    if (categoryId && categoryId !== 'all') {
      where.categoryId = categoryId;
    }

    if (isActive !== undefined && isActive !== 'all') {
      where.isActive = isActive === 'true';
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          category: {
            select: { id: true, name: true },
          },
        },
        orderBy: { displayOrder: 'asc' },
        skip,
        take: limitNum,
      }),
      prisma.product.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        products,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
};

// Get single product
export const getProduct = async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const { id } = req.params;

    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: {
          select: { id: true, name: true },
        },
      },
    });

    if (!product) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    res.json({ success: true, data: product });
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
};

// Create product
export const createProduct = async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const {
      name,
      slug,
      shortDescription,
      fullDescription,
      imageUrl,
      images,
      pdfUrl,
      videoUrl,
      features,
      categoryId,
      isActive = true,
      isFeatured = false,
      displayOrder = 0,
    } = req.body;

    const parsedImages = images ? (Array.isArray(images) ? images : JSON.parse(images)) : [];
    const normalizedImages = normalizeImageList(parsedImages);
    const normalizedImageUrl = normalizeImageUrl(imageUrl) || (normalizedImages[0] ?? null);
    const normalizedPdfUrl = normalizePdfUrl(pdfUrl);

    const product = await prisma.product.create({
      data: {
        name,
        slug,
        shortDescription,
        fullDescription,
        imageUrl: normalizedImageUrl,
        images: normalizedImages,
        pdfUrl: normalizedPdfUrl,
        videoUrl: videoUrl || null,
        features: features ? (Array.isArray(features) ? features : JSON.parse(features)) : [],
        categoryId: categoryId || null,
        isActive,
        isFeatured,
        displayOrder,
      },
      include: {
        category: {
          select: { id: true, name: true },
        },
      },
    });

    triggerRebuild(['/', '/products', `/products/${product.slug}`]);

    res.status(201).json({ success: true, data: product });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ error: 'Failed to create product' });
  }
};

// Update product
export const updateProduct = async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const { id } = req.params;
    const body = req.body;
    const {
      name,
      slug,
      shortDescription,
      fullDescription,
      imageUrl,
      images,
      pdfUrl,
      videoUrl,
      features,
      categoryId,
      isActive = body.is_active,
      isFeatured = body.is_featured,
      displayOrder = body.display_order,
    } = body;

    const parsedImages = images !== undefined
      ? (Array.isArray(images) ? images : (images ? JSON.parse(images) : []))
      : undefined;
    const normalizedImages = parsedImages !== undefined ? normalizeImageList(parsedImages) : undefined;
    const normalizedImageUrl = imageUrl !== undefined ? normalizeImageUrl(imageUrl) : undefined;
    const normalizedPdfUrl = pdfUrl !== undefined ? normalizePdfUrl(pdfUrl) : undefined;

    const updateData: any = {
      name,
      slug,
      shortDescription,
      fullDescription,
      imageUrl: normalizedImageUrl,
      pdfUrl: normalizedPdfUrl,
      videoUrl,
      categoryId,
      isActive,
      isFeatured,
      displayOrder,
    };
    if (normalizedImages !== undefined) {
      updateData.images = normalizedImages;
    }
    if (features !== undefined) {
      updateData.features = Array.isArray(features) ? features : (features ? JSON.parse(features) : []);
    }
    if (normalizedImageUrl && !updateData.images?.length) {
      updateData.imageUrl = normalizedImageUrl;
    } else if (updateData.images?.length && !updateData.imageUrl) {
      updateData.imageUrl = updateData.images[0];
    }

    const oldProduct = await prisma.product.findUnique({
      where: { id },
      select: { slug: true },
    });

    const product = await prisma.product.update({
      where: { id },
      data: updateData,
      include: {
        category: {
          select: { id: true, name: true },
        },
      },
    });

    if (oldProduct && oldProduct.slug !== product.slug) {
      deleteStaticRoute(`/products/${oldProduct.slug}`);
    }
    triggerRebuild(['/', '/products', `/products/${product.slug}`]);

    res.json({ success: true, data: product });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ error: 'Failed to update product' });
  }
};

// Delete product
export const deleteProduct = async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const { id } = req.params;

    const product = await prisma.product.findUnique({
      where: { id },
      select: { slug: true },
    });

    if (!product) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    await prisma.product.delete({
      where: { id },
    });

    deleteStaticRoute(`/products/${product.slug}`);
    triggerRebuild(['/', '/products']);

    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ error: 'Failed to delete product' });
  }
};

// Get categories
export const getCategories = async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
    });

    res.json({ success: true, data: categories });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
};
