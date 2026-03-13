import { Request, Response } from 'express';
import { prisma } from '../utils/database';
import { ApiResponse, AuthRequest } from '../types';
import { formatIST } from '../utils/time';

// Get leads with filtering and pagination
export const getLeads = async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const { search, status, page = '1', limit = '50' } = req.query;
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    let where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search as string } },
        { email: { contains: search as string } },
        { mobile: { contains: search as string } },
        { city: { contains: search as string } },
        { company: { contains: search as string } },
      ];
    }

    if (status && status !== 'all') {
      where.status = status;
    }

    const [leads, total] = await Promise.all([
      prisma.lead.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limitNum,
      }),
      prisma.lead.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        leads,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (error) {
    console.error('Get leads error:', error);
    res.status(500).json({ error: 'Failed to fetch leads' });
  }
};

// Update lead status or notes
export const updateLead = async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const { id } = req.params;
    const body = req.body as { status?: string; notes?: string };
    const { status, notes } = body;

    const updateData: any = {};
    if (status !== undefined) updateData.status = status;
    if (notes !== undefined) updateData.notes = notes;

    const lead = await prisma.lead.update({
      where: { id },
      data: updateData,
    });

    res.json({ success: true, data: lead });
  } catch (error) {
    console.error('Update lead error:', error);
    res.status(500).json({ error: 'Failed to update lead' });
  }
};

// Delete lead
export const deleteLead = async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const { id } = req.params;

    await prisma.lead.delete({
      where: { id },
    });

    res.json({ success: true, message: 'Lead deleted successfully' });
  } catch (error) {
    console.error('Delete lead error:', error);
    res.status(500).json({ error: 'Failed to delete lead' });
  }
};

// Get quote requests
export const getQuoteRequests = async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const { search, status, page = '1', limit = '50' } = req.query;
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    let where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search as string } },
        { email: { contains: search as string } },
        { phone: { contains: search as string } },
        { message: { contains: search as string } },
      ];
    }

    if (status && status !== 'all') {
      where.status = status;
    }

    const [quotes, total] = await Promise.all([
      prisma.quoteRequest.findMany({
        where,
        include: {
          product: {
            select: { id: true, name: true, slug: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limitNum,
      }),
      prisma.quoteRequest.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        quotes,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (error) {
    console.error('Get quotes error:', error);
    res.status(500).json({ error: 'Failed to fetch quote requests' });
  }
};

// Update quote request
export const updateQuoteRequest = async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const { id } = req.params;
    const body = req.body as { status?: string; notes?: string };
    const { status, notes } = body;

    const updateData: any = {};
    if (status !== undefined) updateData.status = status;
    if (notes !== undefined) updateData.notes = notes;

    const quote = await prisma.quoteRequest.update({
      where: { id },
      data: updateData,
    });

    res.json({ success: true, data: quote });
  } catch (error) {
    console.error('Update quote error:', error);
    res.status(500).json({ error: 'Failed to update quote request' });
  }
};

// Get contact enquiries
export const getContactEnquiries = async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const { search, status, page = '1', limit = '50' } = req.query;
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    let where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search as string } },
        { email: { contains: search as string } },
        { subject: { contains: search as string } },
        { message: { contains: search as string } },
      ];
    }

    if (status && status !== 'all') {
      where.status = status;
    }

    const [contacts, total] = await Promise.all([
      prisma.contactEnquiry.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limitNum,
      }),
      prisma.contactEnquiry.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        contacts,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (error) {
    console.error('Get contacts error:', error);
    res.status(500).json({ error: 'Failed to fetch contact enquiries' });
  }
};

// Update contact enquiry
export const updateContactEnquiry = async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const { id } = req.params;
    const body = req.body as { status?: string; notes?: string };
    const { status, notes } = body;

    const updateData: any = {};
    if (status !== undefined) updateData.status = status;
    if (notes !== undefined) updateData.notes = notes;

    const contact = await prisma.contactEnquiry.update({
      where: { id },
      data: updateData,
    });

    res.json({ success: true, data: contact });
  } catch (error) {
    console.error('Update contact error:', error);
    res.status(500).json({ error: 'Failed to update contact enquiry' });
  }
};

// Delete contact enquiry
export const deleteContactEnquiry = async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const { id } = req.params;
    await prisma.contactEnquiry.delete({ where: { id } });
    res.json({ success: true, message: 'Contact enquiry deleted successfully' });
  } catch (error) {
    console.error('Delete contact error:', error);
    res.status(500).json({ error: 'Failed to delete contact enquiry' });
  }
};

