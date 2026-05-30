import React from 'react';
import { motion } from 'framer-motion';

// Import audience images from assets
import audienceKitchen from '@/assets/promotional/Modular.webp';
import audienceFactory from '@/assets/promotional/Furniture factories.webp';
import audienceWorkshop from '@/assets/promotional/Growing carpentary.webp';
import audienceOwners from '@/assets/promotional/New factory setup.webp';

const audiences = [

  {
    id: 1,
    label: 'New Factory Setup Owners',
    image: audienceOwners,
  },
  {
    id: 2,
    label: 'Furniture Factories',
    image: audienceFactory,
  },
  {
    id: 3,
    label: 'Modular Kitchen Units',
    image: audienceKitchen,
  },
  {
    id: 4,
    label: 'Growing Carpentry Workshops',
    image: audienceWorkshop,
  },



];

const AudienceSection: React.FC = () => {
  return (
    <section className="pt-20 pb-16">
      <div className="container mx-auto px-4">
        {/* Section Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-2xl md:text-3xl lg:text-5xl font-bold text-white">
            Designed For<br />
            Serious Manufacturers
          </h2>
        </motion.div>

        {/* Audience Cards */}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6 max-w-6xl mx-auto">
          {audiences.map((audience, idx) => (
            <motion.div
              key={audience.id}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              whileHover={{ y: -6, scale: 1.02 }}
              className="card-audience group cursor-pointer"
            >
              {/* Image */}
              <div className="aspect-[4/5] overflow-hidden">
                <img
                  src={audience.image}
                  alt={audience.label}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </div>

              {/* Label */}
              <div className="flex items-center justify-center min-h-[80px] md:min-h-[100px] p-4 text-center transition-colors duration-300 group-hover:bg-primary/5">
                <p className="font-semibold text-foreground text-sm md:text-base leading-tight group-hover:text-primary transition-colors duration-300">
                  {audience.label}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AudienceSection;
