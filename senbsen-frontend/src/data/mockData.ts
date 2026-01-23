// Mock data - In production, this will come from the database via APIs
import sawMachine from '@/assets/products/saw-machine.jpg';
import cncMachine from '@/assets/products/cnc-machine.jpg';
import edgeBanding from '@/assets/products/edge-banding.jpg';
import drillingMachine from '@/assets/products/drilling-machine.jpg';

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: string;
  categorySlug: string;
  shortDescription: string;
  fullDescription: string;
  image: string;
  images: string[];
  pdfUrl?: string;
  videoUrl?: string;
  features: string[];
  specifications: Record<string, string>;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  productCount: number;
}

export interface FAQ {
  id: string;
  question: string;
  answer: string;
}

export interface Video {
  id: string;
  title: string;
  type: 'product' | 'promotional' | 'process';
  thumbnail: string;
  videoUrl: string;
  duration: string;
}

export interface ContactInfo {
  phones: string[];
  emails: string[];
  address: string;
  workingHours: string;
  mapEmbedUrl: string;
}

export interface SocialLinks {
  youtube: string;
  facebook: string;
  instagram: string;
  x: string;
  tiktok: string;
  linkedin: string;
}

export const categories: Category[] = [
  { id: '1', name: 'Saw Tech', slug: 'saw-tech', description: 'High-precision panel saws for accurate cuts', productCount: 8 },
  { id: '2', name: 'Nesting Tech', slug: 'nesting-tech', description: 'CNC nesting solutions for optimal material usage', productCount: 6 },
  { id: '3', name: 'Banding Machine', slug: 'banding-machine', description: 'Edge banding machines for perfect finishes', productCount: 10 },
  { id: '4', name: 'Drilling Tech', slug: 'drilling-tech', description: 'Multi-head drilling machines for precision boring', productCount: 7 },
  { id: '5', name: 'Automation', slug: 'automation', description: 'Automated production line solutions', productCount: 5 },
  { id: '6', name: 'Project Planning', slug: 'project-planning', description: 'Complete factory planning solutions', productCount: 4 },
];

export const products: Product[] = [
  {
    id: '1',
    name: 'KDT Panel Saw Pro 3200',
    slug: 'kdt-panel-saw-pro-3200',
    category: 'Saw Tech',
    categorySlug: 'saw-tech',
    shortDescription: 'High-precision sliding table panel saw with digital fence system',
    fullDescription: 'The KDT Panel Saw Pro 3200 represents the pinnacle of panel saw technology. Featuring a robust sliding table system, digital fence positioning, and a powerful 7.5kW main motor, this machine delivers exceptional cutting accuracy and efficiency for professional woodworking operations.',
    image: sawMachine,
    images: [sawMachine, sawMachine, sawMachine],
    pdfUrl: '/brochures/panel-saw-pro-3200.pdf',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    features: [
      'Digital fence system with 0.1mm accuracy',
      'Automatic blade height adjustment',
      'Dust collection integrated',
      'Safety sensors and emergency stop',
      'Touch screen control panel',
    ],
    specifications: {
      'Max Cutting Length': '3200mm',
      'Max Cutting Width': '1300mm',
      'Main Motor Power': '7.5kW',
      'Scoring Motor Power': '1.5kW',
      'Machine Weight': '1200kg',
    },
  },
  {
    id: '2',
    name: 'CNC Router Master X5',
    slug: 'cnc-router-master-x5',
    category: 'Nesting Tech',
    categorySlug: 'nesting-tech',
    shortDescription: 'Advanced 5-axis CNC router for complex woodworking operations',
    fullDescription: 'The CNC Router Master X5 is a high-performance 5-axis CNC machining center designed for the most demanding woodworking applications. With its advanced servo drive system and intelligent nesting software, it maximizes material utilization while maintaining exceptional precision.',
    image: cncMachine,
    images: [cncMachine, cncMachine, cncMachine],
    pdfUrl: '/brochures/cnc-router-x5.pdf',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    features: [
      '5-axis simultaneous machining',
      'Auto tool changer with 12 positions',
      'Vacuum table with zones',
      'Nesting optimization software',
      'Remote monitoring capability',
    ],
    specifications: {
      'Working Area': '2500 x 1300 x 200mm',
      'Spindle Power': '12kW',
      'Max Speed': '40m/min',
      'Positioning Accuracy': '±0.03mm',
      'Machine Weight': '3500kg',
    },
  },
  {
    id: '3',
    name: 'Edge Master EB-600',
    slug: 'edge-master-eb-600',
    category: 'Banding Machine',
    categorySlug: 'banding-machine',
    shortDescription: 'Automatic edge banding machine with pre-milling function',
    fullDescription: 'The Edge Master EB-600 delivers professional edge banding results with its comprehensive feature set including pre-milling, gluing, end trimming, flush trimming, scraping, and buffing. Perfect for high-volume production environments requiring consistent quality.',
    image: edgeBanding,
    images: [edgeBanding, edgeBanding, edgeBanding],
    pdfUrl: '/brochures/edge-master-600.pdf',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    features: [
      'Pre-milling for perfect edges',
      'EVA/PUR glue systems',
      'Corner rounding unit',
      'Automatic edge tracking',
      'Touch screen interface',
    ],
    specifications: {
      'Feed Speed': '12-25m/min',
      'Panel Thickness': '10-60mm',
      'Edge Thickness': '0.4-3mm',
      'Edge Height': '12-60mm',
      'Machine Weight': '2800kg',
    },
  },
  {
    id: '4',
    name: 'Multi-Drill D-21',
    slug: 'multi-drill-d-21',
    category: 'Drilling Tech',
    categorySlug: 'drilling-tech',
    shortDescription: '21-spindle multi-head drilling machine for cabinet production',
    fullDescription: 'The Multi-Drill D-21 is engineered for high-speed, precise drilling operations in cabinet and furniture manufacturing. With 21 independently controlled spindles and automatic positioning, it dramatically reduces production time while maintaining exceptional accuracy.',
    image: drillingMachine,
    images: [drillingMachine, drillingMachine, drillingMachine],
    pdfUrl: '/brochures/multi-drill-d21.pdf',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    features: [
      '21 independent spindles',
      'Automatic bore positioning',
      'Quick setup change',
      'Pneumatic clamping system',
      'Barcode scanning integration',
    ],
    specifications: {
      'Number of Spindles': '21',
      'Working Area': '3000 x 800mm',
      'Drilling Depth': '0-70mm',
      'Spindle Speed': '2800rpm',
      'Machine Weight': '1800kg',
    },
  },
];

