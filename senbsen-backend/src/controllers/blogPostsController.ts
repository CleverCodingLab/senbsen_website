import { prisma } from '../utils/database';
import { triggerRebuild, deleteStaticRoute } from '../utils/rebuild';

const normalizeJsonArray = (value: unknown): string[] => {
  if (Array.isArray(value)) return value.map((v) => String(v));
  if (typeof value === 'string' && value.trim()) {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed.map((v) => String(v));
    } catch {
      return value.split('\n').map((v) => v.trim()).filter(Boolean);
    }
  }
  return [];
};

export const getBlogPosts = async (_req: any, res: any) => {
  try {
    const posts = await prisma.blogPost.findMany({
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
    });
    res.json({ success: true, data: posts });
  } catch (error) {
    console.error('Blog posts fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch blog posts' });
  }
};

export const addBlogPost = async (req: any, res: any) => {
  try {
    const {
      title,
      slug,
      excerpt,
      section,
      category,
      author,
      readTime,
      dateLabel,
      imageUrl,
      images,
      content,
      isFeatured,
      isActive,
      displayOrder,
    } = req.body;

    const post = await prisma.blogPost.create({
      data: {
        title,
        slug,
        excerpt: excerpt || null,
        section,
        category,
        author,
        readTime: readTime || null,
        dateLabel: dateLabel || null,
        imageUrl: imageUrl || null,
        images: normalizeJsonArray(images),
        content: normalizeJsonArray(content),
        isFeatured: typeof isFeatured === 'boolean' ? isFeatured : false,
        isActive: typeof isActive === 'boolean' ? isActive : true,
        displayOrder: Number.isFinite(Number(displayOrder)) ? Number(displayOrder) : 0,
      },
    });

    triggerRebuild(['/', '/blog', `/blog/${post.slug}`]);

    res.json({ success: true, data: post });
  } catch (error) {
    console.error('Blog post create error:', error);
    res.status(500).json({ error: 'Failed to create blog post' });
  }
};

export const updateBlogPost = async (req: any, res: any) => {
  try {
    const { id } = req.params;
    const {
      title,
      slug,
      excerpt,
      section,
      category,
      author,
      readTime,
      dateLabel,
      imageUrl,
      images,
      content,
      isFeatured,
      isActive,
      displayOrder,
    } = req.body;

    const oldPost = await prisma.blogPost.findUnique({
      where: { id },
      select: { slug: true }
    });

    const post = await prisma.blogPost.update({
      where: { id },
      data: {
        title,
        slug,
        excerpt: excerpt ?? undefined,
        section,
        category,
        author,
        readTime: readTime ?? undefined,
        dateLabel: dateLabel ?? undefined,
        imageUrl: imageUrl ?? undefined,
        images: images !== undefined ? normalizeJsonArray(images) : undefined,
        content: content !== undefined ? normalizeJsonArray(content) : undefined,
        isFeatured: typeof isFeatured === 'boolean' ? isFeatured : undefined,
        isActive: typeof isActive === 'boolean' ? isActive : undefined,
        displayOrder: Number.isFinite(Number(displayOrder)) ? Number(displayOrder) : undefined,
      },
    });

    if (oldPost && oldPost.slug !== post.slug) {
      deleteStaticRoute(`/blog/${oldPost.slug}`);
    }
    triggerRebuild(['/', '/blog', `/blog/${post.slug}`]);

    res.json({ success: true, data: post });
  } catch (error) {
    console.error('Blog post update error:', error);
    res.status(500).json({ error: 'Failed to update blog post' });
  }
};

// Delete blog post
export const deleteBlogPost = async (req: any, res: any) => {
  try {
    const { id } = req.params;

    const post = await prisma.blogPost.findUnique({
      where: { id },
      select: { slug: true }
    });

    if (!post) {
      return res.status(404).json({ error: 'Blog post not found' });
    }

    await prisma.blogPost.delete({ where: { id } });

    deleteStaticRoute(`/blog/${post.slug}`);
    triggerRebuild(['/', '/blog']);

    res.json({ success: true });
  } catch (error) {
    console.error('Blog post delete error:', error);
    res.status(500).json({ error: 'Failed to delete blog post' });
  }
};

export const reorderBlogPosts = async (req: any, res: any) => {
  try {
    const { orders } = req.body as { orders: { id: string; displayOrder: number }[] };
    if (!Array.isArray(orders)) {
      return res.status(400).json({ error: 'orders must be an array' });
    }
    await prisma.$transaction(
      orders.map((o) =>
        prisma.blogPost.update({ where: { id: o.id }, data: { displayOrder: o.displayOrder } })
      )
    );

    triggerRebuild(['/', '/blog']);

    res.json({ success: true });
  } catch (error) {
    console.error('Blog post reorder error:', error);
    res.status(500).json({ error: 'Failed to reorder blog posts' });
  }
};
