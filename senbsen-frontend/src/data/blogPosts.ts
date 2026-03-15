
export type BlogSection = 'company' | 'product';

export type BlogPost = {
  id: string;
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  section: BlogSection;
  image: string;
  images?: string[];
  category: string;
  author: string;
  readTime: string;
  isFeatured?: boolean;
  content: string[];
};

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/['"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');

const makePost = (post: Omit<BlogPost, 'slug'> & { slug?: string }): BlogPost => ({
  ...post,
  slug: post.slug ?? slugify(post.title),
});

const companyContentA = [
  'Senbsen has accelerated its nationwide service network to reduce downtime for manufacturing partners. Regional hubs now coordinate spare availability, field response, and preventive checks so production lines can restart faster after a stop.',
  'This expansion is anchored by clearer service playbooks and standardized diagnostics. Field teams can arrive with the right tools and parts, which shortens on-site troubleshooting and restores throughput more quickly.',
  'Training has also been refreshed to align with current machine capabilities. Technicians learn advanced calibration routines and safety best practices that improve reliability and reduce unplanned maintenance.',
  'The rollout emphasizes visibility and accountability. Customers receive updates on service windows and parts availability, creating a predictable support rhythm that keeps operations running smoothly.',
];

const companyContentB = [
  'Senbsen training programs now focus on real production scenarios, blending classroom guidance with hands-on lab practice. The goal is to build technician confidence before they step onto the shop floor.',
  'Curriculum updates include precision calibration, structured maintenance checks, and practical troubleshooting methods that scale across different machine models.',
  'The program also introduces data-driven maintenance routines so teams can spot early wear and avoid costly downtime.',
  'With standardized certifications, partner sites can maintain consistent service quality even as teams grow or rotate.',
];

const companyContentC = [
  'Senbsen has released energy-efficiency updates across key machine series to reduce idle power use without compromising output.',
  'Smart standby controls and optimized motion routines lower consumption during pauses, while performance during cutting and drilling remains consistent.',
  'Operators now see clearer energy insights on the console, making it easier to plan shifts and track efficiency over time.',
  'These improvements help facilities lower operating costs and meet sustainability goals with minimal workflow changes.',
];

