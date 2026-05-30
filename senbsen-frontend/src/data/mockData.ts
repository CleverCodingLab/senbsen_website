// Mock data - In production, this will come from the database via APIs
import panelSaw from '@/assets/products/F45DK Home page.webp';
import edgeBanding from '@/assets/products/668S home page.webp';
import intelligentMachine from '@/assets/products/GHX9ZT Home Page.webp';

// import bannerVideo from '@/assets/Senbsen Logo intro.webm';
// import mobilebannerVideo from '@/assets/Mobile Senbsen Logo intro.webm';
import heroImage1 from '@/assets/Banner 1.webp';
import heroImage2 from '@/assets/Banner 2.webp';
import heroImage3 from '@/assets/Banner 3.webp';
import mobheroImage1 from '@/assets/M Banner 1.webp';
import mobheroImage2 from '@/assets/M Banner 2.webp';
import mobheroImage3 from '@/assets/M Banner 3.webp';

// Team member photos - add your 6 team photos here
import member1 from '@/assets/team/member 1.webp';
import member2 from '@/assets/team/member 2.webp';
import member3 from '@/assets/team/member 3.webp';
import member4 from '@/assets/team/member 4.webp';
// import member5 from '@/assets/team/member 5.png';
// import member6 from '@/assets/team/member 6.png';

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
  // specifications: Record<string, string>;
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
  linkedin: string;
}

export const categories: Category[] = [
  { id: '1', name: 'CNC Cutting Series', slug: 'cnc-cutting', description: 'High-speed CNC cutting for precision-driven production.', productCount: 1 },
  { id: '2', name: 'Edge Banding  Series', slug: 'edge-banding', description: 'Flawless edge finishing with smart automation.', productCount: 1 },
  { id: '3', name: 'Panel Saw Series', slug: 'panel-saw', description: 'Powerful, accurate panel cutting for daily production.', productCount: 1 },
  { id: '4', name: 'Intelligent Production Line', slug: 'intelligent-production', description: 'Fully automated cutting lines for high-volume manufacturing.', productCount: 1 },
  { id: '5', name: 'Drilling & Boring Machines', slug: 'drilling-boring', description: 'Automated drilling and boring solutions for precision manufacturing.', productCount: 1 },
  { id: '6', name: 'Glue Spreader Machine', slug: 'glue-spreader-machine', description: 'High-precision glue spreading for efficient panel bonding.', productCount: 1 },
  { id: '7', name: 'Panel Sizing Lines', slug: 'panel-sizing-lines', description: 'Automated panel sizing and cutting lines for consistent production.', productCount: 1 },
  { id: '8', name: 'Pin Router Machines', slug: 'pin-router-machines', description: 'Precision pin routing for high-quality joinery.', productCount: 1 },
  { id: '9', name: 'Pressing & Laminating Machines', slug: 'pressing-laminating', description: 'High-precision pressing and laminating for consistent panel quality.', productCount: 1 },
];

// This is home page products

export const homeProducts: Product[] = [
  {
    id: "1",
    name: "H9-12",
    slug: "h9-12",
    category: "CNC Cutting Series",
    categorySlug: "cnc-cutting",
    shortDescription:
      "CNC cutting machining center for fast and accurate panel cutting and routing operations.",
    fullDescription:
      "The H9-12 is a CNC cutting machining center designed for high-efficiency furniture and modular production. It supports precise cutting, routing, and drilling workflows with stable performance, making it suitable for workshops and production environments requiring consistent output and clean finishing.",
    image: "https://senbsen.in/storage/uploads/products/H9-12%20Home%20Page.webp",
    images: [
      "https://senbsen.in/storage/uploads/products/H9-12%20Home%20Page.webp",
      "https://senbsen.in/storage/uploads/products/H9-12%20Home%20Page.webp",
      "https://senbsen.in/storage/uploads/products/H9-12%20Home%20Page.webp"
    ],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/H9-12.pdf", //here use production url
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    features: [
      "High-efficiency CNC cutting workflow for furniture production",
      "Stable machine body for accurate processing",
      "Supports cutting, routing and drilling operations",
      "Optimized for sheet processing and modular furniture manufacturing",
      "Operator-friendly control system for smooth daily production"
    ]
  },

  {
    id: "2",
    name: "668S",
    slug: "668s",
    category: "Edge Banding  Series",
    categorySlug: "edge-banding",
    shortDescription:
      "Industrial edge banding machine for stable bonding and premium trimming, scraping and polishing output.",
    fullDescription:
      "The 668S is engineered for professional furniture production environments requiring stable edge banding performance. It supports a complete workflow including trimming, scraping, and polishing to deliver clean premium edges. The brochure indicates that the glue pot is included in this model configuration.",
    image: "https://senbsen.in/storage/uploads/products/668S home page.webp",
    images: [
      "https://senbsen.in/storage/uploads/products/668S home page.webp",
      "https://senbsen.in/storage/uploads/products/668S home page.webp",
      "https://senbsen.in/storage/uploads/products/668S home page.webp"
    ],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/668S.pdf",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    features: [
      "Stable feeding and pressing for consistent edge alignment",
      "Uniform glue application for strong bonding quality",
      "End cutting for clean panel edge finishing",
      "Top & bottom trimming for accurate flush edges",
      "Scraping unit for glue line cleaning and smooth finishing",
      "Polishing unit for premium final surface output"
    ]
  },

  {
    id: "3",
    name: "F45DK",
    slug: "f45dk",
    category: "Panel Saw Series",
    categorySlug: "panel-saw",
    shortDescription:
      "Heavy-duty sliding panel saw with auto fence support for accurate and stable cutting.",
    fullDescription:
      "The F45DK is a heavy-duty sliding panel saw designed for accurate panel cutting and stable workshop performance. Built for reliable daily use, it supports smooth sliding operation and precise cutting results, making it suitable for furniture and modular panel processing applications.",
    image: "https://senbsen.in/storage/uploads/products/F45DK Home page.webp",
    images: [
      "https://senbsen.in/storage/uploads/products/F45DK Home page.webp",
      "https://senbsen.in/storage/uploads/products/F45DK Home page.webp",
      "https://senbsen.in/storage/uploads/products/F45DK Home page.webp"
    ],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/F45DK.pdf",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    features: [
      "Heavy-duty sliding table for stable cutting performance",
      "Designed for accurate panel cutting and sizing",
      "Smooth operation for workshop and production use",
      "Stable machine structure for vibration-free performance",
      "Suitable for furniture and modular panel processing"
    ]
  },

  {
    id: "4",
    name: "GHX9ZT",
    slug: "ghx9zt",
    category: "Intelligent Production Line",
    categorySlug: "intelligent-production",
    shortDescription:
      "CNC cutting machining center designed for high-efficiency furniture and modular production workflows.",
    fullDescription:
      "The GHX9ZT is a CNC cutting machining center built for intelligent furniture manufacturing and high-efficiency sheet processing. It supports stable cutting, routing and drilling workflows, improving productivity and consistency for cabinet and modular production lines.",
    image: "https://senbsen.in/storage/uploads/products/GHX9ZT Home Page.webp",
    images: [
      "https://senbsen.in/storage/uploads/products/GHX9ZT Home Page.webp",
      "https://senbsen.in/storage/uploads/products/GHX9ZT Home Page.webp",
      "https://senbsen.in/storage/uploads/products/GHX9ZT Home Page.webp"
    ],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/GHX9ZT.pdf",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    features: [
      "High-efficiency CNC cutting workflow for production environments",
      "Stable processing for consistent accuracy and repeatability",
      "Supports cutting, routing and drilling operations",
      "Optimized for cabinet and modular furniture manufacturing",
      "Designed for high productivity and continuous operation"
    ]
  }
];


