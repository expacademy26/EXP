// Common layout for all LXP pages with unified navigation
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Link, useLocation } from "wouter";
import { Home, Rocket, GraduationCap, Trophy, UserRoundCheck, Plus, Bell, Settings, Building2, Zap, Menu } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { MobileBottomNav } from "@/components/mobile-bottom-nav";

interface LXPLayoutProps {
  children: React.ReactNode;
}

export function LXPLayout({ children }: LXPLayoutProps) {
  const { user } = useAuth();
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
        <div className="container mx-auto px-4 py-3 md:py-4">
          <div className="flex items-center justify-between md:mb-4 gap-2">
            <div className="flex items-center gap-2 md:gap-4 min-w-0">
              {/* Mobile: hamburger with the platform's secondary nav */}
              <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="md:hidden" data-testid="button-mobile-menu">
                    <Menu className="w-5 h-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-[280px]">
                  <SheetHeader>
                    <SheetTitle>LXP Navigation</SheetTitle>
                  </SheetHeader>
                  <nav className="mt-4 space-y-1">
                    {navItems.map((item) => (
                      <Link key={item.path} href={item.path}>
                        <Button
                          variant={isActive(item.path) ? "default" : "ghost"}
                          className="w-full justify-start"
                          onClick={() => setMobileMenuOpen(false)}
                          data-testid={`mobile-nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                        >
                          <item.icon className="w-4 h-4 mr-2" />
                          {item.label}
                        </Button>
                      </Link>
                    ))}
                  </nav>
                </SheetContent>
              </Sheet>

              <Link href="/dashboard" className="hidden md:block">
                <Button variant="ghost" size="icon" data-testid="button-back-main-dashboard">
                  <Home className="w-5 h-5" />
                </Button>
              </Link>
              <div className="min-w-0">
                <h1 className="text-lg md:text-2xl font-bold truncate">
                  <span className="md:hidden">LXP</span>
                  <span className="hidden md:inline">LXP - Learning Experience Platform</span>
                </h1>
                <p className="text-sm text-muted-foreground hidden md:block">
                  Mission-first learning for {user?.firstName || user?.email}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 md:gap-2 shrink-0">
              {canCreateCourse && (
                <Link href="/lxp/create-course">
                  <Button size="sm" className="md:h-9 md:px-4" data-testid="button-create-course">
                    <Plus className="w-4 h-4 md:mr-2" />
                    <span className="hidden md:inline">Create Course</span>
                  </Button>
                </Link>
              )}
              <ThemeToggle />
              <Button variant="ghost" size="icon" className="hidden sm:inline-flex" data-testid="button-notifications">
                <Bell className="w-5 h-5" />
              </Button>
              <Link href="/settings">
                <Button variant="ghost" size="icon" data-testid="button-settings">
                  <Settings className="w-5 h-5" />
                </Button>
              </Link>
            </div>
          </div>

          {/* Navigation Tabs - desktop only; mobile uses the hamburger sheet */}
          <div className="hidden md:flex gap-2 flex-wrap">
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

      {/* Main Content - bottom padding clears the mobile bottom nav */}
      <main className="container mx-auto px-4 py-6 md:py-8 pb-24 md:pb-8">
        {children}
      </main>

      <MobileBottomNav />
    </div>
  );
}
