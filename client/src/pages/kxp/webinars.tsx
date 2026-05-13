import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { KXPLayout } from "@/components/kxp-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Video, Search, Calendar, Clock, Users, Play, Bell, CheckCircle,
  Plus, Mic2, Globe, Lock, X, Send, Twitter,
} from "lucide-react";
import { ShareButton } from "@/components/kxp-share-dialog";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import type { KxpWebinar, User } from "@shared/schema";

interface WebinarWithHost extends KxpWebinar {
  host?: User;
  isRegistered?: boolean;
  isPaid?: boolean;
  price?: number;
}

const createWebinarSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().optional(),
  webinarType: z.enum(["group", "workshop", "lecture", "one_to_one"]),
  tags: z.string().optional(),
  scheduledAt: z.string().min(1, "Please pick a date and time"),
  durationMinutes: z.coerce.number().min(15).max(480),
  meetingLink: z.string().optional(),
  meetingProvider: z.enum(["zoom", "gmeet", "teams", "other"]),
  maxAttendees: z.coerce.number().min(1).optional().or(z.literal("")),
  visibility: z.enum(["public", "community", "private"]),
  price: z.coerce.number().min(0).optional(),
});

type CreateWebinarForm = z.infer<typeof createWebinarSchema>;

const PROVIDER_LABELS: Record<string, string> = {
  zoom: "Zoom",
  gmeet: "Google Meet",
  teams: "Microsoft Teams",
  other: "Other",
};

