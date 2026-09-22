import { Link, useLocation } from 'react-router-dom';
import { Youtube, Facebook, Instagram, Linkedin } from 'lucide-react';
import { useSettings } from '@/hooks/useWebsiteData';
import { SITE_YOUTUBE_CHANNEL_URL } from '@/config/seo';
import logoImage from '@/assets/Logo Senbsen.png';

const Footer = () => {
  const location = useLocation();
  const { data: settings } = useSettings();
  const contactInfo = settings?.contactInfo ?? { phones: [], emails: [], address: '', workingHours: '', mapEmbedUrl: '' };
  const socialLinks = settings?.socialLinks ?? {
    youtube: SITE_YOUTUBE_CHANNEL_URL,
    facebook: '#',
    instagram: '#',
    x: '#',
    linkedin: '#',
  };
  const isHidden = location.pathname.startsWith('/bundle-package');

  // Don't render footer on promotional page
  if (isHidden) return null;
  const currentYear = new Date().getFullYear();

  const quickLinks = [
    { name: 'Home', path: '/' },
    { name: 'Products', path: '/products/' },
    // { name: 'Video', path: '/videos/' },
    { name: 'Contact Us', path: '/contact/' },
    { name: 'Blog', path: '/blog/' },
  ];

  const youtubeUrl =
    socialLinks.youtube?.trim() && socialLinks.youtube !== '#'
      ? socialLinks.youtube
      : SITE_YOUTUBE_CHANNEL_URL;

  const socialIcons = [
    { name: 'YouTube', icon: Youtube, url: youtubeUrl },
    { name: 'Facebook', icon: Facebook, url: socialLinks.facebook },
    { name: 'Instagram', icon: Instagram, url: socialLinks.instagram },
    { name: 'LinkedIn', icon: Linkedin, url: socialLinks.linkedin },
  ];

  return (
    <footer className="bg-footer-charcoal text-primary-foreground">
      <div className="container mx-auto px-4 py-6 md:py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand Section */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-25 h-25 rounded-lg flex items-center justify-center">
                <img
                  src={logoImage}
                  alt="Senbsen India Logo"
                  width={413}
                  height={66}
                  decoding="async"
                  className="w-full h-full object-contain rounded-md"
                />
              </div>
            </div>
            <p className="text-primary-foreground/70 text-sm leading-relaxed min-h-[4.5rem]">
              Your trusted partner for advanced woodworking machines. We help businesses produce furniture easily and efficiently with modern technology.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-display font-semibold text-lg mb-4">Quick Links</h3>
            <ul className="space-y-2">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.path}
                    className="text-primary-foreground/70 hover:text-accent transition-colors text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="font-display font-semibold text-lg mb-4">Contact Us</h3>
            <ul className="space-y-3 text-sm text-primary-foreground/70">
              <li>
                <span className="block text-primary-foreground font-medium mb-1">Phone</span>
                {contactInfo.phones.map((phone) => (
                  <a
                    key={phone}
                    href={`tel:${phone.replace(/\s/g, '')}`}
                    className="block hover:text-accent transition-colors"
                  >
                    {phone}
                  </a>
                ))}
              </li>
              <li>
                <span className="block text-primary-foreground font-medium mb-1">Email</span>
                {contactInfo.emails.map((email) => (
                  <a
                    key={email}
                    href={`mailto:${email}`}
                    className="block hover:text-accent transition-colors"
                  >
                    {email}
                  </a>
                ))}
              </li>
              <li>
                <span className="block text-primary-foreground font-medium mb-1">Address</span>
                <p>{contactInfo.address}</p>
              </li>
            </ul>
          </div>

          {/* Social Links */}
          <div>
            <h3 className="font-display font-semibold text-lg mb-4">Follow Us</h3>
            <div className="flex gap-3">
              {socialIcons.map((social) => (
                <a
                  key={social.name}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-lg bg-primary-foreground/10 hover:bg-accent hover:text-accent-foreground flex items-center justify-center transition-all"
                  aria-label={social.name}
                >
                  <social.icon className="w-5 h-5" />
                </a>
              ))}
            </div>
            {/* <div className="mt-6">
              <span className="block text-primary-foreground font-medium mb-1 text-sm">Working Hours</span>
              <p className="text-sm text-primary-foreground/70">{contactInfo.workingHours}</p>
            </div> */}
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-6 border-t border-primary-foreground/20 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-primary-foreground/60">
            © {currentYear} Senbsen India. All rights reserved.
          </p>
          {/* <div className="flex gap-6 text-sm text-primary-foreground/60">
            <Link to="/privacy" className="hover:text-accent transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-accent transition-colors">
              Terms of Service
            </Link>
          </div> */}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
