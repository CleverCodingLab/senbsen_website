/**
 * Seed script to migrate mockData from frontend to database.
 * Run: npm run seed
 */
import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

// Load seed data from JSON
const seedDataPath = path.join(__dirname, 'seed-data.json');
const seedData = JSON.parse(fs.readFileSync(seedDataPath, 'utf-8'));

const { products, featuredProductSlugs, homeProducts: homeProductsData, teamMembers, heroSlides, videos } = seedData;

const categories = [
  { id: 'cat-1', name: 'CNC Cutting Series', slug: 'cnc-cutting', description: 'High-speed CNC cutting for precision-driven production.' },
  { id: 'cat-2', name: 'Edge Banding  Series', slug: 'edge-banding', description: 'Flawless edge finishing with smart automation.' },
  { id: 'cat-3', name: 'Panel Saw Series', slug: 'panel-saw', description: 'Powerful, accurate panel cutting for daily production.' },
  { id: 'cat-4', name: 'Intelligent Production Line', slug: 'intelligent-production', description: 'Fully automated cutting lines for high-volume manufacturing.' },
  { id: 'cat-5', name: 'Drilling & Boring Machines', slug: 'drilling-boring', description: 'Automated drilling and boring solutions for precision manufacturing.' },
  { id: 'cat-6', name: 'Glue Spreader Machine', slug: 'glue-spreader-machine', description: 'High-precision glue spreading for efficient panel bonding.' },
  { id: 'cat-7', name: 'Panel Sizing Lines', slug: 'panel-sizing-lines', description: 'Automated panel sizing and cutting lines for consistent production.' },
  { id: 'cat-8', name: 'Pin Router Machines', slug: 'pin-router-machines', description: 'Precision pin routing for high-quality joinery.' },
  { id: 'cat-9', name: 'Pressing & Laminating Machines', slug: 'pressing-laminating', description: 'High-precision pressing and laminating for consistent panel quality.' },
];

const faqs = [
  { question: 'What warranty do Senbsen machines come with?', answer: 'All Senbsen woodworking machines come with a comprehensive 2-year warranty covering manufacturing defects and component failures. Extended warranty packages are also available for up to 5 years.' },
  { question: 'Do you provide installation and training services?', answer: 'Yes, we provide complete installation services at your facility along with comprehensive operator training. Our technicians ensure your team is fully equipped to operate the machinery efficiently and safely.' },
  { question: 'What is the typical delivery time for machines?', answer: 'Standard machines are typically delivered within 4-6 weeks from order confirmation. Custom configurations may require 8-12 weeks. We provide regular updates throughout the delivery process.' },
  { question: 'Do you offer financing options?', answer: 'Yes, we partner with leading financial institutions to offer flexible financing solutions including EMI options, lease-to-own programs, and equipment loans tailored to your business needs.' },
  { question: 'What after-sales support is available?', answer: 'We maintain a dedicated service team with 24/7 phone support, on-site service within 48 hours across India, genuine spare parts availability, and preventive maintenance programs to keep your machines running optimally.' },
  { question: 'Can machines be customized for specific requirements?', answer: 'Absolutely! We understand every manufacturing setup is unique. Our engineering team works closely with clients to customize machines according to specific production requirements, space constraints, and integration needs.' },
];

const contactInfo = {
  phones: ['+919187374269', '+918708056233'],
  emails: ['Info@senbsen.in'],
  address: 'Site No. 51, New Katha No. 89, Vaddarahalli Village, Bengaluru - 562130, India',
  workingHours: 'Monday - Saturday: 9:00 AM - 6:00 PM',
  mapEmbedUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3507.9893489917396!2d77.31626297549!3d28.449576893757!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390ce626851f7009%3A0x621185133cfd1ad1!2sFaridabad%2C%20Haryana!5e0!3m2!1sen!2sin!4v1699999999999!5m2!1sen!2sin',
};

const socialLinks = {
  youtube: 'https://youtube.com/@senbsenindia',
  facebook: 'https://www.facebook.com/share/1EHbJy6pJe/',
  instagram: 'https://www.instagram.com/senbsenindia/',
  x: 'https://x.com/senbsenindia',
  linkedin: 'https://linkedin.com/company/senbsenindia',
};

