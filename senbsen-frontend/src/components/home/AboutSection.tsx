import { motion, useInView } from 'framer-motion';
import { useRef, useEffect, useState } from 'react';
import { Award, Clock, Wrench, Users } from 'lucide-react';
import factoryImage from '@/assets/Artboard 2.webp';

const useCountUp = (end: number, duration: number = 2000, start: boolean = false) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!start) return;

    let startTime: number;
    let animationFrame: number;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      setCount(Math.floor(progress * end));

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [end, duration, start]);

  return count;
};

const AboutSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  const stats = [
    { icon: Clock, value: 15, suffix: '+', label: 'Years Experience' },
    { icon: Users, value: 500, suffix: '+', label: 'Happy Clients' },
    { icon: Wrench, value: 1000, suffix: '+', label: 'Machines Installed' },
    { icon: Award, value: 50, suffix: '+', label: 'Awards Won' },
  ];

  return (
    <section ref={ref} className="py-20 md:py-28 bg-background relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 right-0 w-96 h-96 bg-accent rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-navy rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 relative">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Image Section */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8 }}
            className="relative"
          >
            <div className="relative rounded-2xl overflow-hidden shadow-industrial">
              <img
                src={factoryImage}
                alt="Senbsen India manufacturing facility"
                width={900}
                height={550}
                decoding="async"
                className="w-full h-auto object-cover aspect-[900/550]"
                loading="lazy"
              />
              {/* <div className="absolute inset-0 bg-gradient-to-t from-navy/60 to-transparent" /> */}
            </div>

            {/* Experience Badge */}
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={isInView ? { scale: 1, opacity: 1 } : {}}
              transition={{ delay: 0.5, type: 'spring', stiffness: 200 }}
              className="absolute -bottom-4 -right-3 md:-bottom-6 md:right-8 bg-accent text-white p-4 md:p-6 rounded-xl md:rounded-2xl shadow-accent-glow"
            >
              <span className="font-display text-2xl md:text-4xl font-bold block">15+</span>
              <span className="text-xs md:text-sm font-medium">Years of Excellence</span>
            </motion.div>
          </motion.div>

          {/* Content Section */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <span className="inline-block px-4 py-1.5 bg-accent/10 text-accent rounded-full text-sm font-medium mb-4">
              About Senbsen India
            </span>

            <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-6">
              Crafting the Future of{' '}
              <span className="text-accent">Woodworking</span>
            </h2>

            <p className="text-muted-foreground text-lg leading-relaxed mb-6">
              Senbsen India is a trusted name in making advanced woodworking machines that help businesses produce furniture easily and efficiently. Our machines are built with modern technology to save time, reduce waste, and make manufacturing stress-free.
            </p>

            <p className="text-muted-foreground leading-relaxed mb-8">
              We aim to support the Indian furniture industry by providing top-quality solutions that improve productivity. From small workshops to large-scale production facilities, our range of CNC routers, panel saws, edge banders, and drilling machines cater to every need.
            </p>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {stats.map((stat, index) => (
                <StatCard
                  key={stat.label}
                  stat={stat}
                  index={index}
                  isInView={isInView}
                />
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

interface StatCardProps {
  stat: { icon: React.ElementType; value: number; suffix: string; label: string };
  index: number;
  isInView: boolean;
}

const StatCard = ({ stat, index, isInView }: StatCardProps) => {
  const count = useCountUp(stat.value, 2000, isInView);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: 0.4 + index * 0.1 }}
      className="text-center p-4 rounded-xl bg-card border border-border"
    >
      <stat.icon className="w-6 h-6 text-accent mx-auto mb-2" />
      <span className="font-display text-2xl font-bold text-foreground block">
        {count}{stat.suffix}
      </span>
      <span className="text-xs text-muted-foreground">{stat.label}</span>
    </motion.div>
  );
};

export default AboutSection;
