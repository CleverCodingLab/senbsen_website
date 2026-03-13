import { AuthRequest } from '../types';
import { Response } from 'express';
import { prisma } from '../utils/database';
import { ApiResponse } from '../types';

export const getFaqs = async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const faqs = await prisma.fAQ.findMany({
      orderBy: { displayOrder: 'asc' },
    });
    res.json({ success: true, data: faqs });
  } catch (error) {
    console.error('Get FAQs error:', error);
    res.status(500).json({ error: 'Failed to fetch FAQs' });
  }
};

export const createFaq = async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const { question, answer, displayOrder = 0 } = req.body;
    const faq = await prisma.fAQ.create({
      data: { question, answer, displayOrder },
    });
    res.status(201).json({ success: true, data: faq });
  } catch (error) {
    console.error('Create FAQ error:', error);
    res.status(500).json({ error: 'Failed to create FAQ' });
  }
};

export const updateFaq = async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const { id } = req.params;
    const { question, answer, displayOrder, isActive } = req.body;
    const updateData: Record<string, unknown> = {};
    if (question !== undefined) updateData.question = question;
    if (answer !== undefined) updateData.answer = answer;
    if (displayOrder !== undefined) updateData.displayOrder = displayOrder;
    if (isActive !== undefined) updateData.isActive = isActive;

    const faq = await prisma.fAQ.update({
      where: { id },
      data: updateData,
    });
    res.json({ success: true, data: faq });
  } catch (error) {
    console.error('Update FAQ error:', error);
    res.status(500).json({ error: 'Failed to update FAQ' });
  }
};

export const deleteFaq = async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const { id } = req.params;
    await prisma.fAQ.delete({ where: { id } });
    res.json({ success: true, message: 'FAQ deleted successfully' });
  } catch (error) {
    console.error('Delete FAQ error:', error);
    res.status(500).json({ error: 'Failed to delete FAQ' });
  }
};