export const products: Product[] = [
  {
    id: "1",
    name: "H9-12",
    slug: "h9-12",
    category: "CNC Cutting Series",
    categorySlug: "cnc-cutting",
    shortDescription:
      "CNC cutting machining center for fast and accurate panel cutting and routing operations.",
    fullDescription:
      "The H9-12 is a CNC cutting machining center designed for high-efficiency furniture and modular production. It supports precise cutting, routing, and drilling workflows with stable performance, making it suitable for workshops and production environments requiring consistent output and clean finishing.",
    image: "https://senbsen.in/storage/uploads/products/H9-12.webp",
    images: ["https://senbsen.in/storage/uploads/products/H9-12.webp"],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/H9-12.pdf",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    features: [
      "High-efficiency CNC cutting workflow for furniture production",
      "Stable machine body for accurate processing",
      "Supports cutting, routing and drilling operations",
      "Optimized for sheet processing and modular furniture manufacturing",
      "Operator-friendly control system for smooth daily production"
    ]
  },

  {
    id: "2",
    name: "SN4L",
    slug: "sn4l",
    category: "CNC Cutting Series",
    categorySlug: "cnc-cutting",
    shortDescription:
      "CNC cutting machining center designed for precise panel cutting and multi-spindle processing.",
    fullDescription:
      "The SN4L is a CNC cutting machining center engineered for modern furniture and cabinet manufacturing. Built for stable performance and consistent accuracy, it supports efficient sheet processing and multi-operation workflows to improve production speed and cutting quality.",
    image: "https://senbsen.in/storage/uploads/products/SN4L.webp",
    images: ["https://senbsen.in/storage/uploads/products/SN4L.webp"],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/SN4L.pdf",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    features: [
      "CNC cutting solution for cabinet and furniture production",
      "Stable high-precision processing for consistent output",
      "Supports cutting, routing and drilling workflows",
      "Optimized for sheet processing and nesting-style production",
      "Designed for high productivity and daily manufacturing use"
    ]
  },

  {
    id: "3",
    name: "668S",
    slug: "668s",
    category: "Edge Banding  Series",
    categorySlug: "edge-banding",
    shortDescription:
      "Industrial edge banding machine for stable bonding and premium trimming, scraping and polishing output.",
    fullDescription:
      "The 668S is engineered for professional furniture production environments requiring stable edge banding performance. It supports a complete workflow including trimming, scraping, and polishing to deliver clean premium edges. The brochure indicates that the glue pot is included in this model configuration.",
    image: "https://senbsen.in/storage/uploads/products/668S.webp",
    images: ["https://senbsen.in/storage/uploads/products/668S.webp"],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/668S.pdf",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    features: [
      "Stable feeding and pressing for consistent edge alignment",
      "Uniform glue application for strong bonding quality",
      "End cutting for clean panel edge finishing",
      "Top & bottom trimming for accurate flush edges",
      "Scraping unit for glue line cleaning and smooth finishing",
      "Polishing unit for premium final surface output"
    ]
  },

  {
    id: "4",
    name: "620J",
    slug: "620j",
    category: "Edge Banding  Series",
    categorySlug: "edge-banding",
    shortDescription:
      "Compact edge banding machine designed for stable daily production and clean finishing output.",
    fullDescription:
      "The 620J is a compact edge banding machine designed for stable performance and consistent finishing quality. Built for workshop and production use, it supports essential edge processing functions including trimming, scraping, and polishing, delivering clean edges with reliable output and easy operation.",
    image: "https://senbsen.in/storage/uploads/products/620J.webp",
    images: ["https://senbsen.in/storage/uploads/products/620J.webp"],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/620J.pdf",
    videoUrl: "",
    features: [
      "Compact design suitable for workshops and small production units",
      "Stable feeding and pressing system for consistent edge alignment",
      "Reliable glue bonding for strong edge performance",
      "Top & bottom trimming for clean flush finishing",
      "Scraping unit for glue residue removal",
      "Polishing unit for smooth premium finish"
    ]
  },

  {
    id: "5",
    name: "658",
    slug: "658",
    category: "Edge Banding  Series",
    categorySlug: "edge-banding",
    shortDescription:
      "Automatic edge banding machine for stable bonding with trimming, scraping and polishing workflow.",
    fullDescription:
      "The 658 is designed for consistent edge banding performance in workshop and production environments. It supports reliable bonding and clean finishing through trimming, scraping, and polishing units, ensuring smooth edge quality and stable daily output.",
    image: "https://senbsen.in/storage/uploads/products/658.webp",
    images: ["https://senbsen.in/storage/uploads/products/658.webp"],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/658.pdf",
    videoUrl: "",
    features: [
      "Stable feeding system for consistent panel movement",
      "Uniform glue application for strong bonding quality",
      "End cutting for clean edge finishing",
      "Top & bottom trimming for accurate flush edges",
      "Scraping unit for glue line cleaning",
      "Polishing unit for premium final finish"
    ]
  },

  {
    id: "6",
    name: "658DBS",
    slug: "658dbs",
    category: "Edge Banding  Series",
    categorySlug: "edge-banding",
    shortDescription:
      "Production edge banding machine designed for stable processing and premium finishing output.",
    fullDescription:
      "The 658DBS is engineered for stable edge banding performance with a complete finishing workflow. Designed for furniture manufacturing and production environments, it delivers consistent bonding, trimming, scraping, and polishing performance for clean and premium edge quality.",
    image: "https://senbsen.in/storage/uploads/products/658DBS.webp",
    images: ["https://senbsen.in/storage/uploads/products/658DBS.webp"],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/658DBS.pdf",
    videoUrl: "",
    features: [
      "Production-ready design for continuous edge banding",
      "Stable feeding and pressing for consistent alignment",
      "Uniform glue bonding for reliable edge quality",
      "End cutting and trimming for clean finishing",
      "Scraping unit for glue residue removal",
      "Polishing unit for premium final output"
    ]
  },

  {
    id: "7",
    name: "658DBSQ",
    slug: "658dbsq",
    category: "Edge Banding  Series",
    categorySlug: "edge-banding",
    shortDescription:
      "High-efficiency edge banding machine with full trimming, scraping and polishing workflow for production use.",
    fullDescription:
      "The 658DBSQ is designed for high-efficiency edge banding with a complete finishing workflow. Built for stable production output, it supports reliable bonding, trimming, scraping, and polishing to deliver clean premium edges. The brochure highlights that the quick glue pot is not included in this model configuration.",
    image: "https://senbsen.in/storage/uploads/products/658DBSQ.webp",
    images: ["https://senbsen.in/storage/uploads/products/658DBSQ.webp"],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/658DBSQ.pdf",
    videoUrl: "",
    features: [
      "Stable feeding system for consistent production workflow",
      "Uniform glue bonding for strong edge performance",
      "End cutting + trimming for clean flush finishing",
      "Scraping unit for glue line cleaning and smooth edges",
      "Polishing unit for premium glossy finishing",
      "Quick glue pot not included (as per brochure)"
    ]
  },

  {
    id: "8",
    name: "668DBS",
    slug: "668dbs",
    category: "Edge Banding  Series",
    categorySlug: "edge-banding",
    shortDescription:
      "Production edge banding machine for stable output with premium trimming and polishing quality.",
    fullDescription:
      "The 668DBS is designed for stable edge banding in furniture manufacturing lines. Built for continuous production, it supports reliable bonding and a complete finishing workflow including trimming, scraping, and polishing. The brochure confirms the glue pot is included in this configuration.",
    image: "https://senbsen.in/storage/uploads/products/668DBS.webp",
    images: ["https://senbsen.in/storage/uploads/products/668DBS.webp"],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/668DBS.pdf",
    videoUrl: "",
    features: [
      "Stable production workflow for continuous edge banding",
      "Uniform glue application for strong bonding",
      "End cutting + trimming for clean edge finishing",
      "Scraping unit for glue line finishing",
      "Polishing unit for premium final output",
      "Glue pot included (as per brochure)"
    ]
  },

  {
    id: "9",
    name: "668DBSQ",
    slug: "668dbsq",
    category: "Edge Banding  Series",
    categorySlug: "edge-banding",
    shortDescription:
      "High-efficiency edge banding machine with quick glue pot support and premium finishing workflow.",
    fullDescription:
      "The 668DBSQ is engineered for high-efficiency edge banding with strong bonding and premium finishing quality. It supports a complete workflow including trimming, scraping, and polishing. The brochure highlights the quick glue pot feature, making it suitable for production environments requiring fast glue handling and stable output.",
    image: "https://senbsen.in/storage/uploads/products/668DBSQ.webp",
    images: ["https://senbsen.in/storage/uploads/products/668DBSQ.webp"],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/668DBSQ.pdf",
    videoUrl: "",
    features: [
      "High-efficiency edge banding workflow for production lines",
      "Quick glue pot support for improved glue handling",
      "End cutting + trimming for clean flush finishing",
      "Scraping unit for glue residue removal",
      "Polishing unit for premium glossy output",
      "Stable machine structure for continuous production"
    ]
  },

  {
    id: "10",
    name: "868ST",
    slug: "868st",
    category: "Edge Banding  Series",
    categorySlug: "edge-banding",
    shortDescription:
      "High-output edge banding machine for strong bonding and premium furniture finishing quality.",
    fullDescription:
      "The 868ST is designed for high-efficiency furniture manufacturing, delivering stable bonding and premium edge finishing quality. It supports a complete edge processing workflow including trimming, scraping, and polishing, ensuring consistent output for production environments requiring reliable daily performance.",
    image: "https://senbsen.in/storage/uploads/products/868ST.webp",
    images: ["https://senbsen.in/storage/uploads/products/868ST.webp"],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/868ST.pdf",
    videoUrl: "",
    features: [
      "Production-ready design for high-output manufacturing",
      "Stable feeding and pressing for consistent edge alignment",
      "Uniform glue application for strong edge bonding",
      "End cutting and trimming workflow for clean edges",
      "Scraping unit for smooth glue line finishing",
      "Polishing unit for premium glossy final finish"
    ]
  },

  {
    id: "11",
    name: "868TC",
    slug: "868tc",
    category: "Edge Banding  Series",
    categorySlug: "edge-banding",
    shortDescription:
      "Industrial edge banding machine for stable production output and clean finishing quality.",
    fullDescription:
      "The brochure shows the 868STC model for this segment. Your JSON has 868TC, but the finishing workflow and positioning align with the same industrial edge banding category. It is designed for stable edge processing with trimming, scraping, and polishing to deliver consistent premium edges for production environments.",
    image: "https://senbsen.in/storage/uploads/products/868TC.webp",
    images: ["https://senbsen.in/storage/uploads/products/868TC.webp"],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/868TC.pdf",
    videoUrl: "",
    features: [
      "Industrial-grade design for stable long-run production",
      "Consistent glue bonding for strong edge quality",
      "End cutting + trimming for clean flush finishing",
      "Scraping unit for glue residue cleaning",
      "Polishing unit for premium final output",
      "Optimized for continuous furniture manufacturing use"
    ]
  },

  {
    id: "12",
    name: "DLM10000",
    slug: "dlm10000",
    category: "Edge Banding  Series",
    categorySlug: "edge-banding",
    shortDescription:
      "Automatic edge banding machine designed for high-efficiency production and clean finishing quality.",
    fullDescription:
      "The brochure model is shown as DLM10000. It is a fully integrated edge banding machine engineered for modern furniture manufacturing. Built for stable production workflows, it delivers reliable bonding, trimming, scraping, and polishing performance for consistent daily output and premium edge quality.",
    image: "https://senbsen.in/storage/uploads/products/DLM1OOOO.webp",
    images: ["https://senbsen.in/storage/uploads/products/DLM1OOOO.webp"],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/DLM1OOOO.pdf",
    videoUrl: "",
    features: [
      "Production-ready edge banding workflow for furniture manufacturing",
      "Stable machine body for long-run operation",
      "Consistent glue application for strong edge bonding",
      "End cutting and trimming units for clean edge finishing",
      "Scraping unit for glue line cleaning and smooth finish",
      "Polishing unit for premium final output"
    ]
  },

  {
    id: "13",
    name: "G868ST",
    slug: "g868st",
    category: "Edge Banding  Series",
    categorySlug: "edge-banding",
    shortDescription:
      "Industrial edge banding machine built for stable high-output production and premium finishing.",
    fullDescription:
      "The G868ST is designed for professional furniture manufacturing environments where consistent bonding and premium edge finishing are required. It supports a complete finishing workflow including trimming, scraping, and polishing, ensuring reliable daily output with clean, high-quality results.",
    image: "https://senbsen.in/storage/uploads/products/G868ST.webp",
    images: ["https://senbsen.in/storage/uploads/products/G868ST.webp"],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/G868ST.pdf",
    videoUrl: "",
    features: [
      "Industrial-grade design for stable production operation",
      "Consistent glue bonding for strong edge quality",
      "End cutting for clean start/end finishing",
      "Top & bottom trimming for accurate flush edges",
      "Scraping unit for smooth glue line finishing",
      "Polishing unit for premium final surface output"
    ]
  },

  {
    id: "14",
    name: "G868STL",
    slug: "g868stl",
    category: "Edge Banding  Series",
    categorySlug: "edge-banding",
    shortDescription:
      "Premium edge banding machine designed for high-efficiency production and superior finishing.",
    fullDescription:
      "The G868STL is a high-end edge banding solution engineered for stable operation and premium finishing quality. Designed for furniture manufacturing lines, it supports a complete workflow including trimming, scraping, and polishing, delivering clean edges with consistent performance in continuous production environments.",
    image: "https://senbsen.in/storage/uploads/products/G868STL.webp",
    images: ["https://senbsen.in/storage/uploads/products/G868STL.webp"],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/G868STL.pdf",
    videoUrl: "",
    features: [
      "Premium-grade edge finishing workflow for production environments",
      "Stable feeding system for continuous operation",
      "Uniform glue application for strong bonding quality",
      "End cutting and trimming for clean flush finishing",
      "Scraping unit for glue line cleaning",
      "Polishing unit for premium final output"
    ]
  },

  {
    id: "15",
    name: "GS500",
    slug: "gs500",
    category: "Edge Banding  Series",
    categorySlug: "edge-banding",
    shortDescription:
      "Heavy-duty edge banding machine for stable bonding and premium finishing output.",
    fullDescription:
      "The GS500 is a high-performance edge banding machine designed for consistent production output with stable feeding, strong edge bonding, and clean finishing. It supports a complete finishing workflow including trimming, scraping, and polishing, making it ideal for furniture manufacturing units that require reliable daily performance and premium edge quality.",
    image: "https://senbsen.in/storage/uploads/products/GS500.webp",
    images: ["https://senbsen.in/storage/uploads/products/GS500.webp"],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/GS500.pdf",
    videoUrl: "",
    features: [
      "Stable feeding system for smooth panel movement",
      "Strong edge bonding with consistent glue application",
      "End cutting unit for clean panel start/end finishing",
      "Top & bottom trimming for accurate edge flush finishing",
      "Scraping unit for glue line cleaning and smooth edges",
      "Polishing unit for premium glossy finishing quality"
    ]
  },

  {
    id: "16",
    name: "GS750",
    slug: "gs750",
    category: "Edge Banding  Series",
    categorySlug: "edge-banding",
    shortDescription:
      "Industrial edge banding machine built for continuous production and premium edge finishing.",
    fullDescription:
      "The GS750 is a production-grade edge banding solution designed for high-efficiency furniture manufacturing. Built for stable operation and long-run performance, it supports a complete workflow including trimming, scraping, and polishing to deliver consistent output with clean, premium-quality edges.",
    image: "https://senbsen.in/storage/uploads/products/GS750.webp",
    images: ["https://senbsen.in/storage/uploads/products/GS750.webp"],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/GS750.pdf",
    videoUrl: "",
    features: [
      "Industrial-grade machine structure for stable operation",
      "High-efficiency feeding for continuous production use",
      "Consistent glue application for strong bonding quality",
      "End cutting and trimming workflow for clean edges",
      "Scraping unit for glue residue removal",
      "Polishing unit for premium final surface finish"
    ]
  },

  {
    id: "17",
    name: "S700",
    slug: "s700",
    category: "Edge Banding  Series",
    categorySlug: "edge-banding",
    shortDescription:
      "Compact production edge banding machine for stable finishing, trimming and polishing output.",
    fullDescription:
      "The S700 is designed for stable edge banding performance with a complete finishing workflow. It supports reliable edge bonding, trimming, scraping, and polishing, making it suitable for workshops and production units that require consistent daily output with clean finishing quality.",
    image: "https://senbsen.in/storage/uploads/products/S700.webp",
    images: ["https://senbsen.in/storage/uploads/products/S700.webp"],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/S700.pdf",
    videoUrl: "",
    features: [
      "Stable feeding and pressing for consistent edge alignment",
      "Consistent glue bonding for reliable output",
      "End cutting for clean panel edge finishing",
      "Top & bottom trimming for accurate flush trimming",
      "Scraping unit for glue residue removal",
      "Polishing unit for smooth premium finish"
    ]
  },

  {
    id: "18",
    name: "F45DK",
    slug: "f45dk",
    category: "Panel Saw Series",
    categorySlug: "panel-saw",
    shortDescription:
      "Heavy-duty sliding panel saw with auto fence support for accurate and stable cutting.",
    fullDescription:
      "The F45DK is a heavy-duty sliding panel saw designed for accurate panel cutting and stable workshop performance. Built for reliable daily use, it supports smooth sliding operation and precise cutting results, making it suitable for furniture and modular panel processing applications.",
    image: "https://senbsen.in/storage/uploads/products/F45DK.webp",
    images: ["https://senbsen.in/storage/uploads/products/F45DK.webp"],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/F45DK.pdf",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    features: [
      "Heavy-duty sliding table for stable cutting performance",
      "Designed for accurate panel cutting and sizing",
      "Smooth operation for workshop and production use",
      "Stable machine structure for vibration-free performance",
      "Suitable for furniture and modular panel processing"
    ]
  },

  {
    id: "19",
    name: "F45M",
    slug: "f45m",
    category: "Panel Saw Series",
    categorySlug: "panel-saw",
    shortDescription:
      "Sliding panel saw designed for accurate cutting and reliable daily workshop operation.",
    fullDescription:
      "The F45M is a sliding panel saw built for accurate and stable panel cutting operations. Designed for workshops and furniture manufacturing units, it delivers reliable cutting performance with smooth sliding movement and consistent results.",
    image: "https://senbsen.in/storage/uploads/products/F45M.webp",
    images: ["https://senbsen.in/storage/uploads/products/F45M.webp"],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/F45M.pdf",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    features: [
      "Sliding table design for accurate panel cutting",
      "Stable and smooth cutting workflow for daily use",
      "Designed for furniture and modular panel processing",
      "Reliable structure for consistent workshop output",
      "Easy operation for production environments"
    ]
  },

  {
    id: "20",
    name: "SBS-32CF",
    slug: "sbs-32cf",
    category: "Panel Saw Series",
    categorySlug: "panel-saw",
    shortDescription:
      "Sliding table saw designed for accurate panel cutting and stable workshop performance.",
    fullDescription:
      "The SBS-32CF is a sliding table saw engineered for precise panel cutting operations. Built for stable performance and clean cutting results, it is suitable for furniture workshops and production units requiring reliable daily cutting output.",
    image: "https://senbsen.in/storage/uploads/products/SBS-32CF.webp",
    images: ["https://senbsen.in/storage/uploads/products/SBS-32CF.webp"],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/SBS-32CF.pdf",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    features: [
      "Stable sliding table for accurate panel cutting",
      "Designed for furniture and modular panel sizing",
      "Smooth cutting workflow with consistent output",
      "Workshop and production friendly design",
      "Reliable performance for daily cutting operations"
    ]
  },

  {
    id: "21",
    name: "GHX9ZT",
    slug: "ghx9zt",
    category: "Intelligent Production Line",
    categorySlug: "intelligent-production",
    shortDescription:
      "CNC cutting machining center designed for high-efficiency furniture and modular production workflows.",
    fullDescription:
      "The GHX9ZT is a CNC cutting machining center built for intelligent furniture manufacturing and high-efficiency sheet processing. It supports stable cutting, routing and drilling workflows, improving productivity and consistency for cabinet and modular production lines.",
    image: "https://senbsen.in/storage/uploads/products/GHX9ZT.webp",
    images: ["https://senbsen.in/storage/uploads/products/GHX9ZT.webp"],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/GHX9ZT.pdf",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    features: [
      "High-efficiency CNC cutting workflow for production environments",
      "Stable processing for consistent accuracy and repeatability",
      "Supports cutting, routing and drilling operations",
      "Optimized for cabinet and modular furniture manufacturing",
      "Designed for high productivity and continuous operation"
    ]
  },

  {
    id: "22",
    name: "G10",
    slug: "g10",
    category: "Intelligent Production Line",
    categorySlug: "intelligent-production",
    shortDescription:
      "Intelligent CNC cutting solution for fast and accurate furniture production workflows.",
    fullDescription:
      "The G10 (shown as G10 in the brochure) is designed for intelligent furniture and cabinet manufacturing workflows. Built for stable performance and consistent precision, it supports high-speed processing and efficient production output, making it suitable for modern modular furniture environments.",
    image: "https://senbsen.in/storage/uploads/products/G1O.webp",
    images: ["https://senbsen.in/storage/uploads/products/G1O.webp"],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/G1O.pdf",
    videoUrl: "",
    features: [
      "Designed for intelligent cabinet and modular furniture workflows",
      "Stable CNC processing for consistent output quality",
      "Supports cutting, routing and drilling operations",
      "High-speed production performance for manufacturing environments",
      "Operator-friendly control and efficient workflow design"
    ]
  },

  {
    id: "23",
    name: "GH9ZT",
    slug: "gh9zt",
    category: "Intelligent Production Line",
    categorySlug: "intelligent-production",
    shortDescription:
      "CNC cutting machining center for stable and accurate sheet processing in production environments.",
    fullDescription:
      "The GH9ZT is a CNC cutting machining center designed for high-efficiency furniture and cabinet production. It supports stable processing and consistent cutting accuracy, enabling fast production workflows and reliable output for modern manufacturing environments.",
    image: "https://senbsen.in/storage/uploads/products/GH9ZT.webp",
    images: ["https://senbsen.in/storage/uploads/products/GH9ZT.webp"],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/GH9ZT.pdf",
    videoUrl: "",
    features: [
      "High-efficiency CNC cutting workflow for production lines",
      "Stable machine structure for consistent accuracy",
      "Supports cutting, routing and drilling operations",
      "Optimized for furniture and cabinet manufacturing",
      "Designed for continuous daily production performance"
    ]
  },

  {
    id: "24",
    name: "H9-12E",
    slug: "h9-12e",
    category: "Intelligent Production Line",
    categorySlug: "intelligent-production",
    shortDescription:
      "CNC cutting machining center designed for accurate sheet processing and stable production output.",
    fullDescription:
      "The H9-12E is designed for consistent CNC cutting operations in modern furniture manufacturing. Built for stable performance and reliable output, it supports efficient sheet processing workflows with clean and accurate results suitable for cabinet and modular furniture production.",
    image: "https://senbsen.in/storage/uploads/products/H9-12E.webp",
    images: ["https://senbsen.in/storage/uploads/products/H9-12E.webp"],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/H9-12E.pdf",
    videoUrl: "",
    features: [
      "Stable CNC cutting workflow for furniture production",
      "Designed for consistent sheet processing accuracy",
      "Supports cutting, routing and drilling operations",
      "Optimized for cabinet and modular furniture manufacturing",
      "Reliable performance for continuous production environments"
    ]
  },

  {
    id: "25",
    name: "TH9-12",
    slug: "th9-12",
    category: "Intelligent Production Line",
    categorySlug: "intelligent-production",
    shortDescription:
      "CNC cutting machining center engineered for high-efficiency sheet processing and production workflows.",
    fullDescription:
      "The TH9-12 is a CNC cutting machining center built for fast production output with stable accuracy. Designed for modern cabinet and furniture factories, it supports efficient sheet processing and reliable performance for continuous manufacturing environments.",
    image: "https://senbsen.in/storage/uploads/products/TH9-12.webp",
    images: ["https://senbsen.in/storage/uploads/products/TH9-12.webp"],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/TH9-12.pdf",
    videoUrl: "",
    features: [
      "High-efficiency CNC cutting workflow for production environments",
      "Stable structure for accurate processing and repeatability",
      "Supports cutting, routing and drilling operations",
      "Optimized for cabinet and furniture manufacturing",
      "Designed for continuous production and long-run stability"
    ]
  },

  {
    id: "26",
    name: "CNC6025",
    slug: "cnc6025",
    category: "Drilling & Boring Machines",
    categorySlug: "drilling-boring",
    shortDescription:
      "CNC drilling and processing center designed for accurate panel drilling and production workflows.",
    fullDescription:
      "The CNC6025 is a CNC drilling and processing machine built for furniture and cabinet manufacturing. Designed for stable operation and consistent accuracy, it supports efficient drilling workflows and reliable panel processing for modern production environments.",
    image: "https://senbsen.in/storage/uploads/products/CNC6025.webp",
    images: ["https://senbsen.in/storage/uploads/products/CNC6025.webp"],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/CNC6025.pdf",
    videoUrl: "",
    features: [
      "Designed for CNC drilling and panel processing workflows",
      "Stable heavy-duty structure for accurate drilling output",
      "Supports production efficiency for cabinet and furniture manufacturing",
      "Optimized for consistent accuracy and repeatability",
      "Operator-friendly control system for daily production use"
    ]
  },

  {
    id: "27",
    name: "CNC6025-ATC",
    slug: "cnc6025-atc",
    category: "Drilling & Boring Machines",
    categorySlug: "drilling-boring",
    shortDescription:
      "CNC drilling and processing center with ATC support for efficient multi-operation production.",
    fullDescription:
      "The CNC6025 ATC is designed for furniture manufacturing environments requiring efficient multi-operation workflows. With automatic tool changing support, it improves production speed by reducing manual tool changes while maintaining stable drilling and processing accuracy.",
    image: "https://senbsen.in/storage/uploads/products/CNC6025-ATC.webp",
    images: ["https://senbsen.in/storage/uploads/products/CNC6025-ATC.webp"],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/CNC6025-ATC.pdf",
    videoUrl: "",
    features: [
      "Automatic tool change support for multi-operation workflows",
      "Designed for CNC drilling and processing applications",
      "Improves production speed by reducing manual tool change downtime",
      "Stable structure for consistent drilling accuracy",
      "Optimized for cabinet and furniture production environments"
    ]
  },

  {
    id: "28",
    name: "CNC6228",
    slug: "cnc6228",
    category: "Drilling & Boring Machines",
    categorySlug: "drilling-boring",
    shortDescription:
      "CNC drilling and processing center designed for stable panel drilling and industrial furniture production.",
    fullDescription:
      "The CNC6228 is a CNC drilling and processing machine engineered for furniture and cabinet manufacturing. Built for stable operation and consistent drilling accuracy, it supports reliable production workflows and efficient panel processing for modern industrial environments.",
    image: "https://senbsen.in/storage/uploads/products/CNC6228.webp",
    images: ["https://senbsen.in/storage/uploads/products/CNC6228.webp"],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/CNC6228.pdf",
    videoUrl: "",
    features: [
      "Industrial CNC drilling solution for furniture manufacturing",
      "Stable machine body for consistent drilling accuracy",
      "Optimized for high-efficiency production workflows",
      "Designed for panel drilling and processing operations",
      "Suitable for cabinet and modular furniture production"
    ]
  },

  {
    id: "29",
    name: "GBJ2800",
    slug: "gbj2800",
    category: "Drilling & Boring Machines",
    categorySlug: "drilling-boring",
    shortDescription:
      "Multi-boring and drilling processing machine designed for stable and efficient furniture production.",
    fullDescription:
      "The GBJ2800 is designed for accurate drilling and processing in furniture and cabinet manufacturing. Built for stable performance and consistent results, it supports efficient production workflows and reliable output for modern woodworking environments.",
    image: "https://senbsen.in/storage/uploads/products/GBJ2800.webp",
    images: ["https://senbsen.in/storage/uploads/products/GBJ2800.webp"],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/GBJ2800.pdf",
    videoUrl: "",
    features: [
      "Designed for drilling and processing operations in furniture production",
      "Stable heavy-duty structure for long-run performance",
      "Optimized for production efficiency and consistent accuracy",
      "Suitable for cabinet and modular furniture workflows",
      "Reliable machine design for daily industrial use"
    ]
  },

  {
    id: "30",
    name: "MZ73031A",
    slug: "mz73031a",
    category: "Drilling & Boring Machines",
    categorySlug: "drilling-boring",
    shortDescription:
      "Hinge boring machine designed for accurate and repeatable hinge hole drilling operations.",
    fullDescription:
      "The MZ73031A is a hinge boring machine built for precise and repeatable hinge hole drilling in cabinet and furniture production. Designed for stable operation and clean results, it is ideal for workshops and manufacturing units requiring consistent boring accuracy.",
    image: "https://senbsen.in/storage/uploads/products/MZ73031A.webp",
    images: ["https://senbsen.in/storage/uploads/products/MZ73031A.webp"],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/MZ73031A.pdf",
    videoUrl: "",
    features: [
      "Designed for hinge hole boring in cabinet door production",
      "Stable clamping for repeatable drilling accuracy",
      "Clean boring output for professional finishing",
      "Workshop-friendly design for easy operation",
      "Reliable performance for daily production use"
    ]
  },

  {
    id: "31",
    name: "SBS-THB2L",
    slug: "sbs-thb2l",
    category: "Drilling & Boring Machines",
    categorySlug: "drilling-boring",
    shortDescription:
      "Multi-boring machine designed for accurate and efficient drilling in cabinet and furniture manufacturing.",
    fullDescription:
      "The SBS-THB2L is a multi-boring machine built for reliable drilling operations in furniture and cabinet production. Designed for stable performance and efficient workflow, it supports accurate drilling with consistent results across panels for modern production environments.",
    image: "https://senbsen.in/storage/uploads/products/SBS-THB2L.webp",
    images: ["https://senbsen.in/storage/uploads/products/SBS-THB2L.webp"],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/SBS-THB2L.pdf",
    videoUrl: "",
    features: [
      "Multi-boring solution for cabinet and furniture manufacturing",
      "Stable structure for consistent drilling accuracy",
      "Designed for efficient drilling workflow and higher productivity",
      "Optimized for panel drilling operations",
      "Suitable for workshop and production environments"
    ]
  },

  {
    id: "32",
    name: "SBS-THB3L",
    slug: "sbs-thb3l",
    category: "Drilling & Boring Machines",
    categorySlug: "drilling-boring",
    shortDescription:
      "Industrial multi-boring machine designed for high-efficiency drilling and stable production output.",
    fullDescription:
      "The SBS-THB3L is an industrial multi-boring machine engineered for stable drilling operations in modern furniture manufacturing. Designed for production environments, it supports efficient drilling workflows with consistent accuracy and reliable output.",
    image: "https://senbsen.in/storage/uploads/products/SBS-THB3L.webp",
    images: ["https://senbsen.in/storage/uploads/products/SBS-THB3L.webp"],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/SBS-THB3L.pdf",
    videoUrl: "",
    features: [
      "Industrial multi-boring solution for production environments",
      "Stable design for accurate drilling output",
      "Optimized for high-efficiency cabinet and furniture workflows",
      "Designed for continuous operation and stable long-run performance",
      "Operator-friendly setup for production use"
    ]
  },

  {
    id: "33",
    name: "LW-13500B Glue Spreader Machine",
    slug: "lw-13500b-glue-spreader-machine",
    category: "Glue Spreader Machine",
    categorySlug: "glue-spreader-machine",
    shortDescription:
      "Glue spreader machine designed for uniform glue application and consistent bonding quality.",
    fullDescription:
      "The LW-13500B is a glue spreader machine engineered for even glue distribution across panels. Designed for furniture and woodworking production, it improves bonding quality and production efficiency with stable performance and consistent glue spreading results.",
    image:
      "https://senbsen.in/storage/uploads/products/LW-13500B Glue Spreader Machine.webp",
    images: [
      "https://senbsen.in/storage/uploads/products/LW-13500B Glue Spreader Machine.webp"
    ],
    pdfUrl:
      "https://senbsen.in/storage/uploads/products/brochures/LW-13500B Glue Spreader Machine.pdf",
    videoUrl: "",
    features: [
      "Uniform glue spreading for strong bonding quality",
      "Designed for furniture panel processing workflows",
      "Stable machine structure for consistent output",
      "Supports efficient production and reduced glue wastage",
      "Suitable for woodworking and laminating preparation"
    ]
  },

  {
    id: "34",
    name: "SBS-320",
    slug: "sbs-320",
    category: "Panel Sizing Lines",
    categorySlug: "panel-sizing-lines",
    shortDescription:
      "Panel sizing line designed for accurate cutting and high-efficiency panel processing workflows.",
    fullDescription:
      "The SBS-320 is designed for precision panel sizing and cutting operations in furniture and modular manufacturing. Built for stable performance and consistent accuracy, it supports efficient production workflows with clean and reliable output for modern panel processing lines.",
    image: "https://senbsen.in/storage/uploads/products/SBS-320.webp",
    images: ["https://senbsen.in/storage/uploads/products/SBS-320.webp"],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/SBS-320.pdf",
    videoUrl: "",
    features: [
      "High-precision panel sizing and cutting performance",
      "Stable machine structure for vibration-free operation",
      "Designed for efficient panel processing workflows",
      "Clean cutting output with consistent accuracy",
      "Optimized for furniture and modular production lines"
    ]
  },

  {
    id: "35",
    name: "MX5068",
    slug: "mx5068",
    category: "Pin Router Machines",
    categorySlug: "pin-router-machines",
    shortDescription:
      "Pin router machine designed for accurate template routing and shaping in woodworking production.",
    fullDescription:
      "The MX5068 is a pin router machine designed for precise shaping and routing operations using templates. Ideal for woodworking workshops and furniture manufacturing, it supports consistent cutting accuracy, smooth operation, and reliable performance for daily production use.",
    image: "https://senbsen.in/storage/uploads/products/MX5068.webp",
    images: ["https://senbsen.in/storage/uploads/products/MX5068.webp"],
    pdfUrl: "https://senbsen.in/storage/uploads/products/brochures/MX5068.pdf",
    videoUrl: "",
    features: [
      "Template-based routing for consistent shaping results",
      "Stable machine body for vibration-free performance",
      "Smooth spindle operation for clean routing finish",
      "Suitable for curved and shaped furniture components",
      "Workshop-friendly design with easy operation"
    ]
  },

  {
    id: "36",
    name: "COLD-PRESS-60TON",
    slug: "cold-press-60ton",
    category: "Pressing & Laminating Machines",
    categorySlug: "pressing-laminating",
    shortDescription:
      "60-ton cold press machine designed for uniform panel pressing and strong bonding performance.",
    fullDescription:
      "The Cold Press 60 Ton is designed for reliable cold pressing operations in furniture and woodworking industries. It delivers uniform pressure distribution for strong bonding, making it suitable for panel pressing, laminating, and assembly applications in workshops and production units.",
    image: "https://senbsen.in/storage/uploads/products/COLD-PRESS-60TON.webp",
    images: ["https://senbsen.in/storage/uploads/products/COLD-PRESS-60TON.webp"],
    pdfUrl:
      "https://senbsen.in/storage/uploads/products/brochures/COLD-PRESS-60TON.pdf",
    videoUrl: "",
    features: [
      "60-ton pressing capacity for strong bonding",
      "Uniform pressure distribution across panels",
      "Suitable for plywood and board pressing",
      "Stable hydraulic system for consistent output",
      "Designed for workshop and production use"
    ]
  },

  {
    id: "37",
    name: "COLD-PRESS-120-ton",
    slug: "cold-press-120-ton",
    category: "Pressing & Laminating Machines",
    categorySlug: "pressing-laminating",
    shortDescription:
      "120-ton cold press machine designed for high-capacity industrial panel pressing and laminating workflows.",
    fullDescription:
      "The Cold Press 120 Ton is a high-capacity cold press designed for industrial panel pressing and laminating workflows. Built for stable performance, it provides strong and consistent pressure for reliable bonding and improved production efficiency.",
    image: "https://senbsen.in/storage/uploads/products/COLD-PRESS-120-ton.webp",
    images: ["https://senbsen.in/storage/uploads/products/COLD-PRESS-120-ton.webp"],
    pdfUrl:
      "https://senbsen.in/storage/uploads/products/brochures/COLD-PRESS-120-ton.pdf",
    videoUrl: "",
    features: [
      "120-ton pressing capacity for industrial use",
      "Strong hydraulic pressing system for stable output",
      "Uniform panel pressing for reliable bonding",
      "Optimized for continuous production workflows",
      "Heavy-duty structure for long-term stability"
    ]
  },

  {
    id: "38",
    name: "Hot-Press-Machine",
    slug: "hot-press-machine",
    category: "Pressing & Laminating Machines",
    categorySlug: "pressing-laminating",
    shortDescription:
      "Hot press machine designed for heat-based laminating and bonding in furniture panel production.",
    fullDescription:
      "The Hot Press Machine is designed for laminating and bonding operations requiring controlled heat and pressure. It supports consistent pressing quality, making it ideal for furniture panel production, surface laminating, and industrial bonding applications.",
    image: "https://senbsen.in/storage/uploads/products/Hot-Press-Machine.webp",
    images: ["https://senbsen.in/storage/uploads/products/Hot-Press-Machine.webp"],
    pdfUrl:
      "https://senbsen.in/storage/uploads/products/brochures/Hot-Press-Machine.pdf",
    videoUrl: "",
    features: [
      "Heat + pressure bonding for strong laminating results",
      "Uniform pressing performance for consistent finish",
      "Suitable for furniture panel and surface laminating",
      "Industrial-grade structure for stable operation",
      "Designed for workshop and production environments"
    ]
  },

  {
    id: "39",
    name: "PNEUMATIC-PRESSURE-BRAM",
    slug: "pneumatic-pressure-bram",
    category: "Pressing & Laminating Machines",
    categorySlug: "pressing-laminating",
    shortDescription:
      "Pneumatic pressure bram designed for fast clamping and pressing in assembly and bonding workflows.",
    fullDescription:
      "The Pneumatic Pressure Bram is designed for fast and reliable pneumatic pressing operations. It supports quick clamping and stable pressing output, making it suitable for furniture assembly, bonding tasks, and workshop pressing applications.",
    image:
      "https://senbsen.in/storage/uploads/products/PNEUMATIC-PRESSURE-BRAM.webp",
    images: [
      "https://senbsen.in/storage/uploads/products/PNEUMATIC-PRESSURE-BRAM.webp"
    ],
    pdfUrl:
      "https://senbsen.in/storage/uploads/products/brochures/PNEUMATIC-PRESSURE-BRAM.pdf",
    videoUrl: "",
    features: [
      "Pneumatic pressing for fast operation",
      "Quick clamping and stable pressing output",
      "Suitable for assembly and bonding workflows",
      "Workshop-friendly design with easy handling",
      "Reliable performance for daily use"
    ]
  },

  {
    id: "40",
    name: "PV-2800F-(2.5-m)",
    slug: "pv-2800f-2-5-m",
    category: "Pressing & Laminating Machines",
    categorySlug: "pressing-laminating",
    shortDescription:
      "Lamination vacuum press machine designed for stable pressing and consistent bonding quality.",
    fullDescription:
      "The PV-2800F (2.5m) is a lamination vacuum press machine designed for pressing and laminating applications requiring consistent pressure and stable performance. It supports clean finishing and reliable bonding, making it ideal for modern furniture manufacturing workflows.",
    image: "https://senbsen.in/storage/uploads/products/PV-2800F-(2.5-m).webp",
    images: ["https://senbsen.in/storage/uploads/products/PV-2800F-(2.5-m).webp"],
    pdfUrl:
      "https://senbsen.in/storage/uploads/products/brochures/PV-2800F-(2.5-m).pdf",
    videoUrl: "",
    features: [
      "Vacuum pressing system for stable laminating performance",
      "Uniform pressure distribution for consistent bonding",
      "Suitable for furniture panel laminating applications",
      "Production-ready design for continuous operation",
      "Reliable output with clean finishing quality"
    ]
  }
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
    thumbnail: 'https://senbsen.in/storage/uploads/products/H9-12%20Home%20Page.webp',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    duration: '4:32',
  },
  {
    id: '2',
    title: 'CNC Nesting Machine in Action',
    type: 'product',
    thumbnail: 'https://senbsen.in/storage/uploads/products/H9-12%20Home%20Page.webp',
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
    thumbnail: intelligentMachine,
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    duration: '8:10',
  },
  {
    id: '6',
    title: 'Multi-Head Drilling - Complete Guide',
    type: 'process',
    thumbnail: intelligentMachine,
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    duration: '7:30',
  },
];