async function seed() {
  console.log('🌱 Starting seed...');

  // Upsert categories
  for (let i = 0; i < categories.length; i++) {
    const c = categories[i];
    await prisma.category.upsert({
      where: { slug: c.slug },
      create: {
        id: c.id,
        name: c.name,
        slug: c.slug,
        description: c.description,
        displayOrder: i,
      },
      update: { name: c.name, description: c.description, displayOrder: i },
    });
  }
  console.log(`✅ Categories: ${categories.length}`);

  // Get category IDs by slug
  const categoryMap: Record<string, string> = {};
  const cats = await prisma.category.findMany();
  for (const cat of cats) {
    categoryMap[cat.slug] = cat.id;
  }

  // Upsert products (all 40 from mockData)
  for (let i = 0; i < products.length; i++) {
    const p = products[i];
    const categoryId = categoryMap[p.categorySlug] || null;
    const isFeatured = featuredProductSlugs && featuredProductSlugs.includes(p.slug);

    await prisma.product.upsert({
      where: { slug: p.slug },
      create: {
        id: p.id,
        name: p.name,
        slug: p.slug,
        categoryId,
        shortDescription: p.shortDescription,
        fullDescription: p.fullDescription,
        imageUrl: p.image,
        images: p.images || [p.image],
        pdfUrl: p.pdfUrl || null,
        videoUrl: p.videoUrl || null,
        features: p.features || [],
        isFeatured: isFeatured ?? false,
        isActive: true,
        displayOrder: i,
      },
      update: {
        categoryId,
        shortDescription: p.shortDescription,
        fullDescription: p.fullDescription,
        imageUrl: p.image,
        images: p.images || [p.image],
        pdfUrl: p.pdfUrl || null,
        videoUrl: p.videoUrl || null,
        features: p.features || [],
        isFeatured: isFeatured ?? false,
        displayOrder: i,
      },
    });
  }
  console.log(`✅ Products: ${products.length} (${featuredProductSlugs?.length || 4} featured for home)`);

  // Upsert home products (products on home page with custom home images)
  if (homeProductsData && Array.isArray(homeProductsData)) {
    const productBySlug = await prisma.product.findMany().then((list) => {
      const m: Record<string, { id: string }> = {};
      for (const p of list) m[p.slug] = p;
      return m;
    });
    for (let i = 0; i < homeProductsData.length; i++) {
      const hp = homeProductsData[i];
      const product = productBySlug[hp.slug];
      if (!product) continue;
      await prisma.homeProduct.upsert({
        where: { productId: product.id },
        create: {
          productId: product.id,
          homeImageUrl: hp.homeImageUrl || null,
          homeImages: hp.homeImages || [hp.homeImageUrl].filter(Boolean),
          displayOrder: i,
        },
        update: {
          homeImageUrl: hp.homeImageUrl || null,
          homeImages: hp.homeImages || [hp.homeImageUrl].filter(Boolean),
          displayOrder: i,
        },
      });
    }
    console.log(`✅ Home products: ${homeProductsData.length}`);
  }

  // Upsert FAQs
  for (let i = 0; i < faqs.length; i++) {
    const f = faqs[i];
    await prisma.fAQ.upsert({
      where: { id: `faq-${i + 1}` },
      create: {
        id: `faq-${i + 1}`,
        question: f.question,
        answer: f.answer,
        displayOrder: i,
      },
      update: { question: f.question, answer: f.answer, displayOrder: i },
    });
  }
  console.log(`✅ FAQs: ${faqs.length}`);

  // Upsert settings
  await prisma.adminSettings.upsert({
    where: { key: 'contact_info' },
    create: { id: 'set-contact', key: 'contact_info', value: contactInfo },
    update: { value: contactInfo },
  });
  await prisma.adminSettings.upsert({
    where: { key: 'social_links' },
    create: { id: 'set-social', key: 'social_links', value: socialLinks },
    update: { value: socialLinks },
  });
  await prisma.adminSettings.upsert({
    where: { key: 'team_members' },
    create: { id: 'set-team', key: 'team_members', value: teamMembers },
    update: { value: teamMembers },
  });
  await prisma.adminSettings.upsert({
    where: { key: 'hero_slides' },
    create: { id: 'set-hero', key: 'hero_slides', value: heroSlides },
    update: { value: heroSlides },
  });
  await prisma.adminSettings.upsert({
    where: { key: 'videos' },
    create: { id: 'set-videos', key: 'videos', value: videos },
    update: { value: videos },
  });
  console.log('✅ Settings: contact_info, social_links, team_members, hero_slides, videos');

  console.log('🎉 Seed completed!');
}

seed()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
