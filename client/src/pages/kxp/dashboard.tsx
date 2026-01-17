import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { 
  FileText, Library, Bot, Users, Video, FolderKanban,
  BookOpen, TrendingUp, ArrowRight, Sparkles, Calendar
} from "lucide-react";
import { KXPLayout } from "@/components/kxp-layout";
import kxpIcon from "@/assets/icons/kxp.svg";
import type { KxpPaper, KxpWebinar, KxpMentorProfile } from "@shared/schema";

export default function KXPDashboard() {
  const { user } = useAuth();

  const { data: recentPapers } = useQuery<KxpPaper[]>({
    queryKey: ["/api/kxp/papers", { limit: 5 }],
  });

  const { data: upcomingWebinars } = useQuery<KxpWebinar[]>({
    queryKey: ["/api/kxp/webinars", { status: "upcoming", limit: 3 }],
  });

  const { data: featuredMentors } = useQuery<KxpMentorProfile[]>({
    queryKey: ["/api/kxp/mentors", { featured: true, limit: 4 }],
  });

  const quickActions = [
    { icon: FileText, label: "Explore Papers", path: "/kxp/explore", color: "text-blue-500" },
    { icon: Library, label: "My Library", path: "/kxp/library", color: "text-green-500" },
    { icon: Bot, label: "AI Copilot", path: "/kxp/copilot", color: "text-purple-500" },
    { icon: Users, label: "Find Mentors", path: "/kxp/mentors", color: "text-orange-500" },
    { icon: Video, label: "Webinars", path: "/kxp/webinars", color: "text-red-500" },
    { icon: FolderKanban, label: "Projects", path: "/kxp/projects", color: "text-cyan-500" },
  ];

  return (
    <KXPLayout>
      <div className="space-y-8">
        <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-background rounded-lg p-8 border">
          <div className="flex items-center gap-4 mb-2">
            <img src={kxpIcon} alt="KXP" className="w-12 h-12" />
            <h2 className="text-3xl font-bold">
              Welcome to Knowledge Exchange!
            </h2>
          </div>
          <p className="text-muted-foreground text-lg mb-6">
            Discover research, connect with mentors, and collaborate on projects
          </p>
          <div className="flex gap-3 flex-wrap">
            <Link href="/kxp/explore">
              <Button data-testid="button-explore-papers">
                <FileText className="w-4 h-4 mr-2" />
                Explore Papers
              </Button>
            </Link>
            <Link href="/kxp/copilot">
              <Button variant="outline" data-testid="button-open-copilot">
                <Bot className="w-4 h-4 mr-2" />
                Ask Research Copilot
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {quickActions.map((action) => (
            <Link key={action.path} href={action.path}>
              <Card className="hover-elevate cursor-pointer h-full">
                <CardContent className="p-4 flex flex-col items-center justify-center text-center min-h-[120px]">
                  <action.icon className={`w-8 h-8 mb-2 ${action.color}`} />
                  <span className="text-sm font-medium">{action.label}</span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Trending Research
                </CardTitle>
                <CardDescription>Popular papers in your domain</CardDescription>
              </div>
              <Link href="/kxp/explore">
                <Button variant="ghost" size="sm">
                  View All <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {recentPapers && recentPapers.length > 0 ? (
                <div className="space-y-4">
                  {recentPapers.slice(0, 4).map((paper) => (
                    <div key={paper.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 cursor-pointer">
                      <FileText className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium line-clamp-1">{paper.title}</h4>
                        <p className="text-sm text-muted-foreground line-clamp-1">
                          {paper.venue} {paper.year && `(${paper.year})`}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="secondary" className="text-xs">
                            {paper.citationCount || 0} citations
                          </Badge>
                          {paper.isOpenAccess && (
                            <Badge className="text-xs bg-green-600">Open Access</Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>Explore papers to see trends</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                AI Copilot
              </CardTitle>
              <CardDescription>Your research assistant</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-4">
                <Bot className="w-16 h-16 mx-auto text-primary mb-4" />
                <p className="text-sm text-muted-foreground mb-4">
                  Get AI-powered insights grounded in your research library
                </p>
                <Link href="/kxp/copilot">
                  <Button className="w-full" data-testid="button-start-copilot">
                    <Bot className="w-4 h-4 mr-2" />
                    Start Conversation
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Video className="w-5 h-5" />
                  Upcoming Webinars
                </CardTitle>
                <CardDescription>Live sessions and workshops</CardDescription>
              </div>
              <Link href="/kxp/webinars">
                <Button variant="ghost" size="sm">
                  View All <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {upcomingWebinars && upcomingWebinars.length > 0 ? (
                <div className="space-y-3">
                  {upcomingWebinars.map((webinar) => (
                    <div key={webinar.id} className="p-3 rounded-lg border hover-elevate cursor-pointer">
                      <h4 className="font-medium line-clamp-1">{webinar.title}</h4>
                      <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                        <Calendar className="w-4 h-4" />
                        <span>
                          {webinar.scheduledAt 
                            ? new Date(webinar.scheduledAt).toLocaleDateString()
                            : "TBD"}
                        </span>
                        <Badge variant="outline">{webinar.webinarType}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 text-muted-foreground">
                  <Video className="w-10 h-10 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No upcoming webinars</p>
                  <Link href="/kxp/webinars">
                    <Button variant="link" size="sm">Browse all sessions</Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Featured Mentors
                </CardTitle>
                <CardDescription>Connect with experts</CardDescription>
              </div>
              <Link href="/kxp/mentors">
                <Button variant="ghost" size="sm">
                  View All <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {featuredMentors && featuredMentors.length > 0 ? (
                <div className="grid grid-cols-2 gap-3">
                  {featuredMentors.map((mentor) => (
                    <div key={mentor.id} className="p-3 rounded-lg border hover-elevate cursor-pointer text-center">
                      <div className="w-12 h-12 rounded-full bg-primary/10 mx-auto mb-2 flex items-center justify-center">
                        <Users className="w-6 h-6 text-primary" />
                      </div>
                      <p className="font-medium text-sm line-clamp-1">
                        {mentor.headline || "Research Mentor"}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 text-muted-foreground">
                  <Users className="w-10 h-10 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">Discover mentors</p>
                  <Link href="/kxp/mentors">
                    <Button variant="link" size="sm">Find a mentor</Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </KXPLayout>
  );
}
