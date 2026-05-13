import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { LXPLayout } from "@/components/lxp-layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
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
  Play, Plus, Search, Eye, Clock, Tag, Zap, Users, Calendar,
  Mic2, Lock, Globe, Video, ChevronRight, X,
} from "lucide-react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import type { LxpShort, User, KxpWebinar } from "@shared/schema";

interface ShortWithCreator extends LxpShort {
  creator?: User;
  practicalWebinar?: KxpWebinar;
}

const uploadShortSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().optional(),
  videoUrl: z.string().url("Please enter a valid video URL"),
  thumbnailUrl: z.string().url("Please enter a valid thumbnail URL").optional().or(z.literal("")),
  durationSeconds: z.coerce.number().min(30).max(3600),
  skill: z.string().min(1, "Please enter a skill or topic"),
  tags: z.string().optional(),
  accessType: z.enum(["free", "paid"]),
  price: z.coerce.number().min(0).optional(),
  practicalsEnabled: z.boolean().default(false),
  // Live Practical fields (only when practicalsEnabled)
  practicalTitle: z.string().optional(),
  practicalDescription: z.string().optional(),
  practicalScheduledAt: z.string().optional(),
  practicalDurationMinutes: z.coerce.number().min(15).optional(),
  practicalMeetingLink: z.string().optional(),
  practicalMeetingProvider: z.enum(["zoom", "gmeet", "teams", "other"]).optional(),
  practicalMaxAttendees: z.coerce.number().min(1).optional().or(z.literal("")),
  practicalIsPaid: z.boolean().default(false),
  practicalPrice: z.coerce.number().min(0).optional(),
});

type UploadShortForm = z.infer<typeof uploadShortSchema>;

