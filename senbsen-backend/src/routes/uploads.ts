import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { authenticateAdmin } from '../middleware/auth';

const router = Router();

// UPLOAD_DIR is the physical root for all public uploads, e.g.
// /var/www/senbsen_main/storage/uploads
const uploadRootDir = process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads');
const productsDir = path.join(uploadRootDir, 'products');
const teamDir = path.join(uploadRootDir, 'team');
const videosDir = path.join(uploadRootDir, 'videos');
const brochuresDir = path.join(productsDir, 'brochures');

const ensureDir = (dir: string) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

[uploadRootDir, productsDir, teamDir, videosDir, brochuresDir].forEach(ensureDir);

const sanitizeFileName = (originalName: string, fallbackExt: string) => {
  const ext = path.extname(originalName) || fallbackExt;
  const base = path.basename(originalName, ext).replace(/[^a-z0-9_-]/gi, '_');
  return `${Date.now()}-${base}${ext}`;
};

const createStorage = (destination: string, fallbackExt: string) =>
  multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, destination),
    filename: (_req, file, cb) => cb(null, sanitizeFileName(file.originalname, fallbackExt)),
  });

const productImageUpload = multer({
  storage: createStorage(productsDir, '.jpg'),
  limits: { fileSize: 5 * 1024 * 1024 },
});

const teamImageUpload = multer({
  storage: createStorage(teamDir, '.jpg'),
  limits: { fileSize: 5 * 1024 * 1024 },
});

const rootImageUpload = multer({
  storage: createStorage(uploadRootDir, '.jpg'),
  limits: { fileSize: 8 * 1024 * 1024 },
});

const pdfUpload = multer({
  storage: createStorage(brochuresDir, '.pdf'),
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  },
});

const videoUpload = multer({
  storage: createStorage(videosDir, '.mp4'),
  limits: { fileSize: 150 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('video/')) {
      cb(null, true);
    } else {
      cb(new Error('Only video files are allowed'));
    }
  },
});

const getPublicUrl = (req: Request, relativePath: string) =>
  `${req.protocol}://${req.get('host')}/storage/uploads/${relativePath}`.replace(/\\/g, '/');

router.post(
  '/products/image',
  authenticateAdmin,
  productImageUpload.single('image'),
  (req: Request, res: Response) => {
    const file = (req as Request & { file?: Express.Multer.File }).file;
    if (!file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    return res.json({ success: true, data: { url: getPublicUrl(req, `products/${file.filename}`) } });
  }
);

router.post(
  '/team/image',
  authenticateAdmin,
  teamImageUpload.single('image'),
  (req: Request, res: Response) => {
    const file = (req as Request & { file?: Express.Multer.File }).file;
    if (!file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    return res.json({ success: true, data: { url: getPublicUrl(req, `team/${file.filename}`) } });
  }
);

router.post(
  '/root/image',
  authenticateAdmin,
  rootImageUpload.single('image'),
  (req: Request, res: Response) => {
    const file = (req as Request & { file?: Express.Multer.File }).file;
    if (!file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    return res.json({ success: true, data: { url: getPublicUrl(req, file.filename) } });
  }
);

router.post(
  '/products/pdf',
  authenticateAdmin,
  pdfUpload.single('file'),
  (req: Request, res: Response) => {
    const file = (req as Request & { file?: Express.Multer.File }).file;
    if (!file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    return res.json({ success: true, data: { url: getPublicUrl(req, `products/brochures/${file.filename}`) } });
  }
);

router.post(
  '/videos',
  authenticateAdmin,
  videoUpload.single('video'),
  (req: Request, res: Response) => {
    const file = (req as Request & { file?: Express.Multer.File }).file;
    if (!file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    return res.json({ success: true, data: { url: getPublicUrl(req, `videos/${file.filename}`) } });
  }
);

export default router;
