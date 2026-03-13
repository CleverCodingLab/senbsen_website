import { AuthRequest } from '../types';
import { Response } from 'express';
import { prisma } from '../utils/database';
import { ApiResponse } from '../types';

export const getCategories = async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
      include: { _count: { select: { products: true } } },
    });
    res.json({ success: true, data: categories });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
};

export const createCategory = async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const { name, slug, description } = req.body;
    const lastCategory = await prisma.category.findFirst({
      orderBy: [{ displayOrder: 'desc' }, { createdAt: 'desc' }],
      select: { displayOrder: true },
    });
    const displayOrder = (lastCategory?.displayOrder ?? -1) + 1;

    const cat = await prisma.category.create({
      data: {
        name,
        slug: slug || name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
        description: description || null,
        displayOrder,
      },
    });
    res.status(201).json({ success: true, data: cat });
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ error: 'Failed to create category' });
  }
};

export const updateCategory = async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, slug, description, displayOrder, isActive } = req.body;
    const updateData: Record<string, unknown> = {};
    if (name !== undefined) updateData.name = name;
    if (slug !== undefined) updateData.slug = slug;
    if (description !== undefined) updateData.description = description;
    if (displayOrder !== undefined) updateData.displayOrder = displayOrder;
    if (isActive !== undefined) updateData.isActive = isActive;

    const cat = await prisma.category.update({
      where: { id },
      data: updateData,
    });
    res.json({ success: true, data: cat });
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({ error: 'Failed to update category' });
  }
};

export const deleteCategory = async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const { id } = req.params;
    await prisma.category.delete({ where: { id } });
    res.json({ success: true, message: 'Category deleted successfully' });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ error: 'Failed to delete category' });
  }
};