function formatDuration(seconds: number | null): string {
  if (!seconds) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function formatViews(count: number | null): string {
  if (!count) return "0";
  if (count >= 1000) return `${(count / 1000).toFixed(1)}k`;
  return String(count);
}

function getTags(short: LxpShort): string[] {
  if (!short.tags) return [];
  try { return JSON.parse(short.tags); } catch { return []; }
}

function formatDateTime(date: Date | string | null): string {
  if (!date) return "TBD";
  return new Date(date).toLocaleDateString("en-US", {
    weekday: "short", month: "short", day: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

const SKILLS = [
  "All Skills", "AI & ML", "Cybersecurity", "Electronics", "Robotics",
  "Networking", "Web Dev", "IoT", "Drone Tech", "Raspberry Pi",
  "3D Printing", "Soldering", "Cloud Computing", "Data Science",
];

export default function LXPShorts() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSkill, setSelectedSkill] = useState("All Skills");
  const [accessFilter, setAccessFilter] = useState<"all" | "free" | "paid">("all");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [detailShort, setDetailShort] = useState<ShortWithCreator | null>(null);
  const [practicalsEnabled, setPracticalsEnabled] = useState(false);
  const [practicalIsPaid, setPracticalIsPaid] = useState(false);

  const canUpload = user && ["educator", "industry_professional", "academic_institution", "exp_admin"].includes(user.role || "");

  const form = useForm<UploadShortForm>({
    resolver: zodResolver(uploadShortSchema),
    defaultValues: {
      title: "",
      description: "",
      videoUrl: "",
      thumbnailUrl: "",
      durationSeconds: 300,
      skill: "",
      tags: "",
      accessType: "free",
      price: 0,
      practicalsEnabled: false,
      practicalTitle: "",
      practicalDescription: "",
      practicalScheduledAt: "",
      practicalDurationMinutes: 90,
      practicalMeetingLink: "",
      practicalMeetingProvider: "zoom",
      practicalMaxAttendees: "" as any,
      practicalIsPaid: false,
      practicalPrice: 0,
    },
  });

  const accessType = form.watch("accessType");

  const buildUrl = () => {
    const params = new URLSearchParams();
    if (searchQuery) params.set("search", searchQuery);
    if (selectedSkill !== "All Skills") params.set("skill", selectedSkill);
    if (accessFilter !== "all") params.set("accessType", accessFilter);
    const qs = params.toString();
    return qs ? `/api/lxp/shorts?${qs}` : "/api/lxp/shorts";
  };

  const { data: shorts, isLoading } = useQuery<ShortWithCreator[]>({
    queryKey: ["/api/lxp/shorts", searchQuery, selectedSkill, accessFilter],
    queryFn: async () => {
      const res = await fetch(buildUrl(), { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch shorts");
      return res.json();
    },
  });

  const uploadMutation = useMutation({
    mutationFn: async (data: UploadShortForm) => {
      const payload: any = {
        title: data.title,
        description: data.description,
        videoUrl: data.videoUrl,
        thumbnailUrl: data.thumbnailUrl || null,
        durationSeconds: data.durationSeconds,
        skill: data.skill,
        tags: data.tags ? data.tags.split(",").map((t) => t.trim()).filter(Boolean) : [],
        accessType: data.accessType,
        price: data.accessType === "paid" ? (data.price || 0) : 0,
        practicalsEnabled,
      };

      if (practicalsEnabled && data.practicalTitle && data.practicalScheduledAt) {
        payload.practicalData = {
          title: data.practicalTitle,
          description: data.practicalDescription,
          scheduledAt: new Date(data.practicalScheduledAt).toISOString(),
          durationMinutes: data.practicalDurationMinutes || 90,
          meetingLink: data.practicalMeetingLink,
          meetingProvider: data.practicalMeetingProvider || "zoom",
          maxAttendees: data.practicalMaxAttendees || null,
          webinarType: "workshop",
          isPaid: practicalIsPaid,
          price: practicalIsPaid ? (data.practicalPrice || 0) : 0,
        };
      }

      const res = await apiRequest("POST", "/api/lxp/shorts", payload);
      if (!res.ok) throw new Error("Failed to upload short");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/lxp/shorts"] });
      setUploadOpen(false);
      form.reset();
      setPracticalsEnabled(false);
      setPracticalIsPaid(false);
      toast({ title: "Short published!" });
    },
    onError: () => {
      toast({ title: "Failed to publish short", variant: "destructive" });
    },
  });

  const registerPracticalMutation = useMutation({
    mutationFn: async (shortId: string) => {
      const res = await apiRequest("POST", `/api/lxp/shorts/${shortId}/register-practical`);
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Registered for live practical!" });
    },
    onError: () => {
      toast({ title: "Failed to register", variant: "destructive" });
    },
  });

  return (
    <LXPLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Zap className="w-6 h-6 text-amber-500" />
              LXP Shorts
            </h1>
            <p className="text-muted-foreground">
              Skill-based short videos by industry mentors and partners
            </p>
          </div>
          {canUpload && (
            <Button onClick={() => setUploadOpen(true)} data-testid="button-upload-short">
              <Plus className="w-4 h-4 mr-2" />
              Upload a Short
            </Button>
          )}
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="p-4 space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search shorts by title or skill..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-shorts-search"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              <Button
                size="sm"
                variant={accessFilter === "all" ? "default" : "outline"}
                onClick={() => setAccessFilter("all")}
                data-testid="filter-all"
              >
                All
              </Button>
              <Button
                size="sm"
                variant={accessFilter === "free" ? "default" : "outline"}
                onClick={() => setAccessFilter("free")}
                data-testid="filter-free"
              >
                Free
              </Button>
              <Button
                size="sm"
                variant={accessFilter === "paid" ? "default" : "outline"}
                onClick={() => setAccessFilter("paid")}
                data-testid="filter-paid"
              >
                Paid
              </Button>
              <div className="w-px bg-border mx-1 self-stretch" />
              {SKILLS.map((skill) => (
                <Button
                  key={skill}
                  size="sm"
                  variant={selectedSkill === skill ? "default" : "outline"}
                  onClick={() => setSelectedSkill(skill)}
                  data-testid={`filter-skill-${skill.toLowerCase().replace(/\s+/g, "-")}`}
                >
                  {skill}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Grid */}
        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i}>
                <Skeleton className="h-40 rounded-t-md" />
                <CardContent className="p-3 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : shorts && shorts.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {shorts.map((short) => (
              <Card
                key={short.id}
                className="hover-elevate cursor-pointer overflow-hidden"
                onClick={() => setDetailShort(short)}
                data-testid={`card-short-${short.id}`}
              >
                {/* Thumbnail */}
                <div className="relative aspect-video bg-muted flex items-center justify-center">
                  {short.thumbnailUrl ? (
                    <img
                      src={short.thumbnailUrl}
                      alt={short.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Video className="w-10 h-10 text-muted-foreground/40" />
                  )}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-black/30">
                    <div className="bg-white/90 rounded-full p-2">
                      <Play className="w-6 h-6 text-foreground fill-current" />
                    </div>
                  </div>
                  <div className="absolute bottom-2 right-2">
                    <Badge className="text-xs bg-black/70 text-white border-0">
                      {formatDuration(short.durationSeconds)}
                    </Badge>
                  </div>
                  <div className="absolute top-2 left-2">
                    {short.accessType === "free" ? (
                      <Badge variant="outline" className="text-xs bg-emerald-500/90 text-white border-0">
                        Free
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-xs bg-amber-500/90 text-white border-0">
                        AED {short.price}
                      </Badge>
                    )}
                  </div>
                </div>

                <CardContent className="p-3 space-y-2">
                  <p className="font-medium text-sm line-clamp-2 leading-snug">{short.title}</p>
                  <div className="flex items-center gap-2">
                    <Avatar className="w-5 h-5">
                      <AvatarImage src={short.creator?.profileImageUrl || undefined} />
                      <AvatarFallback className="text-xs">{short.creator?.firstName?.[0] || "?"}</AvatarFallback>
                    </Avatar>
                    <span className="text-xs text-muted-foreground truncate">
                      {short.creator?.firstName} {short.creator?.lastName}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    {short.skill && (
                      <span className="flex items-center gap-1">
                        <Tag className="w-3 h-3" />
                        {short.skill}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Eye className="w-3 h-3" />
                      {formatViews(short.viewCount)}
                    </span>
                  </div>
                  {short.practicalsEnabled && (
                    <Badge variant="outline" className="text-xs gap-1">
                      <Mic2 className="w-3 h-3" />
                      Live Practical Available
                    </Badge>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-12 text-center">
              <Zap className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Shorts yet</h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery || selectedSkill !== "All Skills"
                  ? "No shorts match your filters. Try a different skill or search."
                  : "Industry mentors and partners will publish skill shorts here."}
              </p>
              {canUpload && (
                <Button onClick={() => setUploadOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Upload the First Short
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Short Detail Dialog */}
      {detailShort && (
        <Dialog open={!!detailShort} onOpenChange={() => setDetailShort(null)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="dialog-short-detail">
            <DialogHeader>
              <div className="flex items-start justify-between gap-4">
                <DialogTitle className="line-clamp-2 pr-4">{detailShort.title}</DialogTitle>
              </div>
            </DialogHeader>

            {/* Video embed */}
            <div className="aspect-video bg-muted rounded-md flex items-center justify-center relative overflow-hidden">
              {detailShort.videoUrl ? (
                <iframe
                  src={detailShort.videoUrl}
                  className="w-full h-full"
                  allowFullScreen
                  title={detailShort.title}
                />
              ) : (
                <div className="text-center text-muted-foreground">
                  <Video className="w-12 h-12 mx-auto mb-2" />
                  <p className="text-sm">Video not available</p>
                </div>
              )}
            </div>

            <div className="space-y-4">
              {/* Meta */}
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-3">
                  <Avatar className="w-10 h-10">
                    <AvatarImage src={detailShort.creator?.profileImageUrl || undefined} />
                    <AvatarFallback>{detailShort.creator?.firstName?.[0] || "?"}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-sm">{detailShort.creator?.firstName} {detailShort.creator?.lastName}</p>
                    <p className="text-xs text-muted-foreground">Instructor</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  <span>{formatDuration(detailShort.durationSeconds)}</span>
                  <Eye className="w-4 h-4 ml-2" />
                  <span>{formatViews(detailShort.viewCount)} views</span>
                </div>
              </div>

              {/* Badges */}
              <div className="flex flex-wrap gap-2">
                {detailShort.skill && (
                  <Badge variant="secondary">
                    <Tag className="w-3 h-3 mr-1" />
                    {detailShort.skill}
                  </Badge>
                )}
                {getTags(detailShort).map((tag) => (
                  <Badge key={tag} variant="outline" className="text-xs">#{tag}</Badge>
                ))}
                {detailShort.accessType === "free" ? (
                  <Badge variant="outline" className="text-emerald-600 border-emerald-500/40">Free</Badge>
                ) : (
                  <Badge variant="outline" className="text-amber-600 border-amber-500/40">
                    AED {detailShort.price}
                  </Badge>
                )}
              </div>

              {/* Description */}
              {detailShort.description && (
                <p className="text-sm text-muted-foreground">{detailShort.description}</p>
              )}

              {/* Go Deeper — Live Practical */}
              {detailShort.practicalsEnabled && (
                <div className="border rounded-md p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <Mic2 className="w-4 h-4 text-blue-500" />
                    <p className="font-semibold text-sm">Go Deeper — Live Practical</p>
                  </div>
                  {detailShort.practicalWebinar ? (
                    <div className="space-y-3">
                      <p className="text-sm text-muted-foreground">{detailShort.practicalWebinar.description || "Book a live instructor-led session to practise this skill hands-on."}</p>
                      <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          <span>{formatDateTime(detailShort.practicalWebinar.scheduledAt)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          <span>{detailShort.practicalWebinar.durationMinutes} min</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          <span>{detailShort.practicalWebinar.attendeesCount || 0} registered</span>
                        </div>
                        {detailShort.practicalWebinar.maxAttendees && (
                          <span className="text-muted-foreground">
                            / {detailShort.practicalWebinar.maxAttendees} max
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        {(detailShort.practicalWebinar as any).isPaid ? (
                          <Badge variant="outline" className="text-amber-600 border-amber-500/40">
                            AED {(detailShort.practicalWebinar as any).price} — Live Session
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-emerald-600 border-emerald-500/40">
                            Free Live Session
                          </Badge>
                        )}
                        <Button
                          onClick={() => registerPracticalMutation.mutate(detailShort.id)}
                          disabled={registerPracticalMutation.isPending}
                          data-testid={`button-register-practical-${detailShort.id}`}
                        >
                          <Users className="w-4 h-4 mr-2" />
                          {registerPracticalMutation.isPending ? "Registering..." : "Book Practical"}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-sm text-muted-foreground space-y-2">
                      <p>A live instructor-led session is being scheduled. Join the waitlist to be notified.</p>
                      <Button
                        variant="outline"
                        onClick={() => registerPracticalMutation.mutate(detailShort.id)}
                        disabled={registerPracticalMutation.isPending}
                        data-testid={`button-waitlist-practical-${detailShort.id}`}
                      >
                        Join Waitlist
                      </Button>
                    </div>
                  )}
                  <div className="border-t pt-3 flex items-center gap-2 text-xs text-muted-foreground">
                    <Lock className="w-3 h-3" />
                    <span>Onsite COE sessions coming soon</span>
                    <Badge variant="outline" className="text-xs ml-auto">Coming Soon</Badge>
                  </div>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Upload Short Dialog */}
      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="dialog-upload-short">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-500" />
              Upload a Short
            </DialogTitle>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit((d) => uploadMutation.mutate(d))} className="space-y-6">

              {/* Section 1 — Video */}
              <div className="space-y-4">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Video</p>

                <FormField control={form.control} name="title" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title *</FormLabel>
                    <FormControl>
                      <Input placeholder='e.g. "Build a Drone from Scratch in 12 minutes"' data-testid="input-short-title" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="description" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea placeholder="What will viewers learn? What materials do they need?" rows={3} data-testid="textarea-short-description" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="videoUrl" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Video URL *</FormLabel>
                    <FormControl>
                      <Input placeholder="https://www.youtube.com/embed/... or https://vimeo.com/..." data-testid="input-short-video-url" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="thumbnailUrl" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Thumbnail URL</FormLabel>
                      <FormControl>
                        <Input placeholder="https://..." data-testid="input-short-thumbnail" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />

                  <FormField control={form.control} name="durationSeconds" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Duration (seconds)</FormLabel>
                      <FormControl>
                        <Input type="number" min={30} max={3600} data-testid="input-short-duration" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>
              </div>

              {/* Section 2 — Skill & Tags */}
              <div className="space-y-4 border-t pt-4">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Skill & Tags</p>

                <FormField control={form.control} name="skill" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Primary Skill *</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Drone Tech, Raspberry Pi, Soldering..." data-testid="input-short-skill" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="tags" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tags (comma-separated)</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. IoT, Hardware, Beginner" data-testid="input-short-tags" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              {/* Section 3 — Access */}
              <div className="space-y-4 border-t pt-4">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Access & Pricing</p>

                <FormField control={form.control} name="accessType" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Access</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-short-access">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="free">Free — anyone can watch</SelectItem>
                        <SelectItem value="paid">Paid — viewers unlock with payment</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />

                {accessType === "paid" && (
                  <FormField control={form.control} name="price" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Price (AED)</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm select-none">AED</span>
                          <Input type="number" min={1} className="pl-14" placeholder="50" data-testid="input-short-price" {...field} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                )}
              </div>

              {/* Section 4 — Live Practical */}
              <div className="space-y-4 border-t pt-4">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Live Practical (Optional)</p>
                <p className="text-xs text-muted-foreground">
                  Add a virtual instructor-led session so learners can practise this skill live with you.
                </p>

                <div className="flex items-center gap-3">
                  <Switch
                    id="practicalsEnabled"
                    checked={practicalsEnabled}
                    onCheckedChange={(v) => {
                      setPracticalsEnabled(v);
                      form.setValue("practicalsEnabled", v);
                    }}
                    data-testid="switch-practicals-enabled"
                  />
                  <Label htmlFor="practicalsEnabled" className="cursor-pointer">
                    {practicalsEnabled ? "Live Practical enabled" : "Enable a Live Practical session"}
                  </Label>
                </div>

                {practicalsEnabled && (
                  <div className="space-y-4 border rounded-md p-4">
                    <FormField control={form.control} name="practicalTitle" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Practical Session Title *</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Hands-on Drone Assembly Workshop" data-testid="input-practical-title" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />

                    <FormField control={form.control} name="practicalDescription" render={({ field }) => (
                      <FormItem>
                        <FormLabel>What should learners bring or prepare?</FormLabel>
                        <FormControl>
                          <Textarea placeholder="e.g. Drone kit, soldering iron, safety glasses..." rows={2} data-testid="textarea-practical-desc" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />

                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={form.control} name="practicalScheduledAt" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Date & Time *</FormLabel>
                          <FormControl>
                            <Input type="datetime-local" data-testid="input-practical-date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />

                      <FormField control={form.control} name="practicalDurationMinutes" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Duration (minutes)</FormLabel>
                          <FormControl>
                            <Input type="number" min={15} max={480} data-testid="input-practical-duration" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={form.control} name="practicalMeetingProvider" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Platform</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-practical-provider">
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

                      <FormField control={form.control} name="practicalMaxAttendees" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Max Seats</FormLabel>
                          <FormControl>
                            <Input type="number" min={1} placeholder="e.g. 10" data-testid="input-practical-seats" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </div>

                    <FormField control={form.control} name="practicalMeetingLink" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Meeting Link</FormLabel>
                        <FormControl>
                          <Input placeholder="https://zoom.us/j/..." data-testid="input-practical-link" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />

                    <div className="space-y-3 border-t pt-3">
                      <div className="flex items-center gap-3">
                        <Switch
                          id="practicalIsPaid"
                          checked={practicalIsPaid}
                          onCheckedChange={(v) => {
                            setPracticalIsPaid(v);
                            form.setValue("practicalIsPaid", v);
                          }}
                          data-testid="switch-practical-paid"
                        />
                        <Label htmlFor="practicalIsPaid" className="cursor-pointer">
                          {practicalIsPaid ? "Paid session" : "Free practical"}
                        </Label>
                      </div>
                      {practicalIsPaid && (
                        <FormField control={form.control} name="practicalPrice" render={({ field }) => (
                          <FormItem>
                            <FormLabel>Practical Price (AED)</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm select-none">AED</span>
                                <Input type="number" min={1} className="pl-14" placeholder="200" data-testid="input-practical-price" {...field} />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                      )}
                    </div>
                  </div>
                )}

                {!practicalsEnabled && (
                  <div className="rounded-md border border-dashed p-3 flex items-center gap-3 text-sm text-muted-foreground">
                    <Lock className="w-4 h-4 shrink-0" />
                    <span>Onsite COE practical sessions can be added once COE booking is available.</span>
                    <Badge variant="outline" className="ml-auto text-xs shrink-0">Coming Soon</Badge>
                  </div>
                )}
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setUploadOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={uploadMutation.isPending} data-testid="button-submit-short">
                  {uploadMutation.isPending ? "Publishing..." : "Publish Short"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </LXPLayout>
  );
}
