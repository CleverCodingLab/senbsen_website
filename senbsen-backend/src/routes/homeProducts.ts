import { Router } from 'express';
import { authenticateAdmin } from '../middleware/auth';
import {
  getHomeProducts,
  addHomeProduct,
  updateHomeProduct,
  deleteHomeProduct,
  reorderHomeProducts,
} from '../controllers/homeProductsController';

const router = Router();
router.use(authenticateAdmin);

router.get('/', getHomeProducts);
router.post('/', addHomeProduct);
router.put('/reorder', reorderHomeProducts);
router.put('/:id', updateHomeProduct);
router.delete('/:id', deleteHomeProduct);

export default router;
