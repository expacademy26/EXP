// Common layout for all EXP pages with unified navigation
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";
import { Home, User, Award, Briefcase, Building2, TrendingUp, Users, Bell, Settings } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import expIcon from "@/assets/icons/exp.svg";

interface EXPLayoutProps {
  children: React.ReactNode;
}

export function EXPLayout({ children }: EXPLayoutProps) {
  const { user } = useAuth();
  const [location] = useLocation();
  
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
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <Link href="/dashboard">
                <Button variant="ghost" size="icon" data-testid="button-back-main-dashboard">
                  <Home className="w-5 h-5" />
                </Button>
              </Link>
              <div className="flex items-center gap-3">
                <img src={expIcon} alt="EXP" className="w-8 h-8" />
                <div>
                  <h1 className="text-2xl font-bold">EXP - Experiential Portfolio</h1>
                  <p className="text-sm text-muted-foreground">
                    Showcase achievements for {user?.firstName || user?.email}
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
