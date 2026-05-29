import { Response } from 'express';
import { prisma } from '../utils/database';
import { ApiResponse, AuthRequest } from '../types';

const STORAGE_BASE_URL = (process.env.STORAGE_BASE_URL || 'https://senbsen.in').replace(/\/+$/, '');
const STORAGE_PRODUCTS_BASE_URL = `${STORAGE_BASE_URL}/storage/uploads/products`;

// const getFileNameFromUrl = (value?: string | null): string | null => {
//   if (!value) return null;
//   const trimmed = value.trim();
//   if (!trimmed) return null;
//   const withoutQuery = trimmed.split('?')[0];
//   const fileName = withoutQuery.split('/').pop();
//   return fileName ? fileName.trim() : null;
// };

// const normalizeImageUrl = (value?: string | null): string | null => {
//   const fileName = getFileNameFromUrl(value);
//   if (!fileName) return null;
//   return `${STORAGE_PRODUCTS_BASE_URL}/${encodeURIComponent(fileName)}`;
// };

// const normalizeImageList = (values: unknown): string[] => {
//   if (!Array.isArray(values)) return [];
//   return values
//     .map((value) => normalizeImageUrl(typeof value === 'string' ? value : null))
//     .filter((value): value is string => Boolean(value));
// };

const getFileNameFromUrl = (value?: string | null): string | null => {
  if (!value) return null;

  const trimmed = value.trim();
  if (!trimmed) return null;

  // Remove query params
  const withoutQuery = trimmed.split('?')[0];

  // Decode existing encoding first
  const decoded = decodeURIComponent(withoutQuery);

  const fileName = decoded.split('/').pop();

  return fileName ? fileName.trim() : null;
};

const normalizeImageUrl = (value?: string | null): string | null => {
  const fileName = getFileNameFromUrl(value);

  if (!fileName) return null;

  // IMPORTANT:
  // Do NOT encode again
  return `${STORAGE_PRODUCTS_BASE_URL}/${fileName}`;
};

const normalizeImageList = (values: unknown): string[] => {
  if (!Array.isArray(values)) return [];

  return values
    .map((value) =>
      normalizeImageUrl(typeof value === 'string' ? value : null)
    )
    .filter((value): value is string => Boolean(value));
};

// Admin: Get all home products
export const getHomeProducts = async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const homeProducts = await prisma.homeProduct.findMany({
      include: {
        product: {
          include: {
            category: { select: { id: true, name: true, slug: true } },
          },
        },
      },
      orderBy: { displayOrder: 'asc' },
    });
    res.json({ success: true, data: homeProducts });
  } catch (error) {
    console.error('Get home products error:', error);
    res.status(500).json({ error: 'Failed to fetch home products' });
  }
};

// Admin: Add product to home
export const addHomeProduct = async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const { productId, routeSlug, homeImageUrl, homeImages } = req.body;

    if (!productId) {
      res.status(400).json({ error: 'productId is required' });
      return;
    }

    const existing = await prisma.homeProduct.findUnique({
      where: { productId },
    });
    if (existing) {
      res.status(400).json({ error: 'Product is already in home products' });
      return;
    }

    const maxOrder = await prisma.homeProduct.aggregate({
      _max: { displayOrder: true },
    });
    const displayOrder = (maxOrder._max.displayOrder ?? -1) + 1;

    const normalizedHomeImageUrl = normalizeImageUrl(homeImageUrl);
    const parsedHomeImages = homeImages ? (Array.isArray(homeImages) ? homeImages : JSON.parse(homeImages)) : [];
    const normalizedHomeImages = normalizeImageList(parsedHomeImages);

    const homeProduct = await prisma.homeProduct.create({
      data: {
        productId,
        routeSlug: routeSlug || null,
        homeImageUrl: normalizedHomeImageUrl,
        homeImages: normalizedHomeImages,
        displayOrder,
      },
      include: {
        product: {
          include: {
            category: { select: { id: true, name: true, slug: true } },
          },
        },
      },
    });

    const normalizedHomeProduct = {
      ...homeProduct,
      homeImageUrl: normalizeImageUrl(homeProduct.homeImageUrl),
      homeImages: normalizeImageList(homeProduct.homeImages),
    };

    res.status(201).json({ success: true, data: normalizedHomeProduct });
  } catch (error) {
    console.error('Add home product error:', error);
    res.status(500).json({ error: 'Failed to add home product' });
  }
};

// Admin: Update home product (home image, order)
export const updateHomeProduct = async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const { id } = req.params;
    const { productId, routeSlug, homeImageUrl, homeImages, displayOrder } = req.body;

    if (productId !== undefined) {
      const duplicate = await prisma.homeProduct.findFirst({
        where: {
          productId,
          NOT: { id },
        },
        select: { id: true },
      });
      if (duplicate) {
        res.status(400).json({ error: 'Selected product is already in home products' });
        return;
      }
    }

    const updateData: Record<string, unknown> = {};
    if (productId !== undefined) updateData.productId = productId;
    if (routeSlug !== undefined) updateData.routeSlug = routeSlug || null;
    if (homeImageUrl !== undefined) updateData.homeImageUrl = normalizeImageUrl(homeImageUrl);
    if (homeImages !== undefined) {
      const parsedHomeImages = Array.isArray(homeImages) ? homeImages : (homeImages ? JSON.parse(homeImages) : []);
      updateData.homeImages = normalizeImageList(parsedHomeImages);
    }
    if (displayOrder !== undefined) updateData.displayOrder = displayOrder;

    const homeProduct = await prisma.homeProduct.update({
      where: { id },
      data: updateData,
      include: {
        product: {
          include: {
            category: { select: { id: true, name: true, slug: true } },
          },
        },
      },
    });

    const normalizedHomeProduct = {
      ...homeProduct,
      homeImageUrl: normalizeImageUrl(homeProduct.homeImageUrl),
      homeImages: normalizeImageList(homeProduct.homeImages),
    };

    res.json({ success: true, data: normalizedHomeProduct });
  } catch (error) {
    console.error('Update home product error:', error);
    res.status(500).json({ error: 'Failed to update home product' });
  }
};

// Admin: Remove product from home
export const deleteHomeProduct = async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const { id } = req.params;
    await prisma.homeProduct.delete({ where: { id } });
    res.json({ success: true, message: 'Removed from home products' });
  } catch (error) {
    console.error('Delete home product error:', error);
    res.status(500).json({ error: 'Failed to remove home product' });
  }
};

// Admin: Reorder home products
export const reorderHomeProducts = async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const { order } = req.body as { order: { id: string; displayOrder: number }[] };
    if (!Array.isArray(order)) {
      res.status(400).json({ error: 'order must be an array of { id, displayOrder }' });
      return;
    }

    await prisma.$transaction(
      order.map(({ id, displayOrder }) =>
        prisma.homeProduct.update({ where: { id }, data: { displayOrder } })
      )
    );

    const homeProducts = await prisma.homeProduct.findMany({
      include: {
        product: {
          include: {
            category: { select: { id: true, name: true, slug: true } },
          },
        },
      },
      orderBy: { displayOrder: 'asc' },
    });

    res.json({ success: true, data: homeProducts });
  } catch (error) {
    console.error('Reorder home products error:', error);
    res.status(500).json({ error: 'Failed to reorder home products' });
  }
};
