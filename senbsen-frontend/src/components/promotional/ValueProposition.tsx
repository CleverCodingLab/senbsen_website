import React, { useRef, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, Volume2, VolumeX } from 'lucide-react';

// Import promotional video from assets
import promoVideo from '@/assets/promotional/promo.webm';

// Placeholder image - replace with actual professional image
const valueProfessional = '/placeholder.svg';

const benefits = [
  'Complete factory-ready setup',
  'Faster production cycles',
  'Consistent finishing quality',
  'Designed for scalability',
];

const ValueProposition: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = useState(true);

  const toggleMute = () => {
    const video = videoRef.current;
    if (video) {
      video.muted = !video.muted;
      setIsMuted(video.muted);
    }
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            // Video is in view, try to play
            video.play().catch(() => {
              // Silently handle autoplay failure (browsers may block it)
            });
          } else {
            // Video is out of view, pause
            video.pause();
          }
        });
      },
      { threshold: 0.5 } // Trigger when 50% of the video is visible
    );

    // Ensure initial muted state
    video.muted = isMuted;

    observer.observe(video);

    return () => {
      observer.unobserve(video);
    };
  }, []);

  return (
    <section className="pt-8 pb-0">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-8 items-center max-w-6xl mx-auto">
          {/* Left - Headline */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center md:text-left"
          >
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold leading-tight">
              <span style={{ color: "#ff5e1f" }}>One</span>
              <span className="hidden md:inline"><br /></span>
              <span style={{ color: "#ff5e1f" }}> Investment.</span>
              <br />
              <span className="text-white">Multiple Advantages.</span>
            </h2>
          </motion.div>

          {/* Center - Professional Video */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex justify-center"
          >
            <div className="relative">
              <video
                ref={videoRef}
                muted={isMuted}
                loop
                playsInline
                className="max-h-[400px] object-contain rounded-2xl shadow-lg"
                style={{ borderRadius: '20px' }}
                controlsList="nodownload nofullscreen noremoteplayback"
              >
                <source src={promoVideo} type="video/webm" />
                Your browser does not support the video tag.
              </video>

              {/* Unmute Button Overlay - Attached to Video */}
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1, duration: 0.3 }}
                onClick={toggleMute}
                className="absolute bottom-3 right-3 w-8 h-8 md:w-10 md:h-10 bg-black/60 hover:bg-black/80 text-white rounded-full transition-all duration-200 backdrop-blur-sm border border-white/20 flex items-center justify-center"
                style={{
                  bottom: '12px',
                  right: '12px'
                }}
                aria-label={isMuted ? "Unmute video" : "Mute video"}
              >
                {isMuted ? (
                  <VolumeX className="w-4 h-4 md:w-5 md:h-5" />
                ) : (
                  <Volume2 className="w-4 h-4 md:w-5 md:h-5" />
                )}
              </motion.button>
            </div>
          </motion.div>

          {/* Right - Benefits */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="space-y-4"
          >
            {benefits.map((benefit, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 text-white"
              >
                <div className="flex gap-0.5" style={{ color: "#ff5e1f" }}>
                  <ChevronRight className="w-5 h-5" />
                  <ChevronRight className="w-5 h-5 -ml-3" />
                  <ChevronRight className="w-5 h-5 -ml-3" />
                </div>
                <span className="text-lg font-medium">{benefit}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default ValueProposition;
