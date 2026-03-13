import { AuthRequest } from '../types';
import { Response } from 'express';
import { prisma } from '../utils/database';
import { ApiResponse } from '../types';

const SETTING_KEYS = ['contact_info', 'social_links', 'hero_slides', 'team_members', 'faqs', 'videos'] as const;

export const getSettings = async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const settings = await prisma.adminSettings.findMany();
    const map: Record<string, unknown> = {};
    for (const s of settings) {
      map[s.key] = s.value;
    }
    res.json({ success: true, data: map });
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
};

export const updateSettings = async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const updates = req.body as Record<string, unknown>;
    for (const key of SETTING_KEYS) {
      if (updates[key] !== undefined) {
        await prisma.adminSettings.upsert({
          where: { key },
          create: { id: `set-${key}`, key, value: updates[key] as object },
          update: { value: updates[key] as object },
        });
      }
    }
    const settings = await prisma.adminSettings.findMany();
    const map: Record<string, unknown> = {};
    for (const s of settings) {
      map[s.key] = s.value;
    }
    res.json({ success: true, data: map });
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({ error: 'Failed to update settings' });
  }
};
