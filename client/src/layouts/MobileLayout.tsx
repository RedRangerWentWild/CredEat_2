import { Link, useLocation } from "wouter";
import { Home, ShoppingCart, User, Clock } from "lucide-react";

interface MobileLayoutProps {
  children: React.ReactNode;
  showNav?: boolean;
}

export default function MobileLayout({ children, showNav = true }: MobileLayoutProps) {
  const [location] = useLocation();

  const navItems = [
    { icon: Home, label: "Home", href: "/mobile/home" },
    { icon: Clock, label: "Orders", href: "/mobile/orders" },
    { icon: ShoppingCart, label: "Cart", href: "/mobile/cart" },
    { icon: User, label: "Profile", href: "/mobile/profile" },
  ];

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center">
      <div className="mobile-container w-full bg-background relative flex flex-col h-[100dvh]">
        {/* Status Bar Mockup (Optional, adds realism) */}
        <div className="h-1 w-full bg-primary/20" />

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto scrollbar-hide pb-20">
          {children}
        </main>

        {/* Bottom Navigation */}
        {showNav && (
          <nav className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 h-16 px-6 flex items-center justify-between z-50">
            {navItems.map((item) => {
              const isActive = location === item.href;
              return (
                <Link key={item.href} href={item.href}>
                  <div className="flex flex-col items-center gap-1 cursor-pointer w-12">
                    <item.icon 
                      className={`w-6 h-6 transition-colors ${isActive ? 'text-primary fill-primary/20' : 'text-gray-400'}`} 
                      strokeWidth={isActive ? 2.5 : 2}
                    />
                    <span className={`text-[10px] font-medium ${isActive ? 'text-primary' : 'text-gray-400'}`}>
                      {item.label}
                    </span>
                  </div>
                </Link>
              );
            })}
          </nav>
        )}
      </div>
    </div>
  );
}
