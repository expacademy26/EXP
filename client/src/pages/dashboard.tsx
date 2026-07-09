// Main dashboard hub with access to all four platforms
import { useAuth } from "@/hooks/useAuth";
import { authClient } from "@/lib/auth-client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Bell, Settings, LogOut, Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { PLATFORMS } from "@/constants/platforms";
import { ThemeToggle } from "@/components/theme-toggle";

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
            <ThemeToggle />
            <Button variant="ghost" size="icon" data-testid="button-notifications">
              <Bell className="w-5 h-5" />
            </Button>
            <Link href="/settings">
              <Button variant="ghost" size="icon" data-testid="button-settings">
                <Settings className="w-5 h-5" />
              </Button>
            </Link>
            <Button 
              variant="ghost" 
              size="icon"
              onClick={async () => {
                await authClient.signOut();
                window.location.href = "/";
              }}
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
            {PLATFORMS.map((platform) => (
              <Link key={platform.id} href={platform.link} data-testid={`link-platform-${platform.id}`}>
                <Card className="hover-elevate active-elevate-2 cursor-pointer h-full border-2 overflow-hidden" data-testid={`card-platform-${platform.id}`}>
                  <div className={`h-2 ${platform.bgColor}`}></div>
                  <CardHeader>
                    <div className="flex items-start gap-4">
                      <div className={`w-20 h-20 rounded-xl ${platform.bgColor} flex items-center justify-center flex-shrink-0 shadow-lg`}>
                        <img src={platform.iconPath} alt={`${platform.title} icon`} className="w-12 h-12" />
                      </div>
                      <div className="flex-1">
                        <CardTitle className={`text-2xl mb-1 font-bold ${platform.textColor}`}>{platform.title}</CardTitle>
                        <CardDescription className="text-sm font-semibold">{platform.subtitle}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground leading-relaxed">{platform.description}</p>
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
