// Common layout for all TXP pages with unified navigation
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";
import { Home, Sparkles, TrendingUp, User, Bell, Settings } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import txpIcon from "@/assets/icons/txp.svg";

interface TXPLayoutProps {
  children: React.ReactNode;
}

export function TXPLayout({ children }: TXPLayoutProps) {
  const { user } = useAuth();
  const [location] = useLocation();

  const navItems = [
    { path: "/txp", label: "Dashboard", icon: Home },
    { path: "/txp/feed", label: "Feed", icon: Sparkles },
    { path: "/txp/trending", label: "Trending", icon: TrendingUp },
    { path: "/txp/profile", label: "My Profile", icon: User },
  ];

  const isActive = (path: string) => {
    if (path === "/txp") {
      return location === "/txp";
    }
    return location.startsWith(path);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <Link href="/dashboard">
                <Button variant="ghost" size="icon" data-testid="button-back-main-dashboard">
                  <Home className="w-5 h-5" />
                </Button>
              </Link>
              <div className="flex items-center gap-3">
                <img src={txpIcon} alt="TXP" className="w-8 h-8" />
                <div>
                  <h1 className="text-2xl font-bold">TXP - Tweet Exchange Platform</h1>
                  <p className="text-sm text-muted-foreground">
                    Academic microblogging for {user?.firstName || user?.email}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Button variant="ghost" size="icon" data-testid="button-notifications">
                <Bell className="w-5 h-5" />
              </Button>
              <Link href="/settings">
                <Button variant="ghost" size="icon" data-testid="button-settings">
                  <Settings className="w-5 h-5" />
                </Button>
              </Link>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex gap-2 flex-wrap">
            {navItems.map((item) => (
              <Link key={item.path} href={item.path}>
                <Button 
                  variant={isActive(item.path) ? "default" : "outline"}
                  data-testid={`button-nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <item.icon className="w-4 h-4 mr-2" />
                  {item.label}
                </Button>
              </Link>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
}
