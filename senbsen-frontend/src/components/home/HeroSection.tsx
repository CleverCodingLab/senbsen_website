import { type TouchEvent, type ImgHTMLAttributes, useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { heroSlides as mockHeroSlides } from '@/data/mockData';
import desktopPoster from '@/assets/desktop_poster.webp';
import mobilePoster from '@/assets/mobile_poster.webp';
import { useSettings } from '@/hooks/useWebsiteData';

/** React 18 DOM uses lowercase fetchpriority; TS ImgHTMLAttributes uses fetchPriority. */
const imgFetchPriorityProp = (priority: 'high' | 'low' | 'auto') => ({ fetchpriority: priority });

interface HeroSlide {
  id: string;
  type: 'image' | 'video';
  title?: string;
  subtitle?: string;
  catchyText?: string;
  cta: string;
  ctaLink: string;
  videoUrl?: string;
  mobileVideoUrl?: string;
  imageUrl?: string;
  mobileImgUrl?: string;
}

const normalizeCtaLink = (link?: string) => {
  if (!link) return '/contact/';
  if (link.startsWith('http') || link.startsWith('#')) return link;
  return link.endsWith('/') ? link : `${link}/`;
};

const HeroSection = () => {
  const { data: settings } = useSettings();
  const heroSlides =
    (Array.isArray(settings?.heroSlides) ? (settings?.heroSlides as HeroSlide[]) : null) ??
    (mockHeroSlides as unknown as HeroSlide[]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isMobileViewport, setIsMobileViewport] = useState(
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false
  );
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [hasVideoPlayedOnce, setHasVideoPlayedOnce] = useState(false);
  const [isAutoplayBlocked, setIsAutoplayBlocked] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lastVideoSrcRef = useRef<string | undefined>(undefined);
  const swipeStartX = useRef<number | null>(null);
  const isIOS = typeof navigator !== 'undefined' && /iPad|iPhone|iPod/.test(navigator.userAgent);
  const safeSlides = heroSlides.length ? heroSlides : (mockHeroSlides as unknown as HeroSlide[]);
  const currentHeroSlide = safeSlides[currentSlide % safeSlides.length] as HeroSlide;

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 767px)');
    const updateViewport = () => setIsMobileViewport(mediaQuery.matches);
    updateViewport();
    mediaQuery.addEventListener('change', updateViewport);
    return () => mediaQuery.removeEventListener('change', updateViewport);
  }, []);

  const currentVideoSrc =
    currentHeroSlide.type === 'video'
      ? (isMobileViewport && currentHeroSlide.mobileVideoUrl
        ? currentHeroSlide.mobileVideoUrl
        : currentHeroSlide.videoUrl)
      : undefined;
  const currentVideoSrcForPlayback =
    currentVideoSrc && isIOS && currentVideoSrc.toLowerCase().endsWith('.webm')
      ? currentVideoSrc.replace(/\.webm(\?.*)?$/i, '.mp4$1')
      : currentVideoSrc;
  const currentVideoType = currentVideoSrcForPlayback?.toLowerCase().includes('.mp4')
    ? 'video/mp4'
    : 'video/webm';
  const currentImageSrc =
    currentHeroSlide.type === 'image'
      ? (isMobileViewport && currentHeroSlide.mobileImgUrl
        ? currentHeroSlide.mobileImgUrl
        : currentHeroSlide.imageUrl)
      : undefined;
  const videoPosterSrc = isMobileViewport ? mobilePoster : desktopPoster;
  const showBottomCta = currentHeroSlide.type === 'video' || isMobileViewport;

  const primeVideoElement = useCallback((video: HTMLVideoElement) => {
    video.defaultMuted = true;
    video.muted = true;
    video.autoplay = true;
    video.loop = true;
    video.playsInline = true;
    video.setAttribute('muted', '');
    video.setAttribute('autoplay', '');
    video.setAttribute('loop', '');
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', 'true');
    video.setAttribute('x-webkit-airplay', 'deny');
  }, []);

  const tryPlayVideo = useCallback(async () => {
    if (currentHeroSlide.type !== 'video' || !videoRef.current) return;
    try {
      primeVideoElement(videoRef.current);
      await videoRef.current.play();
      setIsAutoplayBlocked(false);
    } catch {
      setIsAutoplayBlocked(true);
    }
  }, [currentHeroSlide.type, primeVideoElement]);

  useEffect(() => {
    if (currentHeroSlide.type === 'video') {
      if (!hasVideoPlayedOnce) setIsVideoReady(false);
      setIsAutoplayBlocked(false);
    }
  }, [currentHeroSlide.type, currentVideoSrcForPlayback, hasVideoPlayedOnce]);

  /** Defer ~1.8MB hero video until after first paint; poster covers LCP meanwhile. */
  useEffect(() => {
    if (currentHeroSlide.type !== 'video' || !videoRef.current) return;
    const video = videoRef.current;
    const sourceChanged = lastVideoSrcRef.current !== currentVideoSrcForPlayback;
    lastVideoSrcRef.current = currentVideoSrcForPlayback;

    const beginVideoLoad = () => {
      if (video.preload === 'none') {
        video.preload = 'auto';
        video.load();
      }
      void tryPlayVideo();
    };

    // Avoid reloading the first hero video on initial mount because it discards the buffer
    // and makes autoplay look stuck. Keep the iOS recovery path only for later source changes.
    if (sourceChanged && isIOS && hasVideoPlayedOnce) {
      video.preload = 'auto';
      video.load();
    }

    const idleWindow = window as Window & { requestIdleCallback?: typeof requestIdleCallback };
    let idleId: number | undefined;
    let cancelIdle: (() => void) | undefined;

    if (!sourceChanged || !hasVideoPlayedOnce) {
      if (typeof idleWindow.requestIdleCallback === 'function') {
        idleId = idleWindow.requestIdleCallback(() => beginVideoLoad(), { timeout: 1800 });
        cancelIdle = () => idleWindow.cancelIdleCallback?.(idleId!);
      }
    }

    const timer = setTimeout(() => {
      beginVideoLoad();
    }, sourceChanged && isIOS ? 120 : idleId ? 2000 : 400);

    return () => {
      clearTimeout(timer);
      cancelIdle?.();
    };
  }, [currentHeroSlide.type, currentVideoSrcForPlayback, tryPlayVideo, isIOS, hasVideoPlayedOnce]);

  useEffect(() => {
    if (currentHeroSlide.type !== 'video') return;

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') tryPlayVideo();
    };
    const onPageShow = () => tryPlayVideo();
    const onFirstUserInteraction = () => tryPlayVideo();

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pageshow', onPageShow);
    window.addEventListener('pointerdown', onFirstUserInteraction, { once: true });
    window.addEventListener('touchstart', onFirstUserInteraction, { once: true });

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pageshow', onPageShow);
      window.removeEventListener('pointerdown', onFirstUserInteraction);
      window.removeEventListener('touchstart', onFirstUserInteraction);
    };
  }, [currentHeroSlide.type, tryPlayVideo]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % safeSlides.length);
    }, currentSlide === 0 ? 20000 : 6000); // 20 seconds for video, 6 seconds for images
    return () => clearInterval(timer);
  }, [currentSlide, safeSlides.length]);
  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % safeSlides.length);
  };
  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + safeSlides.length) % safeSlides.length);
  };
  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    swipeStartX.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (swipeStartX.current === null) return;
    const swipeDistance = swipeStartX.current - e.changedTouches[0].clientX;
    const swipeThreshold = 40;

    if (swipeDistance > swipeThreshold) nextSlide();
    if (swipeDistance < -swipeThreshold) prevSlide();

    swipeStartX.current = null;
  };
  const scrollToNext = () => {
    window.scrollTo({
      top: window.innerHeight,
      behavior: 'smooth'
    });
  };
  return (
    <section className="relative box-border h-[100svh] md:h-screen min-h-0 p-0 md:p-[6px] overflow-hidden">
      {/* Rounded Container */}
      <div
        className="relative w-full h-full rounded-none md:rounded-[3rem] overflow-hidden bg-[#1d2228]"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Background Media */}
        <div className="absolute inset-0 bg-[#1d2228]">
          <AnimatePresence mode="wait">
            {currentHeroSlide.type === 'video' ? (
              <>
                {!isVideoReady && !hasVideoPlayedOnce && videoPosterSrc && (
                  <img
                    src={videoPosterSrc}
                    alt="Hero poster"
                    width={isMobileViewport ? 480 : 1280}
                    height={isMobileViewport ? 854 : 720}
                    decoding="async"
                    {...(imgFetchPriorityProp('high') as ImgHTMLAttributes<HTMLImageElement>)}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                )}
                <motion.div
                  className="absolute inset-0 overflow-hidden"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: isVideoReady ? 1 : 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45 }}
                >
                  <video
                    ref={videoRef}
                    poster={hasVideoPlayedOnce ? undefined : videoPosterSrc}
                    preload="none"
                    autoPlay
                    muted
                    loop
                    playsInline
                    disablePictureInPicture
                    className={`hero-video-cover${isIOS ? ' hero-video-cover--ios' : ''}`}
                    onLoadedData={() => {
                      setIsVideoReady(true);
                      tryPlayVideo();
                    }}
                    onLoadedMetadata={() => {
                      if (videoRef.current) {
                        primeVideoElement(videoRef.current);
                      }
                      tryPlayVideo();
                    }}
                    onCanPlay={() => {
                      setIsVideoReady(true);
                      tryPlayVideo();
                    }}
                    onCanPlayThrough={() => {
                      setIsVideoReady(true);
                      tryPlayVideo();
                    }}
                    onPlaying={() => {
                      setIsVideoReady(true);
                      setHasVideoPlayedOnce(true);
                      setIsAutoplayBlocked(false);
                    }}
                    onPause={() => {
                      if (currentHeroSlide.type === 'video' && document.visibilityState === 'visible') {
                        window.setTimeout(() => {
                          void tryPlayVideo();
                        }, 80);
                      }
                    }}
                    onError={(e) => console.log('Video failed to load:', e)}
                  >
                    {currentVideoSrcForPlayback && (
                      <source src={currentVideoSrcForPlayback} type={currentVideoType} />
                    )}
                  </video>
                </motion.div>
                {isAutoplayBlocked && (
                  <button
                    onClick={tryPlayVideo}
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 px-4 py-2 rounded-full bg-black/45 text-white text-sm backdrop-blur-sm"
                  >
                    Tap to play video
                  </button>
                )}
              </>
            ) : (
              <motion.img
                key={`image-${currentSlide}-${isMobileViewport ? 'mobile' : 'desktop'}`}
                src={currentImageSrc}
                alt="Industrial woodworking machinery"
                className="w-full h-full object-cover"
                width={isMobileViewport ? 828 : 1920}
                height={isMobileViewport ? 1200 : 1080}
                decoding="async"
                {...imgFetchPriorityProp(currentSlide === 0 ? 'high' : 'low')}
                loading={currentSlide === 0 ? 'eager' : 'lazy'}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
              />
            )}
          </AnimatePresence>

          {/* Base black tint */}
          {/* <div className="absolute inset-0 bg-black/40 pointer-events-none" /> */}

          {/* Transition shade: always starts from full black to avoid grey flash */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`transition-${currentSlide}`}
              className="absolute inset-0 bg-black pointer-events-none"
              initial={{ opacity: 1 }}
              animate={{ opacity: 0 }}
              exit={{ opacity: 1 }}
              transition={{ duration: 0.75, ease: 'easeInOut' }}
            />
          </AnimatePresence>
        </div>

        {/* Content */}
        <div className="relative h-full flex items-start md:items-center px-5 md:px-16 lg:px-24 pt-36 md:pt-0">
          <AnimatePresence mode="wait">
            <motion.div key={currentSlide} initial={{
              opacity: 0,
              y: 30
            }} animate={{
              opacity: 1,
              y: 0
            }} exit={{
              opacity: 0,
              y: -30
            }} transition={{
              duration: 0.6
            }} className="max-w-3xl w-full mt-0 text-center md:text-left mx-auto md:mx-0">


              {currentHeroSlide.type !== 'video' && (
                <motion.span initial={{
                  opacity: 0,
                  x: -20
                }} animate={{
                  opacity: 1,
                  x: 0
                }} transition={{
                  delay: 0.2
                }} className="inline-block px-4 py-1.5 bg-accent/20 text-accent rounded-full text-[10px] md:text-[10px] font-medium mb-4 md:mb-6">
                  Advanced Woodworking Solutions
                </motion.span>
              )}

              <motion.h1 initial={{
                opacity: 0,
                y: 20
              }} animate={{
                opacity: 1,
                y: 0
              }} transition={{
                delay: 0.3
              }} className="font-display text-[1.85rem] md:text-[1.5rem] lg:text-[2.45rem] xl:text-[3.1rem] font-bold text-primary-foreground mb-3 md:mb-5 leading-tight max-w-2xl whitespace-pre-line">
                {currentHeroSlide.title ?? ''}
              </motion.h1>

              <motion.p initial={{
                opacity: 0,
                y: 20
              }} animate={{
                opacity: 1,
                y: 0
              }} transition={{
                delay: 0.4
              }} className="text-xs md:text-sm text-primary-foreground/80 mb-5 md:mb-7 max-w-[22rem] md:max-w-2xl mx-auto md:mx-0 whitespace-pre-line line-clamp-2 md:line-clamp-none">
                {currentHeroSlide.subtitle ?? ''}
              </motion.p>

              {/* CTA Buttons for image slides */}
              {currentSlide !== 0 && !isMobileViewport && (
                <motion.div initial={{
                  opacity: 0,
                  y: 20
                }} animate={{
                  opacity: 1,
                  y: 0
                }} transition={{
                  delay: 0.5
                }} className="flex flex-wrap gap-4">
                  <Button asChild variant="glass" size="lg" className="font-semibold text-base px-8">
                    <Link to={normalizeCtaLink(currentHeroSlide.ctaLink)}>
                      {currentHeroSlide.cta}
                    </Link>
                  </Button>
                  <Button asChild variant="glass" size="lg" className="font-semibold text-base px-8">
                    <Link to="/contact/">Contact Us</Link>
                  </Button>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* CTA Buttons - centered at bottom (mobile all slides, desktop video only) */}
        {showBottomCta && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="absolute inset-x-0 bottom-[150px] md:bottom-36 z-20 flex justify-center px-4"
          >
            <div className="flex flex-nowrap md:flex-wrap justify-center md:justify-start gap-2 md:gap-4">
              <Button asChild variant="glass" size={isMobileViewport ? "sm" : "lg"} className="font-semibold text-sm md:text-base px-4 md:px-8">
                <Link to={normalizeCtaLink(currentHeroSlide.ctaLink)}>
                  {currentHeroSlide.cta}
                </Link>
              </Button>
              {(!isMobileViewport || currentHeroSlide.type === 'video') && (
                <Button asChild variant="glass" size={isMobileViewport ? "sm" : "lg"} className="font-semibold text-sm md:text-base px-4 md:px-8">
                  <Link to="/contact/">Contact Us</Link>
                </Button>
              )}
            </div>
          </motion.div>
        )}

        {/* Navigation Arrows - Desktop only */}
        <div className="hidden md:flex absolute bottom-1/2 translate-y-1/2 left-6 right-6 justify-between pointer-events-none">
          <button
            onClick={prevSlide}
            className="pointer-events-auto w-12 h-12 rounded-full bg-primary-foreground/10 backdrop-blur-sm text-primary-foreground hover:bg-primary-foreground/20 transition-colors flex items-center justify-center"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={nextSlide}
            className="pointer-events-auto w-12 h-12 rounded-full bg-primary-foreground/10 backdrop-blur-sm text-primary-foreground hover:bg-primary-foreground/20 transition-colors flex items-center justify-center"
            aria-label="Next slide"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>

        {/* Slide Indicators */}
        <div className="absolute bottom-24 left-1/2 -translate-x-1/2 flex gap-2">
          {safeSlides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${index === currentSlide ? 'w-8 bg-accent' : 'bg-primary-foreground/40 hover:bg-primary-foreground/60'}`}
            />
          ))}
        </div>

        {/* Scroll Indicator */}
        <motion.button
          onClick={scrollToNext}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-primary-foreground/70 hover:text-primary-foreground transition-colors"
          animate={{
            y: [0, 8, 0]
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity
          }}
        >
          <ChevronDown className="w-8 h-8" />
        </motion.button>
      </div>
    </section>
  );
};
export default HeroSection;
