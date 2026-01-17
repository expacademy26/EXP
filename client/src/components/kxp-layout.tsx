// Common layout for all KXP pages with unified navigation
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";
import { Home, FileText, Library, Bot, Users, Video, FolderKanban, Bell, Settings } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import kxpIcon from "@/assets/icons/kxp.svg";

interface KXPLayoutProps {
  children: React.ReactNode;
}

export function KXPLayout({ children }: KXPLayoutProps) {
  const { user } = useAuth();
  const [location] = useLocation();

  const navItems = [
    { path: "/kxp", label: "Dashboard", icon: Home },
    { path: "/kxp/explore", label: "Explore Papers", icon: FileText },
    { path: "/kxp/library", label: "My Library", icon: Library },
    { path: "/kxp/copilot", label: "AI Copilot", icon: Bot },
    { path: "/kxp/mentors", label: "Mentors", icon: Users },
    { path: "/kxp/webinars", label: "Webinars", icon: Video },
    { path: "/kxp/projects", label: "Projects", icon: FolderKanban },
  ];

  const isActive = (path: string) => {
    if (path === "/kxp") {
      return location === "/kxp";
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
                <img src={kxpIcon} alt="KXP" className="w-8 h-8" />
                <div>
                  <h1 className="text-2xl font-bold">KXP - Knowledge Exchange Platform</h1>
                  <p className="text-sm text-muted-foreground">
                    Community Q&A for {user?.firstName || user?.email}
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
