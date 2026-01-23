import React from 'react';
import Logo from "@/assets/Logo Senbsen.png";
import { Instagram, Facebook, Twitter } from 'lucide-react';

const PromotionalFooter: React.FC = () => {
  return (
    <footer className="bg-dark-brown pt-32 pb-8">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center gap-8">
          {/* Left - Logo & Text */}
          <div className="text-center md:text-left">
            <img
              src={Logo}
              alt="Senbsen India Logo"
              className="h-10 w-auto mb-4 mx-auto md:mx-0"
            />
            <p className="text-white/60 text-sm max-w-xs">
              Senbsen has served more than 5000 clients from over 50 countries.
              We truly believe reputation and credibility are earned from quality
              machines and professional services.
            </p>
          </div>

          {/* Right - Links & Social */}
          <div className="text-center md:text-right">
            <div className="flex items-center gap-4 justify-center md:justify-end mb-4">
              <span className="text-white/60 text-sm">T&C apply.</span>
              <span className="text-white/60 text-sm">© 2026 Senbsen Machinery</span>
            </div>
            <div className="flex items-center gap-4 justify-center md:justify-end">
              <span className="text-white/60 text-sm">Connect With Us:</span>
              <div className="flex gap-3">
                <a
                  href="https://www.instagram.com/senbsenindia/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:scale-110 transition-all duration-300"
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 94, 31, 1)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '';
                  }}
                >
                  <Instagram className="w-4 h-4 text-white" />
                </a>
                <a
                  href="https://www.instagram.com/senbsenindia/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:scale-110 transition-all duration-300"
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 94, 31, 1)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '';
                  }}
                >
                  <Facebook className="w-4 h-4 text-white" />
                </a>
                {/* <a
                  href="https://www.facebook.com/p/Senbsen-India-61570309486659/"
                  className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:scale-110 transition-all duration-300"
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 94, 31, 1)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '';
                  }}
                >
                  <Twitter className="w-4 h-4 text-white" />
                </a> */}
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default PromotionalFooter;
