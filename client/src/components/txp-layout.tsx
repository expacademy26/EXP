// TXP 2.0 - Gen-Z Friendly Twitter-like Layout
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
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
  MessageSquare,
  Menu,
  X,
  GraduationCap,
  Sparkles,
  Globe,
  BookMarked,
  Handshake,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import txpIcon from "@/assets/icons/txp.svg";
import { useState } from "react";
import type { User as UserType, Community } from "@shared/schema";

interface TXPLayoutProps {
  children: React.ReactNode;
  hideRightSidebar?: boolean;
}

export function TXPLayout({ children, hideRightSidebar = false }: TXPLayoutProps) {
  const { user } = useAuth();
  const [location, setLocation] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch trending hashtags
  const { data: trendingHashtags = [] } = useQuery<string[]>({
    queryKey: ['/api/txp/trending-hashtags'],
  });

  // Fetch peer suggestions (study partners)
  const { data: peerSuggestions = [] } = useQuery<Array<{
    id: string;
    firstName?: string | null;
    lastName?: string | null;
    profileImageUrl?: string | null;
    role?: string | null;
    sharedTopicCount: number;
  }>>({
    queryKey: ['/api/txp/peer-suggestions'],
    enabled: !!user,
  });

  // Fetch user's communities
  const { data: myCommunities = [] } = useQuery<Community[]>({
    queryKey: ['/api/communities/my'],
  });

  // Fetch unread notifications count
  const { data: notificationsData } = useQuery<{ count: number }>({
    queryKey: ['/api/notifications/unread-count'],
    enabled: !!user,
  });

  const unreadCount = notificationsData?.count || 0;

  const navItems = [
    { path: "/txp/feed", label: "Home", icon: Home },
    { path: "/txp/explore", label: "Explore", icon: Hash },
    { path: "/txp/notifications", label: "Notifications", icon: Bell, badge: unreadCount },
    { path: "/txp/communities", label: "Communities", icon: Users },
    { path: "/txp/circles", label: "Circles", icon: Handshake },
    { path: "/txp/threads", label: "Threads", icon: MessageSquare },
    { path: "/txp/bookmarks", label: "Bookmarks", icon: Bookmark },
    { path: "/txp/profile", label: "Profile", icon: User },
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

  // Left Sidebar Navigation
  const LeftSidebar = () => (
    <div className="flex flex-col h-full py-4 px-3">
      {/* Logo */}
      <Link href="/txp/feed">
        <div className="flex items-center gap-3 px-3 py-2 mb-4 hover-elevate rounded-full cursor-pointer" data-testid="link-txp-home">
          <img src={txpIcon} alt="TXP" className="w-8 h-8" />
          <span className="font-bold text-xl hidden xl:block">TXP</span>
        </div>
      </Link>

      {/* Navigation Items */}
      <nav className="flex-1 space-y-1">
        {navItems.map((item) => (
          <Link key={item.path} href={item.path}>
            <div
              className={`flex items-center gap-4 px-4 py-3 rounded-full transition-colors hover-elevate cursor-pointer ${
                isActive(item.path) 
                  ? "font-bold" 
                  : "font-normal"
              }`}
              data-testid={`nav-${item.label.toLowerCase()}`}
            >
              <div className="relative">
                <item.icon className={`w-6 h-6 ${isActive(item.path) ? "stroke-[2.5]" : ""}`} />
                {item.badge && item.badge > 0 && (
                  <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {item.badge > 99 ? "99+" : item.badge}
                  </span>
                )}
              </div>
              <span className="text-lg hidden xl:block">{item.label}</span>
            </div>
          </Link>
        ))}

        {/* Settings */}
        <Link href="/settings">
          <div className="flex items-center gap-4 px-4 py-3 rounded-full transition-colors hover-elevate cursor-pointer" data-testid="nav-settings">
            <Settings className="w-6 h-6" />
            <span className="text-lg hidden xl:block">Settings</span>
          </div>
        </Link>
      </nav>

      {/* Post Button */}
      <Button 
        className="mt-4 rounded-full h-12 text-lg font-bold"
        onClick={() => setLocation("/txp/feed?compose=true")}
        data-testid="button-compose-post"
      >
        <PenSquare className="w-5 h-5 xl:mr-2" />
        <span className="hidden xl:block">Post</span>
      </Button>

      {/* User Profile Card */}
      <div className="mt-4 p-3 rounded-full hover-elevate cursor-pointer" data-testid="user-profile-menu">
        <div className="flex items-center gap-3">
          <Avatar className="w-10 h-10">
            <AvatarImage src={user?.profileImageUrl || undefined} />
            <AvatarFallback className="bg-primary/10 text-primary font-semibold">
              {getUserInitials()}
            </AvatarFallback>
          </Avatar>
          <div className="hidden xl:block flex-1 min-w-0">
            <p className="font-semibold text-sm truncate">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-sm text-muted-foreground truncate">
              @{user?.email?.split('@')[0] || 'user'}
            </p>
          </div>
        </div>
      </div>

      {/* Back to Main Dashboard */}
      <Link href="/dashboard">
        <div className="flex items-center gap-4 px-4 py-3 mt-2 rounded-full text-muted-foreground hover-elevate cursor-pointer" data-testid="link-main-dashboard">
          <Home className="w-5 h-5" />
          <span className="text-sm hidden xl:block">Back to EXP</span>
        </div>
      </Link>
    </div>
  );

  // Right Sidebar - Discovery Panel
  const RightSidebar = () => (
    <div className="py-4 px-4 space-y-4">
      {/* Search Bar */}
      <form onSubmit={handleSearch} className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search TXP"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 rounded-full bg-muted border-0 h-11"
          data-testid="input-search-txp"
        />
      </form>

      {/* Trending Hashtags */}
      <div className="bg-card rounded-2xl p-4">
        <h3 className="font-bold text-lg mb-4">Trending in Education</h3>
        <div className="space-y-3">
          {trendingHashtags.length > 0 ? (
            trendingHashtags.slice(0, 5).map((hashtag, index) => (
              <Link key={hashtag} href={`/txp/search?q=%23${hashtag}`}>
                <div className="hover-elevate rounded-lg p-2 -mx-2 cursor-pointer" data-testid={`trending-hashtag-${index}`}>
                  <p className="text-xs text-muted-foreground">Trending in Academia</p>
                  <p className="font-semibold">#{hashtag}</p>
                  <p className="text-xs text-muted-foreground">1.2K posts</p>
                </div>
              </Link>
            ))
          ) : (
            <>
              <div className="hover-elevate rounded-lg p-2 -mx-2 cursor-pointer">
                <p className="text-xs text-muted-foreground">Trending in Academia</p>
                <p className="font-semibold">#ExamTips</p>
                <p className="text-xs text-muted-foreground">2.5K posts</p>
              </div>
              <div className="hover-elevate rounded-lg p-2 -mx-2 cursor-pointer">
                <p className="text-xs text-muted-foreground">Education</p>
                <p className="font-semibold">#ResearchPaper</p>
                <p className="text-xs text-muted-foreground">1.8K posts</p>
              </div>
              <div className="hover-elevate rounded-lg p-2 -mx-2 cursor-pointer">
                <p className="text-xs text-muted-foreground">Technology</p>
                <p className="font-semibold">#AIinEducation</p>
                <p className="text-xs text-muted-foreground">956 posts</p>
              </div>
              <div className="hover-elevate rounded-lg p-2 -mx-2 cursor-pointer">
                <p className="text-xs text-muted-foreground">Career</p>
                <p className="font-semibold">#Internship2025</p>
                <p className="text-xs text-muted-foreground">734 posts</p>
              </div>
            </>
          )}
        </div>
        <Link href="/txp/explore">
          <p className="text-primary text-sm mt-3 hover:underline cursor-pointer" data-testid="link-show-more-trends">Show more</p>
        </Link>
      </div>

      {/* Study Partners (Peer Discovery) */}
      <div className="bg-card rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-1">
          <h3 className="font-bold text-lg">Study Partners</h3>
        </div>
        <p className="text-xs text-muted-foreground mb-4">People learning similar topics to you</p>
        <div className="space-y-4">
          {peerSuggestions.length > 0 ? (
            peerSuggestions.slice(0, 4).map((peer) => {
              const roleLabelMap: Record<string, { label: string; color: string }> = {
                learner: { label: "Student", color: "text-blue-500" },
                educator: { label: "Educator", color: "text-purple-500" },
                industry_professional: { label: "Mentor", color: "text-green-500" },
                industry_partner: { label: "Partner", color: "text-orange-500" },
                academic_institution: { label: "Institution", color: "text-teal-500" },
              };
              const roleInfo = peer.role ? roleLabelMap[peer.role] : null;
              const name = `${peer.firstName || ""} ${peer.lastName || ""}`.trim() || "Unknown";

              return (
                <div key={peer.id} className="flex items-center justify-between gap-2" data-testid={`peer-suggestion-${peer.id}`}>
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar className="w-9 h-9 shrink-0">
                      <AvatarImage src={peer.profileImageUrl || undefined} />
                      <AvatarFallback className="bg-primary/10 text-primary text-sm">
                        {name[0] || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate">{name}</p>
                      {roleInfo && (
                        <p className={`text-xs font-medium ${roleInfo.color}`}>{roleInfo.label}</p>
                      )}
                      {peer.sharedTopicCount > 0 && (
                        <p className="text-xs text-muted-foreground">{peer.sharedTopicCount} shared topics</p>
                      )}
                    </div>
                  </div>
                  <Button size="sm" className="rounded-full shrink-0" variant="outline" data-testid={`button-follow-peer-${peer.id}`}>
                    Follow
                  </Button>
                </div>
              );
            })
          ) : (
            <div className="text-center py-4">
              <GraduationCap className="w-8 h-8 mx-auto text-muted-foreground mb-2 opacity-50" />
              <p className="text-sm text-muted-foreground">Post and engage on threads to find study partners with shared interests.</p>
            </div>
          )}
        </div>
        {peerSuggestions.length > 0 && (
          <Link href="/txp/explore">
            <p className="text-primary text-sm mt-3 hover:underline cursor-pointer" data-testid="link-show-more-peers">Show more</p>
          </Link>
        )}
      </div>

      {/* My Communities */}
      <div className="bg-card rounded-2xl p-4">
        <h3 className="font-bold text-lg mb-4">Your Communities</h3>
        <div className="space-y-3">
          {myCommunities.length > 0 ? (
            myCommunities.slice(0, 3).map((community) => (
              <Link key={community.id} href={`/txp/communities/${community.slug}`}>
                <div className="flex items-center gap-3 hover-elevate rounded-lg p-2 -mx-2 cursor-pointer">
                  <Avatar className="w-8 h-8 rounded-lg">
                    <AvatarImage src={community.avatarUrl || undefined} />
                    <AvatarFallback className="bg-primary/10 text-primary rounded-lg text-xs">
                      {community.name[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm truncate">{community.name}</p>
                    <p className="text-xs text-muted-foreground">{community.membersCount} members</p>
                  </div>
                </div>
              </Link>
            ))
          ) : (
            <div className="text-center py-4">
              <Users className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">No communities yet</p>
              <Link href="/txp/communities">
                <Button variant="ghost" size="sm" className="mt-1 text-primary" data-testid="link-find-communities">
                  Find communities
                </Button>
              </Link>
            </div>
          )}
        </div>
        {myCommunities.length > 0 && (
          <Link href="/txp/communities">
            <p className="text-primary text-sm mt-3 hover:underline cursor-pointer">Show more</p>
          </Link>
        )}
      </div>

      {/* Footer Links */}
      <div className="text-xs text-muted-foreground px-4 space-x-2">
        <span>Terms of Service</span>
        <span>·</span>
        <span>Privacy Policy</span>
        <span>·</span>
        <span>© 2025 EXP</span>
      </div>
    </div>
  );

  // Mobile Bottom Navigation
  const MobileBottomNav = () => (
    <div className="fixed bottom-0 left-0 right-0 bg-background border-t z-50 lg:hidden">
      <div className="flex items-center justify-around py-2">
        {navItems.slice(0, 5).map((item) => (
          <Link key={item.path} href={item.path}>
            <div
              className={`p-3 rounded-full ${isActive(item.path) ? "bg-primary/10" : ""}`}
              data-testid={`mobile-nav-${item.label.toLowerCase()}`}
            >
              <div className="relative">
                <item.icon className={`w-6 h-6 ${isActive(item.path) ? "text-primary stroke-[2.5]" : ""}`} />
                {item.badge && item.badge > 0 && (
                  <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs rounded-full w-4 h-4 flex items-center justify-center text-[10px]">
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

  // Mobile Header
  const MobileHeader = () => (
    <div className="fixed top-0 left-0 right-0 bg-background/95 backdrop-blur border-b z-50 lg:hidden">
      <div className="flex items-center justify-between px-4 py-3">
        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" data-testid="button-mobile-menu">
              <Menu className="w-6 h-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[280px] p-0">
            <LeftSidebar />
          </SheetContent>
        </Sheet>

        <Link href="/txp/feed">
          <img src={txpIcon} alt="TXP" className="w-8 h-8" />
        </Link>

        <div className="flex items-center gap-1">
          <ThemeToggle />
          <Avatar className="w-8 h-8">
            <AvatarImage src={user?.profileImageUrl || undefined} />
            <AvatarFallback className="bg-primary/10 text-primary text-sm">
              {getUserInitials()}
            </AvatarFallback>
          </Avatar>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile Header */}
      <MobileHeader />

      {/* Desktop Layout */}
      <div className="max-w-[1400px] mx-auto flex">
        {/* Left Sidebar - Desktop */}
        <aside className="hidden lg:flex w-[88px] xl:w-[275px] h-screen sticky top-0 border-r shrink-0">
          <LeftSidebar />
        </aside>

        {/* Main Content */}
        <main className={`flex-1 min-w-0 border-r lg:pt-0 pt-14 pb-16 lg:pb-0 ${hideRightSidebar ? '' : 'lg:max-w-[600px] xl:max-w-[600px]'}`}>
          {children}
        </main>

        {/* Right Sidebar - Desktop */}
        {!hideRightSidebar && (
          <aside className="hidden xl:block w-[350px] h-screen sticky top-0 shrink-0">
            <ScrollArea className="h-full">
              <RightSidebar />
            </ScrollArea>
          </aside>
        )}
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav />
    </div>
  );
}
