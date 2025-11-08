// Main dashboard hub with access to all four platforms
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Rocket, MessageCircle, Lightbulb, Star, Bell, Settings, LogOut, Clock, Zap, Sparkles } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function Dashboard() {
  const { user } = useAuth();

  const { data: stats, isLoading: statsLoading } = useQuery<{
    coursesEnrolled: number;
    certifications: number;
    posts: number;
    contributions: number;
  }>({
    queryKey: ["/api/user/stats"],
  });

  const { data: activity = [], isLoading: activityLoading } = useQuery<Array<{
    type: 'enrollment' | 'certification' | 'post' | 'question' | 'answer';
    title: string;
    timestamp: string;
    link?: string;
  }>>({
    queryKey: ["/api/user/activity"],
  });

  const platforms = [
    {
      id: "lxp",
      title: "LXP",
      subtitle: "Learning Experience Platform",
      description: "Explore courses, build AI-powered career roadmaps, and complete missions",
      icon: Rocket,
      color: "bg-chart-1/10 text-chart-1",
      link: "/lxp",
    },
    {
      id: "txp",
      title: "TXP",
      subtitle: "Tweet Exchange Platform",
      description: "Connect with peers, share insights, and join discussions",
      icon: MessageCircle,
      color: "bg-chart-2/10 text-chart-2",
      link: "/txp",
    },
    {
      id: "kxp",
      title: "KXP",
      subtitle: "Knowledge Exchange Platform",
      description: "Ask questions, share knowledge, and learn from the community",
      icon: Lightbulb,
      color: "bg-chart-3/10 text-chart-3",
      link: "/kxp",
    },
    {
      id: "exp",
      title: "EXP",
      subtitle: "Experiential Portfolio",
      description: "Showcase achievements, skills, and blockchain-verified certificates (NFTs)",
      icon: Star,
      color: "bg-chart-4/10 text-chart-4",
      link: "/exp",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">EXP Dashboard</h1>
            <p className="text-sm text-muted-foreground">
              Welcome back, {user?.firstName || user?.email}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" data-testid="button-notifications">
              <Bell className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon" data-testid="button-settings">
              <Settings className="w-5 h-5" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => window.location.href = "/api/logout"}
              data-testid="button-logout"
            >
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-6 text-center">
              {statsLoading ? (
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-1"></div>
              ) : (
                <div className="text-3xl font-bold text-primary mb-1" data-testid="stat-courses">
                  {stats?.coursesEnrolled || 0}
                </div>
              )}
              <div className="text-sm text-muted-foreground">Courses Enrolled</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              {statsLoading ? (
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-1"></div>
              ) : (
                <div className="text-3xl font-bold text-primary mb-1" data-testid="stat-certifications">
                  {stats?.certifications || 0}
                </div>
              )}
              <div className="text-sm text-muted-foreground">Certifications</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              {statsLoading ? (
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-1"></div>
              ) : (
                <div className="text-3xl font-bold text-primary mb-1" data-testid="stat-posts">
                  {stats?.posts || 0}
                </div>
              )}
              <div className="text-sm text-muted-foreground">Posts</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              {statsLoading ? (
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-1"></div>
              ) : (
                <div className="text-3xl font-bold text-primary mb-1" data-testid="stat-contributions">
                  {stats?.contributions || 0}
                </div>
              )}
              <div className="text-sm text-muted-foreground">Contributions</div>
            </CardContent>
          </Card>
        </div>

        {/* Platform Cards */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-6">Your Platforms</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {platforms.map((platform) => (
              <Link key={platform.id} href={platform.link} data-testid={`link-platform-${platform.id}`}>
                <Card className="hover-elevate active-elevate-2 cursor-pointer h-full" data-testid={`card-platform-${platform.id}`}>
                  <CardHeader>
                    <div className="flex items-start gap-4">
                      <div className={`w-16 h-16 rounded-lg ${platform.color} flex items-center justify-center flex-shrink-0 transition-all hover:scale-110`}>
                        <platform.icon className={`w-8 h-8 ${
                          platform.id === 'lxp' ? 'animate-pulse' :
                          platform.id === 'txp' ? 'animate-bounce' :
                          platform.id === 'kxp' ? 'animate-pulse' :
                          'animate-pulse'
                        }`} />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-xl mb-1">{platform.title}</CardTitle>
                        <CardDescription className="text-sm font-medium">{platform.subtitle}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{platform.description}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Your latest actions across all platforms</CardDescription>
          </CardHeader>
          <CardContent>
            {activityLoading ? (
              <div className="flex justify-center py-8">
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : activity.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No recent activity yet. Start exploring the platforms!
              </div>
            ) : (
              <div className="space-y-4">
                {activity.map((item, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 rounded-md hover-elevate">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Clock className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">{item.title}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatDistanceToNow(new Date(item.timestamp), { addSuffix: true })}
                      </p>
                    </div>
                    {item.link && (
                      <Link href={item.link}>
                        <Button variant="ghost" size="sm" data-testid={`button-activity-view-${index}`}>
                          View
                        </Button>
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
