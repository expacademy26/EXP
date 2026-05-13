// Common layout for all LXP pages with unified navigation
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";
import { Home, Rocket, GraduationCap, Trophy, UserRoundCheck, Plus, Bell, Settings, Building2, Zap } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

interface LXPLayoutProps {
  children: React.ReactNode;
}

export function LXPLayout({ children }: LXPLayoutProps) {
  const { user } = useAuth();
  const [location] = useLocation();
  
  const canCreateCourse = user?.role === "educator" || user?.role === "industry_professional" || user?.role === "exp_admin";

  const navItems = [
    { path: "/lxp", label: "Dashboard", icon: Home },
    { path: "/lxp/courses", label: "Course Catalog", icon: Rocket },
    { path: "/lxp/shorts", label: "Shorts", icon: Zap },
    { path: "/lxp/coe", label: "COE Hub", icon: Building2 },
    { path: "/lxp/my-courses", label: "My Courses", icon: GraduationCap },
    { path: "/lxp/roadmap", label: "Career Roadmap", icon: Trophy },
    { path: "/lxp/mentorship", label: "Mentorship", icon: UserRoundCheck },
  ];

  const isActive = (path: string) => {
    if (path === "/lxp") {
      return location === "/lxp";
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
              <div>
                <h1 className="text-2xl font-bold">LXP - Learning Experience Platform</h1>
                <p className="text-sm text-muted-foreground">
                  Mission-first learning for {user?.firstName || user?.email}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {canCreateCourse && (
                <Link href="/lxp/create-course">
                  <Button data-testid="button-create-course">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Course
                  </Button>
                </Link>
              )}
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
