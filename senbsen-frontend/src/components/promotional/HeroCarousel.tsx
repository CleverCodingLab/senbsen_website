import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Logo from "@/assets/Logo Senbsen.png";

// Import banner images from assets/promotional folder
import banner1 from '@/assets/promotional/Package Banner 1.jpg';
import banner2 from '@/assets/promotional/Package Banner 2.jpg';
import banner3 from '@/assets/promotional/Package Banner 3.jpg';
import banner1Mobile from '@/assets/promotional/Package Banner 1 M.jpg';
import banner2Mobile from '@/assets/promotional/Package Banner 2 M.jpg';
import banner3Mobile from '@/assets/promotional/Package Banner 3 M.jpg';

// Array of banner images from assets/promotional folder
const bannerImages = [
    banner1,
    banner2,
    banner3
];

const mobilebannerImages = [
    banner1Mobile,
    banner2Mobile,
    banner3Mobile
];

const AUTO_PLAY_INTERVAL = 5000; // 5 seconds

interface Slide {
    id: number;
    badge: string;
    title: string;
    subtitle: string;
}

const slides: Slide[] = [
    {
        id: 1,
        badge: 'Complete Setup @25 Lakh',
        title: 'Upgrade Your Woodworking Factory',
        subtitle: 'All essential industrial machines in one powerful package',
    },
    {
        id: 2,
        // badge: 'Premium Edge Finishing',
        badge: 'Complete Setup @25 Lakh',
        title: 'Automatic Edge Banding Machine',
        subtitle: 'Professional finish for modern furniture production',
    },
    {
        id: 3,
        // badge: 'Precision Panel Cutting',
        badge: 'Complete Setup @25 Lakh',
        title: 'Heavy Duty Panel Saw Machine',
        subtitle: 'Designed for high-speed, accurate panel processing',
    },
];

interface HeroCarouselProps {
    onCtaClick: () => void;
}

