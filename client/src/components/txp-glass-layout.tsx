// TXP 3.0 - Thread Exchange Platform with Glassmorphism Design
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Link, useLocation } from "wouter";
import { 
  Home, 
  Search, 
  Bell, 
  Users, 
  User, 
  Settings, 
  PenSquare,
  Hash,
  TrendingUp,
  Bookmark,
  Menu,
  GraduationCap,
  Building2,
  X,
  ChevronDown
} from "lucide-react";
import txpIcon from "@/assets/icons/txp.svg";
import logoImage from "@assets/Render-01_1769020608557.png";
import { useState } from "react";
import type { User as UserType, Community } from "@shared/schema";

interface TXPGlassLayoutProps {
  children: React.ReactNode;
  showFilters?: boolean;
}

// Role colors for SEMPI
export const ROLE_COLORS = {
  student: { bg: "bg-green-500", text: "text-green-400", label: "Student" },
  educator: { bg: "bg-blue-500", text: "text-blue-400", label: "Educator" },
  mentor: { bg: "bg-purple-500", text: "text-purple-400", label: "Mentor" },
  partner: { bg: "bg-red-500", text: "text-red-400", label: "Partner" },
  institution: { bg: "bg-amber-500", text: "text-amber-400", label: "Institution" },
};

// Thread type colors
export const THREAD_TYPE_COLORS = {
  question: { bg: "bg-blue-500", text: "text-blue-400", label: "Question" },
  insight: { bg: "bg-green-500", text: "text-green-400", label: "Insight" },
  research_note: { bg: "bg-purple-500", text: "text-purple-400", label: "Research Note" },
  project_update: { bg: "bg-amber-500", text: "text-amber-400", label: "Project Update" },
  announcement: { bg: "bg-red-500", text: "text-red-400", label: "Announcement" },
};

// Status badge colors
export const STATUS_COLORS = {
  live: { bg: "bg-red-500", text: "text-white", label: "LIVE" },
  verified: { bg: "bg-green-500", text: "text-white", label: "VERIFIED" },
  offer: { bg: "bg-amber-500", text: "text-white", label: "OFFER" },
};

// Filter state type
interface FilterState {
  roles: string[];
  evidence: string[];
  topics: string[];
  institutions: string[];
}

