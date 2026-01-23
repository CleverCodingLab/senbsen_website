import { Request, Response } from 'express';
import { prisma } from '../utils/database';
import { ApiResponse } from '../types';
import { formatIST } from '../utils/time';

interface DashboardStats {
  leads: number;
  quotes: number;
  contacts: number;
  products: number;
  newLeadsToday: number;
  pendingQuotes: number;
}

// Get dashboard statistics
export const getDashboardStats = async (req: Request, res: Response<ApiResponse>): Promise<void> => {
  try {
    // Get counts for all entities
    const [leadsCount, quotesCount, contactsCount, productsCount] = await Promise.all([
      prisma.lead.count(),
      prisma.quoteRequest.count(),
      prisma.contactEnquiry.count(),
      prisma.product.count(),
    ]);

    // Get new leads today
    // Calculate today's range in IST, then convert to UTC for DB query
    const now = new Date();
    const istString = now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' });
    const istNow = new Date(istString);

    const istStart = new Date(istNow);
    istStart.setHours(0, 0, 0, 0);
    const istEnd = new Date(istStart);
    istEnd.setDate(istEnd.getDate() + 1);

    // Convert IST boundaries back to UTC instants
    const utcStart = new Date(istStart.toLocaleString('en-US', { timeZone: 'UTC' }));
    const utcEnd = new Date(istEnd.toLocaleString('en-US', { timeZone: 'UTC' }));

    const newLeadsToday = await prisma.lead.count({
      where: {
        createdAt: {
          gte: utcStart,
          lt: utcEnd,
        },
      },
    });

    // Get pending quotes
    const pendingQuotes = await prisma.quoteRequest.count({
      where: {
        status: 'pending',
      },
    });

    const stats: DashboardStats = {
      leads: leadsCount,
      quotes: quotesCount,
      contacts: contactsCount,
      products: productsCount,
      newLeadsToday,
      pendingQuotes,
    };

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard statistics' });
  }
};

// Get recent leads
export const getRecentLeads = async (req: Request, res: Response<ApiResponse>): Promise<void> => {
  try {
    const recentLeads = await prisma.lead.findMany({
      take: 5,
      orderBy: {
        createdAt: 'desc',
      },
      select: {
        id: true,
        name: true,
        email: true,
        mobile: true,
        city: true,
        createdAt: true,
      },
    });

    res.json({
      success: true,
      data: recentLeads,
    });
  } catch (error) {
    console.error('Recent leads error:', error);
    res.status(500).json({ error: 'Failed to fetch recent leads' });
  }
};

// Get recent quotes
export const getRecentQuotes = async (req: Request, res: Response<ApiResponse>): Promise<void> => {
  try {
    const recentQuotes = await prisma.quoteRequest.findMany({
      take: 5,
      orderBy: {
        createdAt: 'desc',
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        status: true,
        createdAt: true,
        product: {
          select: {
            name: true,
          },
        },
      },
    });

    res.json({
      success: true,
      data: recentQuotes,
    });
  } catch (error) {
    console.error('Recent quotes error:', error);
    res.status(500).json({ error: 'Failed to fetch recent quotes' });
  }
};