import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { Link, useLocation } from "wouter";
import { 
  Home, 
  Compass, 
  TrendingUp, 
  Building2, 
  Users, 
  Bookmark,
  Bell,
  Plus,
  ArrowLeft
} from "lucide-react";
import { ThreadCard, ThreadComposer, type ThreadData } from "@/components/thread-card";
import { ThreadFilterSidebar, type ThreadFilters } from "@/components/thread-filter-sidebar";
import logoImage from "@assets/Render-01_1769020608557.png";

const mockThreads: ThreadData[] = [
  {
    id: "1",
    author: { id: "1", name: "Asha R.", role: "student", institution: "UAE University" },
    type: "question",
    content: "How do we map Kolb's cycle to real project sprints for cybersecurity interns?",
    tags: ["Internship", "Kolb", "Cybersecurity"],
    engagement: { student: true, educator: true, mentor: false, partner: false, institution: false },
    replyCount: 12,
    quoteCount: 3,
    repostCount: 5,
    bookmarkCount: 8,
    createdAt: new Date(),
  },
  {
    id: "2",
    author: { id: "2", name: "Dr. N. Iyer", role: "educator", institution: "Menlo University" },
    type: "research",
    content: "Research Note: Paper shortlist for decentralized credential verification (2026)",
    tags: ["Research Note", "Citations", "Web3"],
    engagement: { student: true, educator: true, mentor: true, partner: false, institution: true },
    replyCount: 24,
    quoteCount: 8,
    repostCount: 15,
    bookmarkCount: 42,
    createdAt: new Date(),
  },
  {
    id: "3",
    author: { id: "3", name: "Rahul S.", role: "mentor" },
    type: "announcement",
    content: "Mentor AMA this Friday: breaking into OT Security in UAE - bring your portfolio",
    tags: ["Mentor AMA", "Career", "OT Security"],
    status: "live",
    engagement: { student: true, educator: true, mentor: true, partner: true, institution: false },
    replyCount: 45,
    quoteCount: 12,
    repostCount: 28,
    bookmarkCount: 89,
    createdAt: new Date(),
  },
  {
    id: "4",
    author: { id: "4", name: "MoroHub Partner Desk", role: "partner" },
    type: "announcement",
    content: "Industry Partner Opportunity: 6-week Cloud Security mini-project with real deliverables",
    tags: ["Opportunity", "Cloud", "Internship"],
    status: "offer",
    engagement: { student: true, educator: false, mentor: true, partner: true, institution: false },
    replyCount: 67,
    quoteCount: 5,
    repostCount: 34,
    bookmarkCount: 156,
    createdAt: new Date(),
  },
  {
    id: "5",
    author: { id: "5", name: "UAE University", role: "institution" },
    type: "announcement",
    content: "Institution Notice: Verified webinar series - Research Methods for GenZ",
    tags: ["Announcement", "Webinar", "Verified"],
    status: "verified",
    engagement: { student: true, educator: true, mentor: false, partner: false, institution: true },
    replyCount: 23,
    quoteCount: 4,
    repostCount: 18,
    bookmarkCount: 67,
    createdAt: new Date(),
  },
];

type NavTab = "feed" | "explore" | "trending" | "my-university" | "communities" | "bookmarks";

export default function ThreadFeed() {
  const { user } = useAuth();
  const [location, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<NavTab>("feed");
  const [filters, setFilters] = useState<ThreadFilters>({
    search: "",
    roles: [],
    evidence: [],
    topics: [],
    institutions: [],
  });

  const navItems: { id: NavTab; label: string; icon: typeof Home }[] = [
    { id: "feed", label: "Feed", icon: Home },
    { id: "explore", label: "Explore", icon: Compass },
    { id: "trending", label: "Trending", icon: TrendingUp },
    { id: "my-university", label: "My University", icon: Building2 },
    { id: "communities", label: "Communities", icon: Users },
    { id: "bookmarks", label: "Bookmarks", icon: Bookmark },
  ];

  const filteredThreads = mockThreads.filter(thread => {
    if (filters.search && !thread.content.toLowerCase().includes(filters.search.toLowerCase())) {
      return false;
    }
    if (filters.roles.length > 0 && !filters.roles.includes(thread.author.role)) {
      return false;
    }
    if (filters.topics.length > 0 && !thread.tags.some(tag => 
      filters.topics.some(topic => tag.toLowerCase().includes(topic.toLowerCase()))
    )) {
      return false;
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-[#0a0a12] text-white">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-80 h-80 bg-red-500/15 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 w-72 h-72 bg-white/5 rounded-full blur-3xl" />
      </div>

      <nav className="sticky top-0 z-50 glass-dark border-b border-white/10">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon" className="text-white/70 hover:text-white">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <Link href="/txp">
              <div className="flex items-center gap-3 cursor-pointer" data-testid="txp-logo">
                <img src={logoImage} alt="TXP" className="w-8 h-8" />
                <span className="font-bold text-xl">TXP</span>
              </div>
            </Link>
          </div>

          <div className="hidden md:flex items-center gap-1">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  activeTab === item.id
                    ? "bg-white/10 text-white"
                    : "text-white/60 hover:text-white hover:bg-white/5"
                }`}
                data-testid={`nav-${item.id}`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" className="text-white/70 hover:text-white">
              <Bell className="w-5 h-5" />
            </Button>
            <ThemeToggle />
            <Button className="bg-blue-500 hover:bg-blue-600 text-white rounded-full gap-2" data-testid="button-new-thread">
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">New Thread</span>
            </Button>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8 relative z-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Feed</h1>
          <p className="text-white/60">Discover threads across roles with filters for topics, institutions, and evidence.</p>
        </div>

        <div className="grid lg:grid-cols-[280px_1fr] gap-8">
          <aside className="hidden lg:block">
            <ThreadFilterSidebar filters={filters} onFiltersChange={setFilters} />
          </aside>

          <div className="space-y-6">
            <ThreadComposer />

            <div className="space-y-4">
              {filteredThreads.map(thread => (
                <ThreadCard 
                  key={thread.id} 
                  thread={thread}
                  onReply={(id) => console.log("Reply to", id)}
                  onQuote={(id) => console.log("Quote", id)}
                  onRepost={(id) => console.log("Repost", id)}
                />
              ))}
            </div>

            {filteredThreads.length === 0 && (
              <div className="glass-card rounded-2xl p-12 text-center">
                <p className="text-white/60">No threads match your filters. Try adjusting your criteria.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