export default function KXPWebinars() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("upcoming");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isPaid, setIsPaid] = useState(false);
  const [createdWebinar, setCreatedWebinar] = useState<KxpWebinar | null>(null);
  const [txpPostContent, setTxpPostContent] = useState("");
  const [txpPanelOpen, setTxpPanelOpen] = useState(false);
  const [txpPosting, setTxpPosting] = useState(false);

  const canHost = user && ["educator", "industry_professional", "academic_institution", "exp_admin"].includes(user.role || "");

  const form = useForm<CreateWebinarForm>({
    resolver: zodResolver(createWebinarSchema),
    defaultValues: {
      title: "",
      description: "",
      webinarType: "group",
      tags: "",
      scheduledAt: "",
      durationMinutes: 60,
      meetingLink: "",
      meetingProvider: "zoom",
      maxAttendees: "" as any,
      visibility: "public",
      price: 0,
    },
  });

  const buildWebinarsUrl = () => {
    const params = new URLSearchParams();
    if (searchQuery) params.set("search", searchQuery);
    if (activeTab && activeTab !== "registered") params.set("status", activeTab);
    const qs = params.toString();
    return qs ? `/api/kxp/webinars?${qs}` : "/api/kxp/webinars";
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
      toast({ title: "Registered successfully" });
    },
    onError: () => {
      toast({ title: "Failed to register", variant: "destructive" });
    },
  });

  const createWebinarMutation = useMutation({
    mutationFn: async (data: CreateWebinarForm) => {
      const payload = {
        ...data,
        tags: data.tags ? data.tags.split(",").map((t) => t.trim()).filter(Boolean) : [],
        scheduledAt: new Date(data.scheduledAt).toISOString(),
        isPaid,
        price: isPaid ? (data.price || 0) : 0,
        maxAttendees: data.maxAttendees || null,
      };
      const res = await apiRequest("POST", "/api/kxp/webinars", payload);
      if (!res.ok) throw new Error("Failed to create webinar");
      return res.json();
    },
    onSuccess: (webinar) => {
      queryClient.invalidateQueries({ queryKey: ["/api/kxp/webinars"] });
      setCreatedWebinar(webinar);
      setDialogOpen(false);
      const tags = (form.getValues("tags") || "").split(",").map((t) => t.trim()).filter(Boolean);
      const hashTags = tags.map((t) => `#${t.replace(/\s+/g, "")}`).join(" ");
      const scheduledStr = new Date(form.getValues("scheduledAt")).toLocaleString("en-US", {
        weekday: "short", month: "short", day: "numeric",
        hour: "2-digit", minute: "2-digit",
      });
      setTxpPostContent(
        `I'm hosting a live webinar: "${webinar.title}" on ${scheduledStr}.\n\nJoin me for ${form.getValues("durationMinutes")} minutes of learning.\n\n${hashTags} #KXPWebinar #LiveLearning`.trim()
      );
      setTxpPanelOpen(true);
      form.reset();
      setIsPaid(false);
      toast({ title: "Webinar created!" });
    },
    onError: () => {
      toast({ title: "Failed to create webinar", variant: "destructive" });
    },
  });

  const postToTxp = async () => {
    if (!txpPostContent.trim()) return;
    setTxpPosting(true);
    try {
      const hashTags = (txpPostContent.match(/#\w+/g) || []).map((h) => h.slice(1));
      await apiRequest("POST", "/api/posts", {
        content: txpPostContent,
        hashtags: hashTags,
        visibility: "public",
        targetAudience: "everyone",
      });
      toast({ title: "Posted to TXP feed!" });
      setTxpPanelOpen(false);
      setCreatedWebinar(null);
    } catch {
      toast({ title: "Failed to post to TXP", variant: "destructive" });
    } finally {
      setTxpPosting(false);
    }
  };

  const getTags = (webinar: KxpWebinar): string[] => {
    if (!webinar.tags) return [];
    try { return JSON.parse(webinar.tags); } catch { return []; }
  };

  const formatDateTime = (date: Date | string | null) => {
    if (!date) return "TBD";
    return new Date(date).toLocaleDateString("en-US", {
      weekday: "short", month: "short", day: "numeric",
      hour: "2-digit", minute: "2-digit",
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
      case "live": return <Badge className="bg-red-500 text-white animate-pulse">Live Now</Badge>;
      case "completed": return <Badge variant="secondary">Completed</Badge>;
      case "cancelled": return <Badge variant="destructive">Cancelled</Badge>;
      default: return <Badge variant="outline">Upcoming</Badge>;
    }
  };

  return (
    <KXPLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Video className="w-6 h-6" />
              Webinars & Virtual Classes
            </h1>
            <p className="text-muted-foreground">Learn from experts through live sessions and workshops</p>
          </div>
          {canHost && (
            <Button data-testid="button-host-webinar" onClick={() => setDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Host a Webinar
            </Button>
          )}
        </div>

        {/* TXP Cross-post Panel */}
        {txpPanelOpen && createdWebinar && (
          <Card className="border-blue-500/40 bg-blue-500/5">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Send className="w-4 h-4 text-blue-500" />
                  Share this webinar on TXP?
                </CardTitle>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => { setTxpPanelOpen(false); setCreatedWebinar(null); }}
                  data-testid="button-dismiss-txp-panel"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
              <CardDescription>
                A post has been drafted from your webinar details. Edit it or post as-is.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Textarea
                value={txpPostContent}
                onChange={(e) => setTxpPostContent(e.target.value)}
                rows={5}
                className="resize-none"
                data-testid="textarea-txp-post"
              />
              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  onClick={() => { setTxpPanelOpen(false); setCreatedWebinar(null); }}
                  data-testid="button-txp-skip"
                >
                  Skip
                </Button>
                <Button
                  onClick={postToTxp}
                  disabled={txpPosting || !txpPostContent.trim()}
                  data-testid="button-txp-post"
                >
                  <Twitter className="w-4 h-4 mr-2" />
                  {txpPosting ? "Posting..." : "Post to TXP"}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Search */}
        <Card>
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search webinars by topic, host, or tag..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-webinar-search"
              />
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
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
                  <Card key={webinar.id} className="hover-elevate" data-testid={`card-webinar-${webinar.id}`}>
                    <CardHeader>
                      <div className="flex items-start gap-4 flex-wrap">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2 flex-wrap">
                            {getStatusBadge(webinar.status)}
                            <Badge variant="outline">{getWebinarTypeLabel(webinar.webinarType)}</Badge>
                            {webinar.isPaid ? (
                              <Badge variant="outline" className="text-amber-600 border-amber-500/40">
                                AED {webinar.price}
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="text-emerald-600 border-emerald-500/40">
                                Free
                              </Badge>
                            )}
                          </div>
                          <CardTitle className="line-clamp-2">{webinar.title}</CardTitle>
                        </div>
                      </div>
                      {webinar.description && (
                        <CardDescription className="line-clamp-2">{webinar.description}</CardDescription>
                      )}
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-10 h-10">
                          <AvatarImage src={webinar.host?.profileImageUrl || undefined} />
                          <AvatarFallback>{webinar.host?.firstName?.[0] || "H"}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-sm">{webinar.host?.firstName} {webinar.host?.lastName}</p>
                          <p className="text-xs text-muted-foreground">Host</p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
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
                        {webinar.meetingProvider && (
                          <div className="flex items-center gap-1">
                            <Mic2 className="w-4 h-4" />
                            <span>{PROVIDER_LABELS[webinar.meetingProvider] || webinar.meetingProvider}</span>
                          </div>
                        )}
                      </div>

                      {getTags(webinar).length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {getTags(webinar).slice(0, 4).map((tag) => (
                            <Badge key={tag} variant="secondary" className="text-xs">#{tag}</Badge>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-3 border-t flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                          {webinar.visibility === "public"
                            ? <Globe className="w-4 h-4 text-muted-foreground" />
                            : <Lock className="w-4 h-4 text-muted-foreground" />}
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
                            <Button asChild data-testid={`button-join-webinar-${webinar.id}`}>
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
                  {canHost && activeTab !== "live" && (
                    <Button onClick={() => setDialogOpen(true)}>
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

      {/* Create Webinar Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="dialog-create-webinar">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Video className="w-5 h-5" />
              Host a Webinar
            </DialogTitle>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit((d) => createWebinarMutation.mutate(d))} className="space-y-6">

              {/* Section 1 — Session Info */}
              <div className="space-y-4">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Session Details</p>

                <FormField control={form.control} name="title" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title *</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Introduction to Neural Networks" data-testid="input-webinar-title" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="description" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea placeholder="What will attendees learn?" rows={3} data-testid="textarea-webinar-description" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="webinarType" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Session Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-webinar-type">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="group">Group Session</SelectItem>
                          <SelectItem value="lecture">Lecture</SelectItem>
                          <SelectItem value="workshop">Workshop</SelectItem>
                          <SelectItem value="one_to_one">1:1 Session</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <FormField control={form.control} name="visibility" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Visibility</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-webinar-visibility">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="public">Public</SelectItem>
                          <SelectItem value="community">Community</SelectItem>
                          <SelectItem value="private">Private</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                <FormField control={form.control} name="tags" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tags (comma-separated)</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. AI, Machine Learning, Python" data-testid="input-webinar-tags" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              {/* Section 2 — Schedule */}
              <div className="space-y-4 border-t pt-4">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Schedule</p>

                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="scheduledAt" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date & Time *</FormLabel>
                      <FormControl>
                        <Input type="datetime-local" data-testid="input-webinar-date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <FormField control={form.control} name="durationMinutes" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Duration (minutes)</FormLabel>
                      <FormControl>
                        <Input type="number" min={15} max={480} data-testid="input-webinar-duration" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                <FormField control={form.control} name="maxAttendees" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Max Attendees (leave blank for unlimited)</FormLabel>
                    <FormControl>
                      <Input type="number" min={1} placeholder="e.g. 50" data-testid="input-webinar-max-attendees" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              {/* Section 3 — Meeting */}
              <div className="space-y-4 border-t pt-4">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Virtual Meeting</p>

                <FormField control={form.control} name="meetingProvider" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Platform</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-meeting-provider">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="zoom">Zoom</SelectItem>
                        <SelectItem value="gmeet">Google Meet</SelectItem>
                        <SelectItem value="teams">Microsoft Teams</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="meetingLink" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Meeting Link</FormLabel>
                    <FormControl>
                      <Input placeholder="https://zoom.us/j/..." data-testid="input-meeting-link" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              {/* Section 4 — Access & Pricing */}
              <div className="space-y-4 border-t pt-4">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Access & Pricing</p>

                <div className="flex items-center gap-3">
                  <Switch
                    id="isPaid"
                    checked={isPaid}
                    onCheckedChange={setIsPaid}
                    data-testid="switch-is-paid"
                  />
                  <Label htmlFor="isPaid" className="cursor-pointer">
                    {isPaid ? "Paid session" : "Free session — anyone can register"}
                  </Label>
                </div>

                {isPaid && (
                  <FormField control={form.control} name="price" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Price (AED)</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm select-none">AED</span>
                          <Input
                            type="number"
                            min={1}
                            className="pl-14"
                            placeholder="150"
                            data-testid="input-webinar-price"
                            {...field}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                )}
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={createWebinarMutation.isPending} data-testid="button-submit-webinar">
                  {createWebinarMutation.isPending ? "Creating..." : "Create Webinar"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </KXPLayout>
  );
}
