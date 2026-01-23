import { Request, Response } from 'express';
import { prisma } from '../utils/database';
import { ApiResponse, AuthRequest } from '../types';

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
      categoryId,
      isActive = true,
      isFeatured = false,
      displayOrder = 0,
    } = req.body;

    const product = await prisma.product.create({
      data: {
        name,
        slug,
        shortDescription,
        fullDescription,
        imageUrl,
        categoryId,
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
    const {
      name,
      slug,
      shortDescription,
      fullDescription,
      imageUrl,
      categoryId,
      isActive,
      isFeatured,
      displayOrder,
    } = req.body;

    const product = await prisma.product.update({
      where: { id },
      data: {
        name,
        slug,
        shortDescription,
        fullDescription,
        imageUrl,
        categoryId,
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

    await prisma.product.delete({
      where: { id },
    });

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