const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const posts = [
  {
    title: 'Senbsen expands service network across India',
    slug: 'senbsen-expands-service-network-across-india',
    excerpt:
      'New regional hubs improve on-site response time and spare availability for flagship machine lines.',
    section: 'company',
    category: 'Company News',
    author: 'Senbsen Team',
    readTime: '6 min read',
    dateLabel: 'Mar 10, 2026',
    imageUrl: 'https://senbsen.in/storage/uploads/blog/blog.jpg',
    images: [
      'https://senbsen.in/storage/uploads/blog/blog.jpg',
      'https://senbsen.in/storage/uploads/blog/blog.jpg',
      'https://senbsen.in/storage/uploads/blog/blog.jpg',
    ],
    content: [
      'Senbsen has accelerated its nationwide service network to reduce downtime for manufacturing partners. Regional hubs now coordinate spare availability, field response, and preventive checks so production lines can restart faster after a stop.',
      'This expansion is anchored by clearer service playbooks and standardized diagnostics. Field teams can arrive with the right tools and parts, which shortens on-site troubleshooting and restores throughput more quickly.',
      'Training has also been refreshed to align with current machine capabilities. Technicians learn advanced calibration routines and safety best practices that improve reliability and reduce unplanned maintenance.',
      'The rollout emphasizes visibility and accountability. Customers receive updates on service windows and parts availability, creating a predictable support rhythm that keeps operations running smoothly.',
    ],
    isFeatured: true,
  },
  {
    title: 'Senbsen training program reaches 1,000+ technicians',
    slug: 'senbsen-training-program-reaches-1-000-technicians',
    excerpt: 'A new certification track focuses on preventive maintenance and precision calibration.',
    section: 'company',
    category: 'Company News',
    author: 'Senbsen Team',
    readTime: '5 min read',
    dateLabel: 'Feb 18, 2026',
    imageUrl: 'https://senbsen.in/storage/uploads/blog/blog.jpg',
    images: [
      'https://senbsen.in/storage/uploads/blog/blog.jpg',
      'https://senbsen.in/storage/uploads/blog/blog.jpg',
      'https://senbsen.in/storage/uploads/blog/blog.jpg',
    ],
    content: [
      'Senbsen training programs now focus on real production scenarios, blending classroom guidance with hands-on lab practice. The goal is to build technician confidence before they step onto the shop floor.',
      'Curriculum updates include precision calibration, structured maintenance checks, and practical troubleshooting methods that scale across different machine models.',
      'The program also introduces data-driven maintenance routines so teams can spot early wear and avoid costly downtime.',
      'With standardized certifications, partner sites can maintain consistent service quality even as teams grow or rotate.',
    ],
    isFeatured: false,
  },
  {
    title: 'Energy-efficient upgrades for the 6000 series',
    slug: 'energy-efficient-upgrades-for-the-6000-series',
    excerpt:
      'Refined motion control and optimized standby modes reduce power use without sacrificing throughput.',
    section: 'company',
    category: 'Company News',
    author: 'Senbsen Team',
    readTime: '4 min read',
    dateLabel: 'Jan 28, 2026',
    imageUrl: 'https://senbsen.in/storage/uploads/blog/blog.jpg',
    images: [
      'https://senbsen.in/storage/uploads/blog/blog.jpg',
      'https://senbsen.in/storage/uploads/blog/blog.jpg',
      'https://senbsen.in/storage/uploads/blog/blog.jpg',
    ],
    content: [
      'Senbsen has released energy-efficiency updates across key machine series to reduce idle power use without compromising output.',
      'Smart standby controls and optimized motion routines lower consumption during pauses, while performance during cutting and drilling remains consistent.',
      'Operators now see clearer energy insights on the console, making it easier to plan shifts and track efficiency over time.',
      'These improvements help facilities lower operating costs and meet sustainability goals with minimal workflow changes.',
    ],
    isFeatured: false,
  },
  {
    title: 'H9-12 CNC Cutting Center: Precision and stability for high-volume lines',
    slug: 'h9-12-cnc-cutting-center-precision-and-stability-for-high-volume-lines',
    excerpt:
      'Integrated sensor feedback and rapid tool change deliver consistent precision for high-volume lines.',
    section: 'product',
    category: 'Product Details',
    author: 'Product Team',
    readTime: '7 min read',
    dateLabel: 'Mar 05, 2026',
    imageUrl: 'https://senbsen.in/storage/uploads/blog/H9-12 Home Page.jpg',
    images: ['https://senbsen.in/storage/uploads/products/H9-12.jpg'],
    content: [
      'Senbsen designed the H9-12 to deliver dependable output in CNC cutting lines. CNC cutting machining center for fast and accurate panel cutting and routing operations. The H9-12 is a CNC cutting machining center designed for high-efficiency furniture and modular production. It supports precise cutting, routing, and drilling workflows with stable performance, making it suitable for workshops and production environments requiring consistent output and clean finishing.',
      'In daily production, operators rely on predictable throughput and clean finishes. The H9-12 focuses on stability, repeatable accuracy, and efficient setup so teams can stay on schedule.',
      'Key capabilities include high-efficiency CNC cutting workflow for furniture production, stable machine body for accurate processing, and support for cutting, routing and drilling operations. These features keep changeovers fast and minimize rework across shifts.',
      'This model suits factories scaling cabinet production and looking to keep tolerance drift under control across long shifts.',
      'Senbsen support includes setup guidance, training, and preventive checks to keep productivity stable.',
    ],
    isFeatured: true,
  },
  {
    title: 'Edge Banding Machine 668S: Stable bonding and premium finishing',
    slug: 'edge-banding-machine-668s-stable-bonding-and-premium-finishing',
    excerpt:
      'Upgraded spindle rigidity and dust management keep tolerances tight even on dense panels.',
    section: 'product',
    category: 'Product Details',
    author: 'Product Team',
    readTime: '6 min read',
    dateLabel: 'Feb 22, 2026',
    imageUrl: 'https://senbsen.in/storage/uploads/blog/668S home page.jpg',
    images: [
      'https://senbsen.in/storage/uploads/products/H9-12.jpg',
      'https://senbsen.in/storage/uploads/products/668S.jpg',
    ],
    content: [
      'Senbsen engineered the 668S to deliver stable edge banding output for professional production lines. Industrial edge banding machine for stable bonding and premium trimming, scraping and polishing output. \nThe 668S is engineered for professional furniture production environments requiring stable edge banding performance. It supports a complete workflow including trimming, scraping, and polishing to deliver clean premium edges. The brochure indicates that the glue pot is included in this model configuration.',
      'In daily production, teams rely on consistent bonding and clean finishing. The 668S emphasizes stable feeding and uniform glue application so panels stay aligned through the full workflow.',
      'Key capabilities include stable feeding and pressing for consistent edge alignment, uniform glue application for strong bonding quality, and end cutting for clean panel edge finishing. These features keep rework low and output uniform.',
      'Edge quality stays consistent even during high-volume days, reducing the need for touch-ups.',
      'Workflow-friendly controls allow faster changeovers between panel types and finishes.',
    ],
    isFeatured: false,
  },
  {
    title: 'Panel Saw F45DK: Optimized routing and streamlined setup',
    slug: 'panel-saw-f45dk-optimized-routing-and-streamlined-setup',
    excerpt:
      'Optimized routing paths and streamlined setup reduce downtime between product batches.',
    section: 'product',
    category: 'Product Details',
    author: 'Product Team',
    readTime: '6 min read',
    dateLabel: 'Feb 02, 2026',
    imageUrl: 'https://senbsen.in/storage/uploads/blog/F45DK Home page.jpg',
    images: [],
    content: [
      'Senbsen built the F45DK for stable, accurate panel cutting in workshop and production environments. Heavy-duty sliding panel saw with auto fence support for accurate and stable cutting.',
      'The F45DK is a heavy-duty sliding panel saw designed for accurate panel cutting and stable workshop performance. Built for reliable daily use, it supports smooth sliding operation and precise cutting results, making it suitable for furniture and modular panel processing applications.',
      'In daily production, operators depend on smooth motion and predictable alignment. The F45DK focuses on steady cutting performance so output remains consistent across long runs.',
      'Key capabilities include a heavy-duty sliding table for stable cutting performance, designed for accurate panel cutting and sizing, and smooth operation for workshop and production use. These features keep cuts clean and repeatable.',
      'Workshops benefit from a stable cutting platform that keeps accuracy consistent over long runs.',
      'The machine structure is optimized for daily use without sacrificing finish quality.',
    ],
    isFeatured: false,
  },
  {
    title: "Empowering Global Excellence: Senbsen's CNC Training",
    slug: 'empowering-global-excellence-senbsens-cnc-training',
    excerpt: 'How advanced CNC programs build confidence, consistency, and global competitiveness.',
    section: 'company',
    category: 'Featured',
    author: 'Senbsen Team',
    readTime: '8 min read',
    dateLabel: 'Nov 10, 2025',
    imageUrl: 'https://senbsen.in/storage/uploads/blog/blog.jpg',
    images: [
      'https://senbsen.in/storage/uploads/blog/blog.jpg',
      'https://senbsen.in/storage/uploads/blog/blog.jpg',
      'https://senbsen.in/storage/uploads/blog/blog.jpg',
    ],
    content: [
      'Senbsen training programs now focus on real production scenarios, blending classroom guidance with hands-on lab practice. The goal is to build technician confidence before they step onto the shop floor.',
      'Curriculum updates include precision calibration, structured maintenance checks, and practical troubleshooting methods that scale across different machine models.',
      'The program also introduces data-driven maintenance routines so teams can spot early wear and avoid costly downtime.',
      'With standardized certifications, partner sites can maintain consistent service quality even as teams grow or rotate.',
    ],
    isFeatured: true,
  },
  {
    title: 'New-Quality Productive Forces, Forging an Industry',
    slug: 'new-quality-productive-forces-forging-an-industry',
    excerpt: 'Modern manufacturing strategies that emphasize precision, agility, and scalability.',
    section: 'company',
    category: 'Featured',
    author: 'Senbsen Team',
    readTime: '7 min read',
    dateLabel: 'Nov 03, 2025',
    imageUrl: 'https://senbsen.in/storage/uploads/blog/blog.jpg',
    images: [
      'https://senbsen.in/storage/uploads/blog/blog.jpg',
      'https://senbsen.in/storage/uploads/blog/blog.jpg',
      'https://senbsen.in/storage/uploads/blog/blog.jpg',
    ],
    content: [
      'Senbsen has accelerated its nationwide service network to reduce downtime for manufacturing partners. Regional hubs now coordinate spare availability, field response, and preventive checks so production lines can restart faster after a stop.',
      'This expansion is anchored by clearer service playbooks and standardized diagnostics. Field teams can arrive with the right tools and parts, which shortens on-site troubleshooting and restores throughput more quickly.',
      'Training has also been refreshed to align with current machine capabilities. Technicians learn advanced calibration routines and safety best practices that improve reliability and reduce unplanned maintenance.',
      'The rollout emphasizes visibility and accountability. Customers receive updates on service windows and parts availability, creating a predictable support rhythm that keeps operations running smoothly.',
    ],
    isFeatured: false,
  },
];

async function run() {
  let index = 0;
  for (const post of posts) {
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      update: {
        ...post,
        images: post.images,
        content: post.content,
        displayOrder: index,
        isActive: true,
      },
      create: {
        ...post,
        images: post.images,
        content: post.content,
        displayOrder: index,
        isActive: true,
      },
    });
    index += 1;
  }
}

run()
  .then(async () => {
    await prisma.$disconnect();
    console.log('Seeded blog posts');
  })
  .catch(async (err) => {
    console.error(err);
    await prisma.$disconnect();
    process.exit(1);
  });
