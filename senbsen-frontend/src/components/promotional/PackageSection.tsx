import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import MachineSpecsModal from './MachineSpecsModal';

// Import machine images from assets
import coldPress from '@/assets/promotional/Cold Press.jpg';
import panelSaw from '@/assets/promotional/Panelsaw.jpg';
import edgeBanding from '@/assets/promotional/Edge Banding machine.jpg';
import boringMachine from '@/assets/promotional/Boaring Machine.jpg';

const machines = [
  {
    id: 1,
    name: 'Cold Press Machine',
    description: 'Heavy-duty pressing for strong panels',
    image: coldPress,
  },
  {
    id: 2,
    name: 'Panel Saw Machine',
    description: 'Accurate & stable cutting performance',
    image: panelSaw,
  },
  {
    id: 3,
    name: 'Automatic Edge Banding Machine',
    description: 'Premium finish for modern furniture',
    image: edgeBanding,
  },
  {
    id: 4,
    name: 'Triple Head Multi Boring Machine',
    description: 'High-speed drilling with precision',
    image: boringMachine,
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const cardVariants = {
  hidden: {
    opacity: 0,
    y: 40,
    scale: 0.95,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring" as const,
      stiffness: 100,
      damping: 15,
    },
  },
};

const PackageSection: React.FC = () => {
  const [selectedMachine, setSelectedMachine] = useState<typeof machines[0] | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Disable/enable body scrolling when modal opens/closes
  useEffect(() => {
    if (isModalOpen) {
      // Disable scrolling
      document.body.style.overflow = 'hidden';
      document.body.style.paddingRight = '0px'; // Prevent layout shift if scrollbar disappears
    } else {
      // Re-enable scrolling
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    }

    // Cleanup on unmount
    return () => {
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    };
  }, [isModalOpen]);

  const handleViewDetails = (machine: typeof machines[0]) => {
    setSelectedMachine(machine);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTimeout(() => setSelectedMachine(null), 300);
  };

  return (
    <>
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          {/* Section Title */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <motion.span
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="inline-block px-4 py-1.5 rounded-full text-sm font-medium mb-4"
              style={{
                background: 'rgba(216, 91, 0, 0.15)',
                color: '#d85b00',
                border: '1px solid rgba(216, 91, 0, 0.3)'
              }}
            >
              Complete Factory Setup @25 Lakh
            </motion.span>
            <h2 className="text-3xl md:text-5xl font-bold text-foreground">
              What You Get in This{' '}
              <span style={{ color: '#d85b00' }}>Package</span>
            </h2>
          </motion.div>

          {/* Machine Cards Grid */}
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
          >
            {machines.map((machine) => (
              <motion.div
                key={machine.id}
                variants={cardVariants}
                whileHover={{
                  y: -12,
                  scale: 1.02,
                  transition: { type: "spring", stiffness: 300, damping: 20 }
                }}
                onClick={() => handleViewDetails(machine)}
                className="group cursor-pointer rounded-[2rem] overflow-hidden"
                style={{
                  background: '#d85b00',
                  boxShadow: '0 25px 50px -12px rgba(216, 91, 0, 0.3)',
                }}
              >
                {/* Image Area */}
                <div className="aspect-[4/3] relative overflow-hidden bg-white/10 rounded-t-[2rem]">
                  <motion.img
                    src={machine.image}
                    alt={machine.name}
                    className="w-full h-full object-cover p-1 rounded-t-[2rem]"
                    whileHover={{ scale: 1.08, rotate: 1 }}
                    transition={{ type: "spring", stiffness: 200, damping: 20 }}
                  />
                  {/* Animated glow effect */}
                  <motion.div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700"
                    style={{
                      background: 'radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.15) 0%, transparent 70%)',
                    }}
                  />
                  {/* Shine sweep effect */}
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-all duration-700"
                    style={{
                      background: 'linear-gradient(105deg, transparent 40%, rgba(255, 255, 255, 0.15) 45%, rgba(255, 255, 255, 0.25) 50%, rgba(255, 255, 255, 0.15) 55%, transparent 60%)',
                      transform: 'translateX(-100%)',
                      animation: 'shine 1.5s ease-in-out',
                    }}
                  />
                  {/* Corner accent */}
                  <div
                    className="absolute top-0 right-0 w-24 h-24 opacity-50 group-hover:opacity-80 transition-opacity duration-500"
                    style={{
                      background: 'radial-gradient(circle at 100% 0%, rgba(255, 255, 255, 0.3) 0%, transparent 70%)',
                    }}
                  />
                </div>

                {/* Text Area */}
                <div
                  className="relative px-8 py-6"
                  style={{
                    background: 'rgba(0, 0, 0, 0.15)',
                  }}
                >
                  {/* Top border accent */}
                  <div
                    className="absolute top-0 left-8 right-8 h-[2px] rounded-full group-hover:left-4 group-hover:right-4 transition-all duration-500"
                    style={{
                      background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent)',
                      opacity: 0.6,
                    }}
                  />

                  <motion.h3
                    className="text-xl md:text-2xl font-bold text-white uppercase tracking-wide mb-2"
                    whileHover={{ x: 4 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    {machine.name}
                  </motion.h3>
                  <p className="text-white/80 text-sm leading-relaxed group-hover:text-white transition-colors duration-300">
                    {machine.description}
                  </p>

                  {/* View details hint - always visible */}
                  <motion.div
                    className="flex items-center gap-2 mt-4"
                  >
                    <span className="text-sm font-medium text-white">
                      View Details
                    </span>
                    <motion.svg
                      className="w-4 h-4 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      animate={{ x: [0, 4, 0] }}
                      transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </motion.svg>
                  </motion.div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Machine Specs Modal */}
      <MachineSpecsModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        machine={selectedMachine}
      />
    </>
  );
};

export default PackageSection;
