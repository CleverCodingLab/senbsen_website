import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { teamMembers as mockTeamMembers } from "@/data/mockData";
import TeamMemberCard from "./TeamMemberCard";
import { useSettings } from "@/hooks/useWebsiteData";

const TeamSection = () => {
  const { data: settings } = useSettings();
  type TeamMemberLike = { isActive?: boolean; [key: string]: unknown };
  const teamMembersRaw: TeamMemberLike[] =
    (Array.isArray(settings?.teamMembers) ? settings?.teamMembers : null) ??
    (mockTeamMembers as unknown as TeamMemberLike[]);
  const teamMembers = teamMembersRaw.filter((member) => member?.isActive !== false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const isSectionInView = useInView(sectionRef, { amount: 0.3 });
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: false,
    align: "start",
    slidesToScroll: 1,
    containScroll: "trimSnaps",
  });

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
    setCanScrollPrev(emblaApi.canScrollPrev());
    setCanScrollNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  const onInit = useCallback(() => {
    if (!emblaApi) return;
    setScrollSnaps(emblaApi.scrollSnapList());
    setSelectedIndex(emblaApi.selectedScrollSnap());
    setCanScrollPrev(emblaApi.canScrollPrev());
    setCanScrollNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onInit();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onInit);
  }, [emblaApi, onSelect, onInit]);

  // Auto-play
  useEffect(() => {
    if (!emblaApi || !isSectionInView) return;
    const interval = setInterval(() => {
      if (emblaApi.canScrollNext()) {
        emblaApi.scrollNext();
      } else {
        emblaApi.scrollTo(0);
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [emblaApi, isSectionInView]);

  return (
    <section ref={sectionRef} className="py-20 px-6 md:px-12 lg:px-20 bg-background overflow-hidden">
      <div className="max-w-7xl mx-auto">

        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <motion.span
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="inline-block px-4 py-1.5 bg-accent/10 text-accent rounded-full text-sm font-medium mb-4"
          >
            Our Leadership Team
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-4xl md:text-5xl font-bold text-secondary mb-6"
          >
            Meet The Visionaries
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="text-muted-foreground text-lg max-w-2xl mx-auto leading-relaxed"
          >
            Our experienced leadership team brings decades of expertise,
            driving innovation and excellence in every solution we deliver.
          </motion.p>
        </motion.div>

        {/* Carousel Container */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="relative"
        >
          {/* Stage (arrows are centered relative to this area) */}
          <div className="relative">
            {/* Navigation Buttons - aligned to the image area (desktop) */}
            <button
              onClick={scrollPrev}
              disabled={!canScrollPrev}
              className="absolute left-0 inset-y-0 my-auto -translate-x-1/2 lg:-translate-y-10 z-10 w-12 h-12 rounded-full bg-card shadow-lg border border-border flex items-center justify-center text-secondary hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors duration-300 pointer-events-auto disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label="Previous"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <button
              onClick={scrollNext}
              disabled={!canScrollNext}
              className="absolute right-0 inset-y-0 my-auto translate-x-1/2 lg:-translate-y-10 z-10 w-12 h-12 rounded-full bg-card shadow-lg border border-border flex items-center justify-center text-secondary hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors duration-300 pointer-events-auto disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label="Next"
            >
              <ChevronRight className="w-6 h-6" />
            </button>

            {/* Carousel */}
            <div className="overflow-hidden mx-8" ref={emblaRef}>
              <div className="flex -ml-4">
                {teamMembers.map((member, index) => {
                  const fallbackColors = ["orange", "teal", "coral", "sky", "mint", "slate"] as const;
                  return (
                    <motion.div
                      key={member.id}
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      className="flex-[0_0_100%] sm:flex-[0_0_50%] lg:flex-[0_0_33.333%] min-w-0 pl-4"
                    >
                      <TeamMemberCard
                        name={member.name}
                        role={member.position}
                        image={member.image}
                        bio={member.bio}
                        bgColor={member.bgColor ?? fallbackColors[index % fallbackColors.length]}
                        socialLinks={member.socialLinks}
                      />
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Dots Indicator */}
          <div className="flex justify-center gap-2 mt-10">
            {scrollSnaps.map((_, index) => (
              <button
                key={index}
                onClick={() => emblaApi?.scrollTo(index)}
                className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${selectedIndex === index
                  ? "bg-accent w-8"
                  : "bg-border hover:bg-muted-foreground"
                  }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </motion.div>

      </div>
    </section >
  );
};

export default TeamSection;
