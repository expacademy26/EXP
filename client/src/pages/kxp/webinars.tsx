import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { KXPLayout } from "@/components/kxp-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Video, Search, Calendar, Clock, Users, Play, 
  ExternalLink, Bell, CheckCircle, Filter, Plus, Share2
} from "lucide-react";
import { ShareButton } from "@/components/kxp-share-dialog";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { KxpWebinar, User } from "@shared/schema";

interface WebinarWithHost extends KxpWebinar {
  host?: User;
  isRegistered?: boolean;
}

export default function KXPWebinars() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("upcoming");

  const buildWebinarsUrl = () => {
    const params = new URLSearchParams();
    if (searchQuery) params.set("search", searchQuery);
    if (activeTab) params.set("status", activeTab);
    const queryString = params.toString();
    return queryString ? `/api/kxp/webinars?${queryString}` : "/api/kxp/webinars";
  };

  const { data: webinars, isLoading } = useQuery<WebinarWithHost[]>({
    queryKey: ["/api/kxp/webinars", searchQuery, activeTab],
    queryFn: async () => {
      const res = await fetch(buildWebinarsUrl(), { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch webinars");
      return res.json();
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (webinarId: string) => {
      const res = await apiRequest("POST", `/api/kxp/webinars/${webinarId}/register`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/kxp/webinars"] });
      toast({ title: "Successfully registered for webinar" });
    },
    onError: () => {
      toast({ title: "Failed to register", variant: "destructive" });
    },
  });

  const getTags = (webinar: KxpWebinar): string[] => {
    if (!webinar.tags) return [];
    try {
      return JSON.parse(webinar.tags);
    } catch {
      return [];
    }
  };

  const formatDateTime = (date: Date | string | null) => {
    if (!date) return "TBD";
    const d = new Date(date);
    return d.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getWebinarTypeLabel = (type: string | null) => {
    switch (type) {
      case "one_to_one": return "1:1 Session";
      case "workshop": return "Workshop";
      case "lecture": return "Lecture";
      default: return "Group Session";
    }
  };

  const getStatusBadge = (status: string | null) => {
    switch (status) {
      case "live":
        return <Badge className="bg-red-500 animate-pulse">Live Now</Badge>;
      case "completed":
        return <Badge variant="secondary">Completed</Badge>;
      case "cancelled":
        return <Badge variant="destructive">Cancelled</Badge>;
      default:
        return <Badge variant="outline">Upcoming</Badge>;
    }
  };

  return (
    <KXPLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Video className="w-6 h-6" />
              Webinars & Virtual Classes
            </h1>
            <p className="text-muted-foreground">Learn from experts through live sessions and workshops</p>
          </div>
          <Button data-testid="button-host-webinar">
            <Plus className="w-4 h-4 mr-2" />
            Host a Webinar
          </Button>
        </div>

        <Card>
          <CardContent className="p-4">
            <div className="flex gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search webinars by topic, host, or tag..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-webinar-search"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="upcoming" data-testid="tab-upcoming">
              <Calendar className="w-4 h-4 mr-2" />
              Upcoming
            </TabsTrigger>
            <TabsTrigger value="live" data-testid="tab-live">
              <Play className="w-4 h-4 mr-2" />
              Live Now
            </TabsTrigger>
            <TabsTrigger value="past" data-testid="tab-past">
              <Video className="w-4 h-4 mr-2" />
              Recordings
            </TabsTrigger>
            <TabsTrigger value="registered" data-testid="tab-registered">
              <CheckCircle className="w-4 h-4 mr-2" />
              My Sessions
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-6">
            {isLoading ? (
              <div className="grid md:grid-cols-2 gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <Card key={i}>
                    <CardContent className="p-6">
                      <Skeleton className="h-6 w-3/4 mb-4" />
                      <Skeleton className="h-4 w-full mb-2" />
                      <Skeleton className="h-4 w-2/3 mb-4" />
                      <div className="flex gap-2">
                        <Skeleton className="h-8 w-24" />
                        <Skeleton className="h-8 w-20" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : webinars && webinars.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-6">
                {webinars.map((webinar) => (
                  <Card key={webinar.id} className="hover-elevate">
                    <CardHeader>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            {getStatusBadge(webinar.status)}
                            <Badge variant="outline">{getWebinarTypeLabel(webinar.webinarType)}</Badge>
                          </div>
                          <CardTitle className="line-clamp-2">{webinar.title}</CardTitle>
                        </div>
                      </div>
                      {webinar.description && (
                        <CardDescription className="line-clamp-2">
                          {webinar.description}
                        </CardDescription>
                      )}
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-10 h-10">
                          <AvatarImage src={webinar.host?.profileImageUrl || undefined} />
                          <AvatarFallback>
                            {webinar.host?.firstName?.[0] || "H"}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-sm">
                            {webinar.host?.firstName} {webinar.host?.lastName}
                          </p>
                          <p className="text-xs text-muted-foreground">Host</p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          <span>{formatDateTime(webinar.scheduledAt)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          <span>{webinar.durationMinutes || 60} min</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          <span>{webinar.attendeesCount || 0} registered</span>
                        </div>
                      </div>

                      {getTags(webinar).length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {getTags(webinar).slice(0, 4).map((tag) => (
                            <Badge key={tag} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-3 border-t">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{webinar.visibility}</Badge>
                          <ShareButton
                            type="webinar"
                            item={{
                              id: webinar.id,
                              title: webinar.title,
                              description: webinar.description || undefined,
                              sessionLink: webinar.meetingLink || undefined,
                            }}
                            variant="ghost"
                            size="icon"
                          />
                        </div>
                        <div className="flex gap-2">
                          {webinar.status === "live" && webinar.meetingLink ? (
                            <Button asChild>
                              <a href={webinar.meetingLink} target="_blank" rel="noopener noreferrer">
                                <Play className="w-4 h-4 mr-2" />
                                Join Now
                              </a>
                            </Button>
                          ) : webinar.status === "completed" && webinar.recordingUrl ? (
                            <Button variant="outline" asChild>
                              <a href={webinar.recordingUrl} target="_blank" rel="noopener noreferrer">
                                <Video className="w-4 h-4 mr-2" />
                                Watch Recording
                              </a>
                            </Button>
                          ) : webinar.isRegistered ? (
                            <Button variant="secondary" disabled>
                              <CheckCircle className="w-4 h-4 mr-2" />
                              Registered
                            </Button>
                          ) : (
                            <Button
                              onClick={() => registerMutation.mutate(webinar.id)}
                              disabled={registerMutation.isPending}
                              data-testid={`button-register-webinar-${webinar.id}`}
                            >
                              <Bell className="w-4 h-4 mr-2" />
                              Register
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <Video className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">
                    {activeTab === "registered" ? "No registered sessions" : "No webinars found"}
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    {activeTab === "upcoming"
                      ? "New webinars will appear here as they are scheduled"
                      : activeTab === "live"
                      ? "No live sessions at the moment"
                      : activeTab === "past"
                      ? "Recorded sessions will appear here"
                      : "Register for upcoming webinars to see them here"}
                  </p>
                  {activeTab !== "live" && (
                    <Button>
                      <Plus className="w-4 h-4 mr-2" />
                      Host Your Own Webinar
                    </Button>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </KXPLayout>
  );
}