export const contactInfo: ContactInfo = {
  phones: ['+919187374269', '+918708056233'],
  emails: ['Info@senbsen.in'],
  address: 'Site No. 51, New Katha No. 89, Vaddarahalli Village, Bengaluru - 562130, India',
  workingHours: 'Monday - Saturday: 9:00 AM - 6:00 PM',
  mapEmbedUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3507.9893489917396!2d77.31626297549!3d28.449576893757!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390ce626851f7009%3A0x621185133cfd1ad1!2sFaridabad%2C%20Haryana!5e0!3m2!1sen!2sin!4v1699999999999!5m2!1sen!2sin',
};

export const socialLinks: SocialLinks = {
  youtube: 'https://www.youtube.com/@Senbsen',
  facebook: 'https://www.facebook.com/share/1EHbJy6pJe/',
  instagram: 'https://www.instagram.com/senbsenindia/',
  x: 'https://x.com/senbsenindia',
  linkedin: 'https://linkedin.com/company/senbsenindia',
};

export const heroSlides = [
  {
    id: '1',
    type: 'video' as const,
    // title: 'Transform Your Woodworking Business',
    // subtitle: 'Watch our machines in action - Precision, Power, Perfection!',    
    cta: 'Explore Products',
    ctaLink: '/products',
    // videoUrl: bannerVideo,
    // mobileVideoUrl: mobilebannerVideo,
    videoUrl: 'https://senbsen.in/storage/uploads/Senbsen Logo intro.mp4',
    mobileVideoUrl: 'https://senbsen.in/storage/uploads/Mobile Senbsen Logo intro.mp4',
  },
  {
    id: '2',
    type: 'image' as const,
    title: 'High-Performance \nWoodworking Machines',
    subtitle: 'Advanced technology for the modern furniture industry',
    cta: 'Explore Products',
    ctaLink: '/products',
    imageUrl: 'https://senbsen.in/storage/uploads/Banner 1.webp',
    mobileImgUrl: 'https://senbsen.in/storage/uploads/M Banner 1.webp'
  },
  {
    id: '3',
    type: 'image' as const,
    title: 'CNC Excellence \nMachines',
    subtitle: 'Computer-controlled precision for complex operations',
    cta: 'View CNC Series',
    ctaLink: '/products?category=cnc-cutting',
    imageUrl: 'https://senbsen.in/storage/uploads/Banner 2.webp',
    mobileImgUrl: 'https://senbsen.in/storage/uploads/M Banner 2.webp'
  },
  {
    id: '4',
    type: 'image' as const,
    title: 'Industrial Edge \n Banding Machines',
    subtitle: 'Engineered for flawless finishing, high-speed \noutput, and zero-compromise precision.',
    cta: 'View Edge Banding Series',
    ctaLink: '/products?category=edge-banding',
    imageUrl: 'https://senbsen.in/storage/uploads/Banner 3.webp',
    mobileImgUrl: 'https://senbsen.in/storage/uploads/M Banner 3.webp'
  },
];

