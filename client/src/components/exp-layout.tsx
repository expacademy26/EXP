// Common layout for all EXP pages with unified navigation
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Link, useLocation } from "wouter";
import { Home, User, Award, Briefcase, Building2, TrendingUp, Users, Bell, Settings, Menu } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { MobileBottomNav } from "@/components/mobile-bottom-nav";
import expIcon from "@/assets/icons/exp.svg";

interface EXPLayoutProps {
  children: React.ReactNode;
}

export function EXPLayout({ children }: EXPLayoutProps) {
  const { user } = useAuth();
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isEmployer = user?.role === "industry_professional" || user?.role === "industry_partner" || user?.role === "exp_admin";
  const isAcademic = user?.role === "academic_institution";

  const navItems = [
    { path: "/exp", label: "Dashboard", icon: Home },
    { path: "/exp/portfolio", label: "Portfolio", icon: User },
    { path: "/exp/jobs", label: "Jobs", icon: Briefcase },
    { path: "/exp/certificates", label: "Certificates", icon: Award },
    { path: "/exp/trends", label: "Trends", icon: TrendingUp },
    ...(isEmployer ? [
      { path: "/exp/employer", label: "Employer Hub", icon: Building2 },
      { path: "/exp/employer/talent", label: "Talent Discovery", icon: Users },
    ] : []),
    ...(isAcademic ? [{ path: "/exp/academic", label: "Academic Portal", icon: Building2 }] : []),
  ];

  const isActive = (path: string) => {
    if (path === "/exp") {
      return location === "/exp";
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
                    <SheetTitle>EXP Navigation</SheetTitle>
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
              <div className="flex items-center gap-2 md:gap-3 min-w-0">
                <img src={expIcon} alt="EXP" className="w-7 h-7 md:w-8 md:h-8 shrink-0" />
                <div className="min-w-0">
                  <h1 className="text-lg md:text-2xl font-bold truncate">
                    <span className="md:hidden">EXP</span>
                    <span className="hidden md:inline">EXP - Experiential Portfolio</span>
                  </h1>
                  <p className="text-sm text-muted-foreground hidden md:block">
                    Showcase achievements for {user?.firstName || user?.email}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1 md:gap-2 shrink-0">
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
