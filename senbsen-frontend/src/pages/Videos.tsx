import { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, X } from 'lucide-react';
import { videos } from '@/data/mockData';
import factoryImage from '@/assets/factory-floor.webp';
import { Seo } from '@/components/seo/Seo';
import { PAGE_SEO } from '@/config/pageSeo';

type VideoType = 'all' | 'product' | 'promotional' | 'process';

const Videos = () => {
  const [activeFilter, setActiveFilter] = useState<VideoType>('all');
  const [playingVideo, setPlayingVideo] = useState<string | null>(null);

  const filters: { value: VideoType; label: string }[] = [
    { value: 'all', label: 'All Videos' },
    { value: 'product', label: 'Product Videos' },
    { value: 'promotional', label: 'Promotional' },
    { value: 'process', label: 'Process Videos' },
  ];

  const filteredVideos =
    activeFilter === 'all'
      ? videos
      : videos.filter((v) => v.type === activeFilter);

  return (
    <main className="min-h-screen">
      <Seo {...PAGE_SEO.videos} />
      {/* Hero Section - same padding & structure as home HeroSection */}
      <section className="relative p-2 md:p-[6px]">
        <div className="relative h-[50vh] min-h-[400px] w-full overflow-hidden rounded-[2rem] md:rounded-[3rem] border-2 border-border/30">
          {/* Background Image */}
          <div className="absolute inset-0">
            <img
              src={factoryImage}
              alt="Manufacturing facility"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 hero-overlay" />
          </div>
          {/* Content */}
          <div className="relative h-full flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center pt-16"
            >
              <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-4">
                Video Gallery
              </h1>
              <p className="text-xl text-primary-foreground/80 max-w-2xl mx-auto px-4">
                Watch our machines in action and learn about our manufacturing process.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Filters */}
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-wrap justify-center gap-2 mb-12">
          {filters.map((filter) => (
            <button
              key={filter.value}
              onClick={() => setActiveFilter(filter.value)}
              className={`px-6 py-2.5 rounded-full font-medium transition-all ${
                activeFilter === filter.value
                  ? 'bg-accent text-white shadow-accent-glow'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {/* Videos Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVideos.map((video, index) => (
            <motion.div
              key={video.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="group"
            >
              <div
                className="card-industrial rounded-xl overflow-hidden cursor-pointer"
                onClick={() => setPlayingVideo(video.videoUrl)}
              >
                <div className="relative aspect-video bg-muted overflow-hidden">
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-foreground/30 group-hover:bg-foreground/40 transition-colors flex items-center justify-center">
                    <div className="w-16 h-16 rounded-full bg-accent flex items-center justify-center shadow-accent-glow group-hover:scale-110 transition-transform">
                      <Play className="w-6 h-6 text-accent-foreground ml-1" />
                    </div>
                  </div>
                  <div className="absolute bottom-3 right-3 bg-foreground/80 text-primary-foreground text-xs font-medium px-2 py-1 rounded">
                    {video.duration}
                  </div>
                </div>
                <div className="p-4">
                  <span className="text-xs text-accent font-medium uppercase tracking-wide">
                    {video.type}
                  </span>
                  <h3 className="font-display font-semibold text-foreground mt-1 group-hover:text-accent transition-colors line-clamp-2">
                    {video.title}
                  </h3>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Video Modal */}
      {playingVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-foreground/80 backdrop-blur-sm"
            onClick={() => setPlayingVideo(null)}
          />
          <div className="relative w-full max-w-4xl aspect-video bg-black rounded-2xl overflow-hidden">
            <button
              onClick={() => setPlayingVideo(null)}
              className="absolute top-4 right-4 z-10 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <iframe
              src={playingVideo}
              className="w-full h-full"
              allow="autoplay; encrypted-media"
              allowFullScreen
            />
          </div>
        </div>
      )}
    </main>
  );
};

export default Videos;