export const blogPosts: BlogPost[] = [
  makePost({
    id: 'company-1',
    title: 'Senbsen expands service network across India',
    date: 'Mar 10, 2026',
    excerpt:
      'New regional hubs improve on-site response time and spare availability for flagship machine lines.',
    section: 'company',
    image: 'https://senbsen.in/storage/uploads/blog/blog.jpg',
    images: ['https://senbsen.in/storage/uploads/blog/blog.jpg', 'https://senbsen.in/storage/uploads/blog/blog.jpg', 'https://senbsen.in/storage/uploads/blog/blog.jpg'],
    category: 'Company News',
    author: 'Senbsen Team',
    readTime: '6 min read',
    isFeatured: true,
    content: companyContentA,
  }),
  makePost({
    id: 'company-2',
    title: 'Senbsen training program reaches 1,000+ technicians',
    date: 'Feb 18, 2026',
    excerpt:
      'A new certification track focuses on preventive maintenance and precision calibration.',
    section: 'company',
    image: 'https://senbsen.in/storage/uploads/blog/blog.jpg',
    images: ['https://senbsen.in/storage/uploads/blog/blog.jpg', 'https://senbsen.in/storage/uploads/blog/blog.jpg', 'https://senbsen.in/storage/uploads/blog/blog.jpg'],
    category: 'Company News',
    author: 'Senbsen Team',
    readTime: '5 min read',
    isFeatured: false,
    content: companyContentB,
  }),
  makePost({
    id: 'company-3',
    title: 'Energy-efficient upgrades for the 6000 series',
    date: 'Jan 28, 2026',
    excerpt:
      'Refined motion control and optimized standby modes reduce power use without sacrificing throughput.',
    section: 'company',
    image: 'https://senbsen.in/storage/uploads/blog/blog.jpg',
    images: ['https://senbsen.in/storage/uploads/blog/blog.jpg', 'https://senbsen.in/storage/uploads/blog/blog.jpg', 'https://senbsen.in/storage/uploads/blog/blog.jpg'],
    category: 'Company News',
    author: 'Senbsen Team',
    readTime: '4 min read',
    isFeatured: false,
    content: companyContentC,
  }),
  makePost({
    id: 'product-1',
    title: 'H9-12 CNC Cutting Center: Precision and stability for high-volume lines',
    date: 'Mar 05, 2026',
    excerpt:
      'Integrated sensor feedback and rapid tool change deliver consistent precision for high-volume lines.',
    section: 'product',
    image: 'https://senbsen.in/storage/uploads/blog/H9-12 Home Page.jpg',
    images: ['https://senbsen.in/storage/uploads/products/H9-12.jpg'],
    category: 'Product Details',
    author: 'Product Team',
    readTime: '7 min read',
    isFeatured: true,
    content: [
      'Senbsen designed the H9-12 to deliver dependable output in CNC cutting lines. CNC cutting machining center for fast and accurate panel cutting and routing operations. The H9-12 is a CNC cutting machining center designed for high-efficiency furniture and modular production. It supports precise cutting, routing, and drilling workflows with stable performance, making it suitable for workshops and production environments requiring consistent output and clean finishing.',
      'In daily production, operators rely on predictable throughput and clean finishes. The H9-12 focuses on stability, repeatable accuracy, and efficient setup so teams can stay on schedule.',
      'Key capabilities include high-efficiency CNC cutting workflow for furniture production, stable machine body for accurate processing, and support for cutting, routing and drilling operations. These features keep changeovers fast and minimize rework across shifts.',
      'This model suits factories scaling cabinet production and looking to keep tolerance drift under control across long shifts.',
      'Senbsen support includes setup guidance, training, and preventive checks to keep productivity stable.',
    ],
  }),
  makePost({
    id: 'product-2',
    title: 'Edge Banding Machine 668S: Stable bonding and premium finishing',
    date: 'Feb 22, 2026',
    excerpt:
      'Upgraded spindle rigidity and dust management keep tolerances tight even on dense panels.',
    section: 'product',
    image: 'https://senbsen.in/storage/uploads/blog/668S home page.jpg',

    category: 'Product Details',
    author: 'Product Team',
    readTime: '6 min read',
    isFeatured: false,
    content: [
      'Senbsen engineered the 668S to deliver stable edge banding output for professional production lines. Industrial edge banding machine for stable bonding and premium trimming, scraping and polishing output. \nThe 668S is engineered for professional furniture production environments requiring stable edge banding performance. It supports a complete workflow including trimming, scraping, and polishing to deliver clean premium edges. The brochure indicates that the glue pot is included in this model configuration.',
      'In daily production, teams rely on consistent bonding and clean finishing. The 668S emphasizes stable feeding and uniform glue application so panels stay aligned through the full workflow.',
      'Key capabilities include stable feeding and pressing for consistent edge alignment, uniform glue application for strong bonding quality, and end cutting for clean panel edge finishing. These features keep rework low and output uniform.',
      'Edge quality stays consistent even during high-volume days, reducing the need for touch-ups.',
      'Workflow-friendly controls allow faster changeovers between panel types and finishes.',
    ],
  }),
  makePost({
    id: 'product-3',
    title: 'Panel Saw F45DK: Optimized routing and streamlined setup',
    date: 'Feb 02, 2026',
    excerpt:
      'Optimized routing paths and streamlined setup reduce downtime between product batches.',
    section: 'product',
    image: 'https://senbsen.in/storage/uploads/blog/F45DK Home page.jpg',
    images: [],
    category: 'Product Details',
    author: 'Product Team',
    readTime: '6 min read',
    isFeatured: false,
    content: [
      'Senbsen built the F45DK for stable, accurate panel cutting in workshop and production environments. Heavy-duty sliding panel saw with auto fence support for accurate and stable cutting.',
      'The F45DK is a heavy-duty sliding panel saw designed for accurate panel cutting and stable workshop performance. Built for reliable daily use, it supports smooth sliding operation and precise cutting results, making it suitable for furniture and modular panel processing applications.',
      'In daily production, operators depend on smooth motion and predictable alignment. The F45DK focuses on steady cutting performance so output remains consistent across long runs.',
      'Key capabilities include a heavy-duty sliding table for stable cutting performance, designed for accurate panel cutting and sizing, and smooth operation for workshop and production use. These features keep cuts clean and repeatable.',
      'Workshops benefit from a stable cutting platform that keeps accuracy consistent over long runs.',
      'The machine structure is optimized for daily use without sacrificing finish quality.',
    ],
  }),
  makePost({
    id: 'featured-1',
    title: "Empowering Global Excellence: Senbsen's CNC Training",
    date: 'Nov 10, 2025',
    excerpt: 'How advanced CNC programs build confidence, consistency, and global competitiveness.',
    section: 'company',
    image: 'https://senbsen.in/storage/uploads/blog/blog.jpg',
    images: ['https://senbsen.in/storage/uploads/blog/blog.jpg', 'https://senbsen.in/storage/uploads/blog/blog.jpg', 'https://senbsen.in/storage/uploads/blog/blog.jpg'],
    category: 'Featured',
    author: 'Senbsen Team',
    readTime: '8 min read',
    isFeatured: true,
    content: companyContentB,
  }),
  makePost({
    id: 'featured-2',
    title: 'New-Quality Productive Forces, Forging an Industry',
    date: 'Nov 03, 2025',
    excerpt: 'Modern manufacturing strategies that emphasize precision, agility, and scalability.',
    section: 'company',
    image: 'https://senbsen.in/storage/uploads/blog/blog.jpg',
    images: ['https://senbsen.in/storage/uploads/blog/blog.jpg', 'https://senbsen.in/storage/uploads/blog/blog.jpg', 'https://senbsen.in/storage/uploads/blog/blog.jpg'],
    category: 'Featured',
    author: 'Senbsen Team',
    readTime: '7 min read',
    isFeatured: false,
    content: companyContentA,
  })
];

const featuredIds = new Set(['featured-1', 'featured-2']);

export const featuredPosts = blogPosts.filter((post) => post.isFeatured || featuredIds.has(post.id));

export const getBlogPostBySlug = (slug: string) =>
  blogPosts.find((post) => post.slug === slug);