export function TXPGlassLayout({ children, showFilters = false }: TXPGlassLayoutProps) {
  const { user } = useAuth();
  const [location, setLocation] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<FilterState>({
    roles: [],
    evidence: [],
    topics: [],
    institutions: [],
  });

  // Fetch trending hashtags
  const { data: trendingHashtags = [] } = useQuery<string[]>({
    queryKey: ['/api/txp/trending-hashtags'],
  });

  // Fetch unread notifications count
  const { data: notificationsData } = useQuery<{ count: number }>({
    queryKey: ['/api/notifications/unread-count'],
    enabled: !!user,
  });

  const unreadCount = notificationsData?.count || 0;

  const navItems = [
    { path: "/txp/feed", label: "Feed", icon: Home },
    { path: "/txp/explore", label: "Explore", icon: Hash },
    { path: "/txp/trending", label: "Trending", icon: TrendingUp },
    { path: "/txp/my-university", label: "My University", icon: Building2 },
    { path: "/txp/communities", label: "Communities", icon: Users },
    { path: "/txp/notifications", label: "Notifications", icon: Bell, badge: unreadCount },
    { path: "/txp/bookmarks", label: "Bookmarks", icon: Bookmark },
  ];

  const isActive = (path: string) => {
    if (path === "/txp/feed" && (location === "/txp" || location === "/txp/feed")) {
      return true;
    }
    return location.startsWith(path);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/txp/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const getUserInitials = () => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    return user?.email?.[0]?.toUpperCase() || "U";
  };

  const getUserRole = () => {
    if (!user?.role) return "student";
    if (user.role === "learner") return "student";
    if (user.role === "educator") return "educator";
    if (user.role === "industry_professional") return "mentor";
    if (user.role === "industry_partner") return "partner";
    if (user.role === "academic_institution") return "institution";
    return "student";
  };

  const toggleFilter = (category: keyof FilterState, value: string) => {
    setFilters(prev => ({
      ...prev,
      [category]: prev[category].includes(value)
        ? prev[category].filter(v => v !== value)
        : [...prev[category], value]
    }));
  };

  // Left Sidebar - Filters
  const FilterSidebar = () => (
    <div className="glass-card rounded-2xl p-4 space-y-6">
      <div>
        <h3 className="font-bold text-white mb-2">Filters</h3>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/50" />
          <Input
            placeholder="Search threads..."
            className="pl-9 bg-white/5 border-white/10 text-white placeholder:text-white/40 rounded-lg"
            data-testid="input-filter-search"
          />
        </div>
      </div>

      <div>
        <h4 className="font-semibold text-white/80 mb-3">Role</h4>
        <div className="space-y-2">
          {["Student", "Educator", "Mentor", "Partner", "Institution"].map(role => (
            <label key={role} className="flex items-center gap-2 cursor-pointer text-white/70 hover:text-white">
              <Checkbox 
                checked={filters.roles.includes(role.toLowerCase())}
                onCheckedChange={() => toggleFilter("roles", role.toLowerCase())}
                className="border-white/30 data-[state=checked]:bg-blue-500"
              />
              <span className="text-sm">{role}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <h4 className="font-semibold text-white/80 mb-3">Evidence</h4>
        <div className="space-y-2">
          {["With References", "With Recordings"].map(evidence => (
            <label key={evidence} className="flex items-center gap-2 cursor-pointer text-white/70 hover:text-white">
              <Checkbox 
                checked={filters.evidence.includes(evidence.toLowerCase().replace(" ", "_"))}
                onCheckedChange={() => toggleFilter("evidence", evidence.toLowerCase().replace(" ", "_"))}
                className="border-white/30 data-[state=checked]:bg-blue-500"
              />
              <span className="text-sm">{evidence}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <h4 className="font-semibold text-white/80 mb-3">Topic</h4>
        <div className="space-y-2">
          {["Cybersecurity", "Cloud", "Research", "Internships", "AI/ML", "Career"].map(topic => (
            <label key={topic} className="flex items-center gap-2 cursor-pointer text-white/70 hover:text-white">
              <Checkbox 
                checked={filters.topics.includes(topic.toLowerCase())}
                onCheckedChange={() => toggleFilter("topics", topic.toLowerCase())}
                className="border-white/30 data-[state=checked]:bg-blue-500"
              />
              <span className="text-sm">{topic}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <h4 className="font-semibold text-white/80 mb-3">Institution</h4>
        <div className="space-y-2">
          {["UAE University", "Menlo Univ", "Global"].map(inst => (
            <label key={inst} className="flex items-center gap-2 cursor-pointer text-white/70 hover:text-white">
              <Checkbox 
                checked={filters.institutions.includes(inst.toLowerCase().replace(" ", "_"))}
                onCheckedChange={() => toggleFilter("institutions", inst.toLowerCase().replace(" ", "_"))}
                className="border-white/30 data-[state=checked]:bg-blue-500"
              />
              <span className="text-sm">{inst}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  // Navigation Bar
  const NavBar = () => (
    <nav className="glass-dark sticky top-0 z-50 border-b border-white/10">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <Link href="/txp/feed">
              <div className="flex items-center gap-2 cursor-pointer" data-testid="link-txp-logo">
                <img src={logoImage} alt="TXP" className="w-8 h-8" />
                <span className="font-bold text-xl text-white">TXP</span>
              </div>
            </Link>

            <div className="hidden lg:flex items-center gap-1">
              {navItems.slice(0, 5).map(item => (
                <Link key={item.path} href={item.path}>
                  <button
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive(item.path)
                        ? "bg-white/10 text-white"
                        : "text-white/60 hover:text-white hover:bg-white/5"
                    }`}
                    data-testid={`nav-${item.label.toLowerCase().replace(" ", "-")}`}
                  >
                    {item.label}
                  </button>
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2">
              <Link href="/txp/notifications">
                <Button variant="ghost" size="icon" className="relative" data-testid="button-notifications">
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </Button>
              </Link>
              <Link href="/txp/bookmarks">
                <Button variant="ghost" size="icon" data-testid="button-bookmarks">
                  <Bookmark className="w-5 h-5" />
                </Button>
              </Link>
            </div>

            <Button 
              onClick={() => setLocation("/txp/feed?compose=true")}
              data-testid="button-new-thread"
            >
              New Thread
            </Button>

            <div className="flex items-center gap-2">
              <Avatar className="w-9 h-9 border-2 border-white/20">
                <AvatarImage src={user?.profileImageUrl || undefined} />
                <AvatarFallback className={`${ROLE_COLORS[getUserRole() as keyof typeof ROLE_COLORS]?.bg || 'bg-blue-500'} text-white text-sm`}>
                  {getUserInitials()}
                </AvatarFallback>
              </Avatar>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );

  // Mobile Bottom Navigation
  const MobileBottomNav = () => (
    <div className="fixed bottom-0 left-0 right-0 glass-dark border-t border-white/10 z-50 lg:hidden">
      <div className="flex items-center justify-around py-2">
        {navItems.slice(0, 5).map((item) => (
          <Link key={item.path} href={item.path}>
            <div
              className={`p-3 rounded-full ${isActive(item.path) ? "bg-blue-500/20" : ""}`}
              data-testid={`mobile-nav-${item.label.toLowerCase().replace(" ", "-")}`}
            >
              <div className="relative">
                <item.icon className={`w-6 h-6 ${isActive(item.path) ? "text-blue-400" : "text-white/60"}`} />
                {item.badge && item.badge > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center text-[10px]">
                    {item.badge > 9 ? "9+" : item.badge}
                  </span>
                )}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0a0a12] text-white">
      {/* Animated background orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-20 left-10 w-96 h-96 rounded-full bg-blue-500/10 blur-3xl animate-float" />
        <div className="absolute bottom-20 right-10 w-80 h-80 rounded-full bg-red-500/10 blur-3xl animate-float" style={{ animationDelay: "2s" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-white/5 blur-3xl" />
      </div>

      {/* Navigation */}
      <NavBar />

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6 relative z-10">
        <div className="flex gap-6">
          {/* Left Sidebar - Filters (only on feed) */}
          {showFilters && (
            <aside className="hidden lg:block w-64 shrink-0">
              <div className="sticky top-24">
                <FilterSidebar />
              </div>
            </aside>
          )}

          {/* Main Content */}
          <main className="flex-1 min-w-0">
            {children}
          </main>

          {/* Right Sidebar - Trending */}
          <aside className="hidden xl:block w-80 shrink-0">
            <div className="sticky top-24 space-y-4">
              {/* Search */}
              <form onSubmit={handleSearch} className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/50" />
                <Input
                  placeholder="Search threads..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-white/40 rounded-full h-11"
                  data-testid="input-search-threads"
                />
              </form>

              {/* Trending */}
              <div className="glass-card rounded-2xl p-4">
                <h3 className="font-bold text-white mb-4">Trending in Education</h3>
                <div className="space-y-3">
                  {["#Cybersecurity", "#Research2025", "#AIinEducation", "#InternshipTips"].map((tag, i) => (
                    <Link key={tag} href={`/txp/search?q=${encodeURIComponent(tag)}`}>
                      <div className="hover:bg-white/5 rounded-lg p-2 -mx-2 cursor-pointer transition-colors" data-testid={`trending-${i}`}>
                        <p className="text-xs text-white/50">Trending</p>
                        <p className="font-semibold text-white">{tag}</p>
                        <p className="text-xs text-white/50">1.2K threads</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Back to EXP */}
              <Link href="/dashboard">
                <div className="glass-card rounded-2xl p-4 hover:bg-white/10 transition-colors cursor-pointer">
                  <div className="flex items-center gap-3">
                    <img src={logoImage} alt="EXP" className="w-8 h-8" />
                    <div>
                      <p className="font-semibold text-white">Back to EXP</p>
                      <p className="text-xs text-white/50">Return to main dashboard</p>
                    </div>
                  </div>
                </div>
              </Link>
            </div>
          </aside>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav />
    </div>
  );
}