export const faqs: FAQ[] = [
  {
    id: '1',
    question: 'What warranty do Senbsen machines come with?',
    answer: 'All Senbsen woodworking machines come with a comprehensive 2-year warranty covering manufacturing defects and component failures. Extended warranty packages are also available for up to 5 years.',
  },
  {
    id: '2',
    question: 'Do you provide installation and training services?',
    answer: 'Yes, we provide complete installation services at your facility along with comprehensive operator training. Our technicians ensure your team is fully equipped to operate the machinery efficiently and safely.',
  },
  {
    id: '3',
    question: 'What is the typical delivery time for machines?',
    answer: 'Standard machines are typically delivered within 4-6 weeks from order confirmation. Custom configurations may require 8-12 weeks. We provide regular updates throughout the delivery process.',
  },
  {
    id: '4',
    question: 'Do you offer financing options?',
    answer: 'Yes, we partner with leading financial institutions to offer flexible financing solutions including EMI options, lease-to-own programs, and equipment loans tailored to your business needs.',
  },
  {
    id: '5',
    question: 'What after-sales support is available?',
    answer: 'We maintain a dedicated service team with 24/7 phone support, on-site service within 48 hours across India, genuine spare parts availability, and preventive maintenance programs to keep your machines running optimally.',
  },
  {
    id: '6',
    question: 'Can machines be customized for specific requirements?',
    answer: 'Absolutely! We understand every manufacturing setup is unique. Our engineering team works closely with clients to customize machines according to specific production requirements, space constraints, and integration needs.',
  },
];

export const videos: Video[] = [
  {
    id: '1',
    title: 'KDT Panel Saw Pro 3200 - Product Overview',
    type: 'product',
    thumbnail: sawMachine,
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    duration: '4:32',
  },
  {
    id: '2',
    title: 'CNC Nesting Machine in Action',
    type: 'product',
    thumbnail: cncMachine,
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    duration: '6:15',
  },
  {
    id: '3',
    title: 'Senbsen India - Company Profile',
    type: 'promotional',
    thumbnail: edgeBanding,
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    duration: '3:45',
  },
  {
    id: '4',
    title: 'Edge Banding Process Explained',
    type: 'process',
    thumbnail: edgeBanding,
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    duration: '5:20',
  },
  {
    id: '5',
    title: 'Factory Tour - Modern Furniture Production',
    type: 'promotional',
    thumbnail: drillingMachine,
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    duration: '8:10',
  },
  {
    id: '6',
    title: 'Multi-Head Drilling - Complete Guide',
    type: 'process',
    thumbnail: drillingMachine,
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    duration: '7:30',
  },
];

export const contactInfo: ContactInfo = {
  phones: ['+919187374269', '+919187374269'],
  emails: ['sales@senbsenindia.com', 'support@senbsenindia.com'],
  address: '123 Industrial Area, Phase 2, Sector 25, Faridabad, Haryana 121004, India',
  workingHours: 'Monday - Saturday: 9:00 AM - 6:00 PM',
  mapEmbedUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3507.9893489917396!2d77.31626297549!3d28.449576893757!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390ce626851f7009%3A0x621185133cfd1ad1!2sFaridabad%2C%20Haryana!5e0!3m2!1sen!2sin!4v1699999999999!5m2!1sen!2sin',
};

export const socialLinks: SocialLinks = {
  youtube: 'https://youtube.com/@senbsenindia',
  facebook: 'https://facebook.com/senbsenindia',
  instagram: 'https://instagram.com/senbsenindia',
  x: 'https://x.com/senbsenindia',
  tiktok: 'https://tiktok.com/@senbsenindia',
  linkedin: 'https://linkedin.com/company/senbsenindia',
};

export const heroSlides = [
  {
    id: '1',
    type: 'image' as const,
    title: 'Precision Woodworking Machines',
    subtitle: 'Advanced technology for the modern furniture industry',
    cta: 'Explore Products',
    ctaLink: '/products',
  },
  {
    id: '2',
    type: 'image' as const,
    title: 'CNC Excellence',
    subtitle: 'Computer-controlled precision for complex operations',
    cta: 'View CNC Series',
    ctaLink: '/products?category=nesting-tech',
  },
  {
    id: '3',
    type: 'image' as const,
    title: 'Complete Factory Solutions',
    subtitle: 'From planning to production, we have you covered',
    cta: 'Contact Us',
    ctaLink: '/contact',
  },
];
