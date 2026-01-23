import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../utils/database';
import { AuthRequest } from '../types';

// JWT authentication middleware
export const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction): void => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'No token provided' });
      return;
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;

    req.user = { id: decoded.id, role: decoded.role };
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Admin authentication middleware (supports both JWT and admin secret)
export const authenticateAdmin = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const adminSecret = req.headers['x-admin-secret'];

    // Simple authentication using admin secret (for development)
    if (adminSecret && adminSecret === process.env.ADMIN_SECRET) {
      req.user = { id: 'admin', role: 'super_admin' };
      return next();
    }

    // JWT authentication
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'No token provided' });
      return;
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;

    // Check if user has admin role
    const userRole = await prisma.userRole.findFirst({
      where: {
        userId: decoded.id,
        role: 'SUPER_ADMIN'
      }
    });

    if (!userRole) {
      res.status(403).json({ error: 'Admin access required' });
      return;
    }

    req.user = { id: decoded.id, role: decoded.role };
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};