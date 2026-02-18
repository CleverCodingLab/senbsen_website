import { useState } from "react";

interface TeamMemberCardProps {
  name: string;
  role: string;
  image: string;
  bio: string;
  bgColor: "orange" | "teal" | "coral" | "sky" | "mint" | "slate";
  socialLinks?: {
    linkedin?: string;
    twitter?: string;
  };
}

const bgColorClasses = {
  orange: "bg-team-orange",
  teal: "bg-team-teal",
  coral: "bg-team-coral",
  sky: "bg-team-sky",
  mint: "bg-team-mint",
  slate: "bg-team-slate",
};

const TeamMemberCard = ({
  name,
  role,
  image,
  bio,
  bgColor,
  socialLinks,
}: TeamMemberCardProps) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      className="group relative cursor-pointer pb-2"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Image Container */}
      <div className="relative overflow-hidden rounded-xl mb-4">
        {/* Member Image */}
        <div className="relative aspect-[4/5] overflow-hidden">
          <img
            src={image}
            alt={name}
            loading="eager"
            decoding="async"
            className={`w-full h-full object-cover object-top transition-all duration-500 ${isHovered ? "scale-105" : "scale-100"
              }`}
          />

          {/* Colored Background Overlay */}
          <div
            className={`absolute inset-0 ${bgColorClasses[bgColor]} transition-opacity duration-500 ${isHovered ? "opacity-20" : "opacity-40"
              }`}
          />

          {/* Dark Hover Overlay */}
          <div
            className={`absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/95 via-black/65 to-transparent flex flex-col justify-end p-6 transition-opacity duration-400 ${isHovered ? "opacity-100" : "opacity-0"
              }`}
          >
            <p className="text-white text-sm leading-relaxed mb-4 transform transition-transform duration-400 delay-75">
              {bio}
            </p>

            {/* Social Links */}
            {socialLinks && (
              <div className="flex gap-3 transform transition-transform duration-400 delay-100">
                {socialLinks.linkedin && (
                  <a
                    href={socialLinks.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-full bg-white/20 hover:bg-accent flex items-center justify-center transition-colors duration-300"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <svg className="w-4 h-4 text-white hover:text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                    </svg>
                  </a>
                )}
                {socialLinks.twitter && (
                  <a
                    href={socialLinks.twitter}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 rounded-full bg-white/20 hover:bg-accent flex items-center justify-center transition-colors duration-300"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <svg className="w-4 h-4 text-white hover:text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Name and Role */}
      <div className="space-y-1 pl-2">
        <h3 className="font-semibold text-lg text-secondary transition-colors duration-300 group-hover:text-primary">
          {name}
        </h3>
        <p className="text-muted-foreground text-sm uppercase tracking-wide">
          {role}
        </p>
      </div>

      {/* Decorative accent line */}
      <div
        className={`absolute bottom-0 left-2 h-0.5 bg-primary transition-all duration-400 ${isHovered ? "w-20" : "w-10 opacity-70"
          }`}
      />
    </div>
  );
};

export default TeamMemberCard;