// Team Section Data
export interface TeamMember {
  id: string;
  name: string;
  position: string;
  image: string;
  bio: string;
  experience: string;
  specialization: string;
  bgColor?: "orange" | "teal" | "coral" | "sky" | "mint" | "slate";
  socialLinks?: {
    linkedin?: string;
    twitter?: string;
  };
}

export const teamMembers: TeamMember[] = [
  {
    id: "1",
    name: "Rishi K. Kumar Sharma",
    position: "Managing Director",
    image: member1,
    bio: "A visionary leader propelling Senbsen toward new heights with strategic insight and unwavering dedication.",
    experience: "20+ years",
    specialization: "Strategic Leadership & Business Development",
    bgColor: "orange",
    socialLinks: {
      linkedin: "#",
      twitter: "#",
    },
  },
  {
    id: "2",
    name: "Soumya Chauhan",
    position: "Chief Operating Officer",
    image: member2,
    bio: "Ensuring seamless operations and fostering an environment where excellence thrives.",
    experience: "15+ years",
    specialization: "Operations & Client Relations",
    bgColor: "teal",
    socialLinks: {
      linkedin: "#",
    },
  },
  {
    id: "3",
    name: "Suraj Dahal",
    position: "Sales Director",
    image: member3,
    bio: "Crafting innovative strategies that connect our solutions with your needs, expanding our reach and impact.",
    experience: "12+ years",
    specialization: "Technology & Product Innovation",
    bgColor: "coral",
    socialLinks: {
      linkedin: "#",
      twitter: "#",
    },
  },
  {
    id: "4",
    name: "Palani Murugan",
    position: "Technical Director",
    image: member4,
    bio: "The Technical Department leads with expertise in product development, driving excellence, efficiency, and continuous improvement.",
    experience: "10+ years",
    specialization: "Production & Quality Control",
    bgColor: "sky",
    socialLinks: {
      linkedin: "#",
    },
  },
  // {
  //   id: "5",
  //   name: "Vikram Singh",
  //   position: "Sales Director",
  //   image: member5,
  //   bio: "Vikram leads our sales initiatives across India and international markets, building lasting partnerships with furniture manufacturers and woodworking professionals.",
  //   experience: "14+ years",
  //   specialization: "Sales Strategy & Market Expansion",
  //   bgColor: "mint",
  //   socialLinks: {
  //     linkedin: "#",
  //     twitter: "#",
  //   },
  // },
  // {
  //   id: "6",
  //   name: "Meera Joshi",
  //   position: "Customer Success Manager",
  //   image: member6,
  //   bio: "Meera ensures our customers achieve maximum value from our solutions, providing dedicated support and training for all woodworking equipment.",
  //   experience: "8+ years",
  //   specialization: "Customer Support & Training",
  //   bgColor: "slate",
  //   socialLinks: {
  //     linkedin: "#",
  //   },
  // },
];

