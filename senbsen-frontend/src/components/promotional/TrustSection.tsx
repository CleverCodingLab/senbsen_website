import React from 'react';
import { motion } from 'framer-motion';

// Import trust images from assets
import trust1 from '@/assets/promotional/1T.webp';
import trust2 from '@/assets/promotional/2T.webp';
import trust3 from '@/assets/promotional/3T.webp';
import trust4 from '@/assets/promotional/4T.webp';
import trust5 from '@/assets/promotional/5T.webp';

// Optimized trust images array
const trustImages = [
  {
    src: trust1,
    alt: 'Happy client workshop',
    isLarge: true, // First image is long/large
  },
  {
    src: trust2,
    alt: 'Workshop professionals',
    isLarge: false,
  },
  {
    src: trust3,
    alt: 'Quality craftsmanship',
    isLarge: false,
  },
  {
    src: trust4,
    alt: 'Modern woodworking tools',
    isLarge: false,
  },
  {
    src: trust5,
    alt: 'CNC machine in action',
    isLarge: false,
  },
];

const TrustSection: React.FC = () => {
  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        {/* Section Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-5xl font-bold text-foreground">
            Trusted By
            <br className="md:hidden" />
            {" "} Workshops Across India
          </h2>
        </motion.div>

        {/* Optimized Bento Grid - 5 Images */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4 max-w-5xl mx-auto h-auto md:h-[500px]">
          {trustImages.map((image, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{
                scale: image.isLarge ? 1.03 : 1.05,
                y: image.isLarge ? -4 : 0
              }}
              className={`${image.isLarge
                ? 'col-span-2 md:col-span-1 row-span-1 md:row-span-2 bento-item cursor-pointer group overflow-hidden aspect-square md:aspect-auto min-h-[200px] md:min-h-0'
                : 'col-span-1 row-span-1 bento-item cursor-pointer group overflow-hidden min-h-[250px] md:min-h-0'
                }`}
            >
              <img
                src={image.src}
                alt={image.alt}
                className="w-full h-full object-cover rounded-2xl transition-transform duration-500 group-hover:scale-110"
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustSection;
