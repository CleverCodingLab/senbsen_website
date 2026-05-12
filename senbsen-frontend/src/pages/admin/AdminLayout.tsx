import { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  FileText,
  MessageSquare,
  Package,
  Home,
  Image,
  FolderTree,
  HelpCircle,
  LogOut,
  Menu,
  X,
  Settings
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Seo } from '@/components/seo/Seo';
import { seoAdminLayout } from '@/config/pageSeo';

interface AdminLayoutProps {
  children: ReactNode;
}

const navItems = [
  { path: '/admin', icon: LayoutDashboard, label: 'Dashboard', exact: true },
  { path: '/admin/leads', icon: Users, label: 'Leads' },
  { path: '/admin/quotes', icon: FileText, label: 'Quote Requests' },
  { path: '/admin/contacts', icon: MessageSquare, label: 'Contact Enquiries' },
  { path: '/admin/products', icon: Package, label: 'Products' },
  { path: '/admin/blog-posts', icon: FileText, label: 'Blog Posts' },
  { path: '/admin/home-products', icon: Home, label: 'Home Products' },
  { path: '/admin/hero-slides', icon: Image, label: 'Hero Slides' },
  { path: '/admin/team', icon: Users, label: 'Team Members' },
  { path: '/admin/categories', icon: FolderTree, label: 'Categories' },
  { path: '/admin/faqs', icon: HelpCircle, label: 'FAQs' },
  { path: '/admin/settings', icon: Settings, label: 'Settings' },
];

export default function AdminLayout({ children }: AdminLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut, user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate('/admin/login');
  };

  const isActive = (path: string, exact?: boolean) => {
    if (exact) return location.pathname === path;
    return location.pathname.startsWith(path);
  };

  return (
    <div className="h-screen bg-muted/20">
      <Seo {...seoAdminLayout(location.pathname)} />
      {/* Mobile header */}
      <div className="lg:hidden sticky top-0 z-50 bg-background border-b px-4 py-3 flex items-center justify-between">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </Button>
        <span className="font-semibold">Admin Panel</span>
        <div className="w-10" />
      </div>

      <div className="flex h-[calc(100vh-57px)] lg:h-screen">
        {/* Sidebar */}
        <aside className={cn(
          "fixed left-0 top-14 bottom-0 z-40 w-56 bg-background border-r transform transition-transform duration-200 lg:translate-x-0 lg:static lg:top-0 lg:h-screen",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}>
          <div className="flex flex-col h-full">
            {/* Logo */}
            <div className="flex-shrink-0 p-6 border-b hidden lg:block">
              <Link to="/admin" className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <span className="text-primary-foreground font-bold">A</span>
                </div>
                <span className="font-semibold text-lg">Admin Panel</span>
              </Link>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-2 lg:p-3 space-y-[clamp(2px,0.45vh,4px)] min-h-0">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    "flex items-center gap-[clamp(7px,1.05vh,10px)] px-[clamp(9px,1.3vh,13px)] py-[clamp(6.5px,1.2vh,10.5px)] rounded-lg transition-colors text-[clamp(14px,1.85vh,16px)] leading-tight",
                    isActive(item.path, item.exact)
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <item.icon className="w-[clamp(16px,2.2vh,18px)] h-[clamp(16px,2.2vh,18px)] flex-shrink-0" />
                  <span className="font-medium truncate">{item.label}</span>
                </Link>
              ))}
            </nav>

            {/* User section - always visible at bottom */}
            <div className="flex-shrink-0 p-[clamp(8px,1.4vh,16px)] border-t">
              <div className="text-[clamp(13px,1.75vh,15px)] text-muted-foreground mb-2 truncate">
                {user?.email}
              </div>
              <Button
                variant="outline"
                className="w-full justify-start h-[clamp(36px,4.9vh,44px)] text-[clamp(13px,1.7vh,15px)] hover:bg-muted hover:text-foreground"
                onClick={handleSignOut}
              >
                <LogOut className="w-[clamp(15px,2vh,17px)] h-[clamp(15px,2vh,17px)] mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </aside>

        {/* Mobile overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-30 bg-black/50 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main content */}
        <main className="flex-1 p-4 lg:p-8 overflow-y-auto h-screen">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
