import { Router } from 'express';
import { authenticateAdmin } from '../middleware/auth';
import {
  getBlogPosts,
  addBlogPost,
  updateBlogPost,
  deleteBlogPost,
  reorderBlogPosts,
} from '../controllers/blogPostsController';

const router = Router();
router.use(authenticateAdmin);

router.get('/', getBlogPosts);
router.post('/', addBlogPost);
router.put('/reorder', reorderBlogPosts);
router.put('/:id', updateBlogPost);
router.delete('/:id', deleteBlogPost);

export default router;