const HeroCarousel: React.FC<HeroCarouselProps> = ({ onCtaClick }) => {
    const [currentSlide, setCurrentSlide] = useState(0);
    const [direction, setDirection] = useState(1);
    const [isPaused, setIsPaused] = useState(false);
    const [progress, setProgress] = useState(0);
    const [isMobile, setIsMobile] = useState(false);

    const nextSlide = useCallback(() => {
        setDirection(1);
        setCurrentSlide((prev) => (prev + 1) % slides.length);
        setProgress(0); // Reset progress on slide change
    }, []);

    // Auto-play functionality with pause after user interaction
    useEffect(() => {
        if (isPaused) return;

        const timer = setInterval(nextSlide, AUTO_PLAY_INTERVAL);
        return () => clearInterval(timer);
    }, [isPaused, nextSlide]);

    // Handle user click with temporary pause
    const handleUserClick = useCallback(() => {
        // Temporarily pause auto-play to prevent immediate auto-advance
        setIsPaused(true);
        nextSlide();

        // Resume auto-play after a short delay
        setTimeout(() => {
            setIsPaused(false);
        }, 1000); // Resume after 1 second
    }, [nextSlide]);

    // Progress bar animation
    useEffect(() => {
        if (isPaused) return;

        const progressInterval = 50; // Update every 50ms for smooth animation
        const increment = (progressInterval / AUTO_PLAY_INTERVAL) * 100;

        const timer = setInterval(() => {
            setProgress((prev) => Math.min(prev + increment, 100));
        }, progressInterval);

        return () => clearInterval(timer);
    }, [isPaused, currentSlide]);

    // Reset progress when slide changes
    useEffect(() => {
        setProgress(0);
    }, [currentSlide]);

    // Detect mobile screen size
    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768); // md breakpoint
        };

        checkMobile();
        window.addEventListener('resize', checkMobile);

        return () => window.removeEventListener('resize', checkMobile);
    }, []);


    const goToSlide = (idx: number) => {
        setDirection(idx > currentSlide ? 1 : -1);
        setCurrentSlide(idx);
        setProgress(0);
    };

    // Select appropriate image array based on screen size
    const currentImages = isMobile ? mobilebannerImages : bannerImages;

    // Image animation variants - Ken Burns zoom effect with transparent dissolve
    const imageVariants = {
        enter: (direction: number) => ({
            scale: 1.2,
            opacity: 0,
            x: 0, // Remove horizontal movement for dissolve effect
            filter: 'blur(10px)', // Add blur for smoother transition
        }),
        center: {
            scale: 1.1,
            opacity: 1,
            x: 0,
            filter: 'blur(0px)', // Clear blur
            transition: {
                duration: 1.2,
                ease: [0.25, 0.46, 0.45, 0.94] as const,
            },
        },
        exit: (direction: number) => ({
            scale: 1,
            opacity: 0,
            x: 0, // Remove horizontal movement for dissolve effect
            filter: 'blur(10px)', // Add blur for smoother transition
            transition: {
                duration: 0.8,
                ease: [0.25, 0.46, 0.45, 0.94] as const,
            },
        }),
    };

    // Content animation variants
    const contentVariants = {
        enter: {
            opacity: 0,
            y: 60,
            scale: 0.95,
        },
        center: {
            opacity: 1,
            y: 0,
            scale: 1,
            transition: {
                duration: 0.8,
                delay: 0.3,
                ease: [0.25, 0.46, 0.45, 0.94] as const,
            },
        },
        exit: {
            opacity: 0,
            y: -40,
            scale: 0.98,
            transition: {
                duration: 0.5,
                ease: [0.25, 0.46, 0.45, 0.94] as const,
            },
        },
    };

    // Badge animation
    const badgeVariants = {
        enter: { opacity: 0, scale: 0.8, y: -20 },
        center: {
            opacity: 1,
            scale: 1,
            y: 0,
            transition: { duration: 0.6, delay: 0.5, ease: 'easeOut' as const },
        },
        exit: { opacity: 0, scale: 0.9, transition: { duration: 0.3 } },
    };

    return (
        <section
            className="relative min-h-[90vh] md:min-h-screen flex flex-col cursor-pointer overflow-hidden"
            onClick={handleUserClick}
        >
            {/* Background Image with Ken Burns Effect */}
            <div className="absolute inset-0 overflow-hidden">
                <AnimatePresence initial={false} custom={direction} mode="popLayout">
                    <motion.div
                        key={currentSlide}
                        custom={direction}
                        variants={imageVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        className="absolute inset-0"
                    >
                        <img
                            src={currentImages[currentSlide]}
                            alt="Premium industrial showroom"
                            className="w-full h-full object-cover"
                        />
                    </motion.div>
                </AnimatePresence>

                {/* Gradient Overlays */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/20 to-black/70" />
                <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-black/40" />

                {/* Animated Vignette */}
                <motion.div
                    className="absolute inset-0"
                    animate={{
                        background: [
                            'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.6) 100%)',
                            'radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.5) 100%)',
                            'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.6) 100%)',
                        ],
                    }}
                    transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                />
            </div>

            {/* Header */}
            <header className="relative z-20 w-full py-4 md:py-6 px-4 flex items-center justify-between max-w-full">
                <img
                    src={Logo}
                    alt="Senbsen India Logo"
                    className="h-8 md:h-10 w-auto flex-shrink-0"
                />
                <a
                    href="tel:+919187374269"
                    className="btn-phone-glass text-xs md:text-sm flex-shrink-0"
                    onClick={(e) => e.stopPropagation()}
                >
                    <svg className="w-3 h-3 md:w-4 md:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    <span className="hidden sm:inline">+91 91873 74269</span>
                    <span className="sm:hidden">Call</span>
                </a>
            </header>

            {/* Hero Content */}
            <div className="relative z-10 flex-1 flex items-center justify-center container mx-auto px-4">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentSlide}
                        variants={contentVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        className="text-center max-w-4xl mx-auto"
                    >
                        {/* Badge */}
                        <motion.span
                            variants={badgeVariants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            className="inline-block bg-transparent border-2 border-[#ff5e1f] text-white px-6 py-2 rounded-full text-sm sm:text-lg font-semibold mb-6"
                            style={{ textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}
                        >
                            {slides[currentSlide].badge.replace('@25 Lakh', '')}
                            {slides[currentSlide].badge.includes('@25 Lakh') && (
                                <span style={{ color: '#ff5e1f', WebkitTextStroke: '0px' }}>
                                    @25 Lakh
                                </span>
                            )}
                        </motion.span>

                        {/* Title */}
                        <motion.h1
                            className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-4 leading-tight px-2"
                            style={{
                                textShadow: '0 4px 20px rgba(0,0,0,0.5), 0 2px 4px rgba(0,0,0,0.3)',
                            }}
                        >
                            {slides[currentSlide].title === 'Upgrade Your Woodworking Factory' ? (
                                <>
                                    Upgrade Your
                                    <br className="md:hidden" />
                                    {" "}Woodworking Factory
                                </>
                            ) : slides[currentSlide].title === 'Heavy Duty Panel Saw Machine' ? (
                                <>
                                    Heavy Duty
                                    <br className="md:hidden" />
                                    {" "}Panel Saw Machine
                                </>
                            ) : (
                                slides[currentSlide].title
                            )}
                        </motion.h1>

                        {/* Subtitle */}
                        <motion.p
                            className="text-lg md:text-xl text-white/90 mb-60 max-w-2xl mx-auto"
                            style={{ textShadow: '0 2px 8px rgba(0,0,0,0.4)' }}
                        >
                            {slides[currentSlide].subtitle === 'All essential industrial machines in one powerful package' ? (
                                <>
                                    All essential industrial machines in
                                    <br className="md:hidden" />
                                    {" "}one powerful package
                                </>
                            ) : (
                                slides[currentSlide].subtitle
                            )}
                        </motion.p>

                        {/* CTA Button */}
                        <motion.button
                            onClick={(e) => {
                                e.stopPropagation();
                                onCtaClick();
                            }}
                            whileHover={{ scale: 1.05, boxShadow: '0 20px 40px rgba(255, 94, 31, 0.4)' }}
                            whileTap={{ scale: 0.95 }}
                            transition={{ type: "spring", stiffness: 400, damping: 17 }}
                            className="btn-primary-promo text-lg shadow-xl shadow-primary/30"
                        >
                            Get Details Now
                        </motion.button>
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Slide Indicators with Progress */}
            <div className="relative z-10 flex justify-center items-center gap-3 py-4">
                {slides.map((_, idx) => (
                    <button
                        key={idx}
                        onClick={(e) => {
                            e.stopPropagation();
                            goToSlide(idx);
                        }}
                        className="relative h-2 rounded-full overflow-hidden transition-all duration-300"
                        style={{
                            width: idx === currentSlide ? '2.5rem' : '0.5rem',
                            backgroundColor: 'rgba(255, 94, 31, 0.3)',
                        }}
                        aria-label={`Go to slide ${idx + 1}`}
                    >
                        {/* Progress fill for active slide */}
                        {idx === currentSlide && (
                            <motion.div
                                className="absolute inset-0 rounded-full"
                                style={{
                                    backgroundColor: '#ff5e1f',
                                    width: `${progress}%`,
                                }}
                                initial={{ width: '0%' }}
                                animate={{ width: `${progress}%` }}
                                transition={{ duration: 0.05, ease: 'linear' }}
                            />
                        )}
                        {/* Static fill for inactive slides */}
                        {idx !== currentSlide && (
                            <div
                                className="absolute inset-0 rounded-full"
                                style={{ backgroundColor: '#ff5e1f', opacity: 0.5 }}
                            />
                        )}
                    </button>
                ))}
            </div>

            {/* Click Hint */}
            <motion.p
                className="relative z-10 pb-4 text-center text-white/50 text-xs"
                animate={{ opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 2, repeat: Infinity }}
            >
                Click anywhere to see next slide
            </motion.p>
        </section>
    );
};

export default HeroCarousel;
