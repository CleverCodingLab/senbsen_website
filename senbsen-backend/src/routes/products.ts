import { Router } from 'express';
import { authenticateAdmin } from '../middleware/auth';
import {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories,
} from '../controllers/productsController';

const router = Router();

// Apply authentication to all routes
router.use(authenticateAdmin);

// Product routes
router.get('/', getProducts);
router.get('/:id', getProduct);
router.post('/', createProduct);
router.put('/:id', updateProduct);
router.delete('/:id', deleteProduct);

// Category routes
router.get('/categories/list', getCategories);

export default router;