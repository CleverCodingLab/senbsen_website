import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../utils/database';
import { ApiResponse, AuthRequest } from '../types';

// Generate JWT token
const generateToken = (userId: string): string => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET!, {
    expiresIn: process.env.JWT_EXPIRES_IN || '24h'
  } as jwt.SignOptions);
};

// Login endpoint
export const login = async (req: Request, res: Response<ApiResponse>): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      include: {
        roles: {
          select: { role: true }
        }
      }
    });

    if (!user || !user.isActive) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    // Generate token
    const token = generateToken(user.id);

    // Return user info (without password)
    const userResponse = {
      id: user.id,
      email: user.email,
      name: user.name,
    };

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: userResponse,
        token,
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get current user info
export const getMe = async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true,
        updatedAt: true,
      }
    });

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Check if user is admin
export const checkAdminRole = async (req: AuthRequest, res: Response<ApiResponse>): Promise<void> => {
  try {
    const { userId } = req.params;

    if (!userId) {
      res.status(400).json({ error: 'User ID is required' });
      return;
    }

    const userRole = await prisma.userRole.findFirst({
      where: {
        userId,
        role: 'SUPER_ADMIN'
      }
    });

    res.json({
      success: true,
      data: {
        isAdmin: !!userRole
      }
    });
  } catch (error) {
    console.error('Check admin role error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Create initial admin user (one-time setup)
export const createInitialAdmin = async (req: Request, res: Response<ApiResponse>): Promise<void> => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      res.status(400).json({ error: 'Email, password, and name are required' });
      return;
    }

    // Check if any admin already exists
    const existingAdmin = await prisma.userRole.findFirst({
      where: { role: 'SUPER_ADMIN' }
    });

    if (existingAdmin) {
      res.status(400).json({ error: 'Admin user already exists' });
      return;
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create admin user
    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        name,
        password: hashedPassword,
      }
    });

    // Create admin role
    await prisma.userRole.create({
      data: {
        userId: user.id,
        role: 'SUPER_ADMIN'
      }
    });

    res.json({
      success: true,
      message: 'Admin user created successfully',
      data: {
        id: user.id,
        email: user.email,
        name: user.name,
      }
    });
  } catch (error) {
    console.error('Create initial admin error:', error);
    res.status(500).json({ error: 'Failed to create admin user' });
  }
};