// Delete quote request
export const deleteQuoteRequest = async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const { id } = req.params;
    await prisma.quoteRequest.delete({ where: { id } });
    res.json({ success: true, message: 'Quote request deleted successfully' });
  } catch (error) {
    console.error('Delete quote error:', error);
    res.status(500).json({ error: 'Failed to delete quote request' });
  }
};

// Export data endpoint
export const exportData = async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const [leads, quotes, contacts] = await Promise.all([
      prisma.lead.findMany({ orderBy: { createdAt: 'desc' } }),
      prisma.quoteRequest.findMany({
        include: { product: { select: { name: true } } },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.contactEnquiry.findMany({ orderBy: { createdAt: 'desc' } }),
    ]);

    // Transform data for CSV export
    const transformedLeads = leads.map((lead: typeof leads[number]) => ({
      id: lead.id,
      name: lead.name,
      mobile: lead.mobile,
      email: lead.email || '',
      city: lead.city || '',
      company: lead.company || '',
      source: lead.source || '',
      status: lead.status || '',
      notes: lead.notes || '',
      createdAt: formatIST(lead.createdAt),
    }));

    const transformedQuotes = quotes.map((quote: typeof quotes[number]) => ({
      id: quote.id,
      name: quote.name,
      phone: quote.phone,
      email: quote.email,
      message: quote.message || '',
      productName: quote.product?.name || '',
      status: quote.status || '',
      notes: quote.notes || '',
      createdAt: formatIST(quote.createdAt),
    }));

    const transformedContacts = contacts.map((contact: typeof contacts[number]) => ({
      id: contact.id,
      name: contact.name,
      email: contact.email,
      subject: contact.subject,
      message: contact.message,
      status: contact.status || '',
      notes: contact.notes || '',
      createdAt: formatIST(contact.createdAt),
    }));

    res.json({
      success: true,
      data: {
        leads: transformedLeads,
        quotes: transformedQuotes,
        contacts: transformedContacts,
      },
    });
  } catch (error) {
    console.error('Export data error:', error);
    res.status(500).json({ error: 'Failed to export data' });
  }
};

// Get dashboard statistics
export const getDashboardStats = async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Get all stats in parallel
    const [leadsCount, quotesCount, contactsCount, productsCount, newLeadsToday, pendingQuotes] = await Promise.all([
      prisma.lead.count(),
      prisma.quoteRequest.count(),
      prisma.contactEnquiry.count(),
      prisma.product.count(),
      prisma.lead.count({
        where: {
          createdAt: {
            gte: today,
            lt: tomorrow,
          },
        },
      }),
      prisma.quoteRequest.count({
        where: {
          status: 'pending',
        },
      }),
    ]);

    res.json({
      success: true,
      data: {
        leads: leadsCount,
        quotes: quotesCount,
        contacts: contactsCount,
        products: productsCount,
        newLeadsToday,
        pendingQuotes,
      },
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
};

// Get recent leads for dashboard
export const getRecentLeads = async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const recentLeads = await prisma.lead.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        mobile: true,
        status: true,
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

// Get recent quote requests for dashboard
export const getRecentQuotes = async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const recentQuotes = await prisma.quoteRequest.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        status: true,
        createdAt: true,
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

// Get lead trends for dashboard (last 14 days)
export const getLeadTrends = async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startDate = new Date(today);
    startDate.setDate(startDate.getDate() - 13); // include today => 14 days total

    const leads = await prisma.lead.findMany({
      where: {
        createdAt: {
          gte: startDate,
        },
      },
      select: {
        createdAt: true,
      },
    });

    const countsByDay = new Map<string, number>();
    for (const lead of leads) {
      const dateKey = lead.createdAt.toISOString().slice(0, 10);
      countsByDay.set(dateKey, (countsByDay.get(dateKey) || 0) + 1);
    }

    const trend = Array.from({ length: 14 }).map((_, idx) => {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + idx);
      const dateKey = date.toISOString().slice(0, 10);

      return {
        date: dateKey,
        label: formatIST(date).split(',')[0], // e.g. Jan 29, 2026
        count: countsByDay.get(dateKey) || 0,
      };
    });

    res.json({
      success: true,
      data: trend,
    });
  } catch (error) {
    console.error('Lead trends error:', error);
    res.status(500).json({ error: 'Failed to fetch lead trends' });
  }
};
