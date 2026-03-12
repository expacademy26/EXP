// TXP Study Circles - Small private focus groups linked to LXP courses
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import {
  Users,
  Plus,
  BookOpen,
  Lock,
  Globe,
  ArrowRight,
  GraduationCap,
} from "lucide-react";
import { TXPLayout } from "@/components/txp-layout";
import { SempiBar } from "@/components/sempi-bar";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Link } from "wouter";
import type { StudyCircle } from "@shared/schema";

interface CircleData {
  myCircles: StudyCircle[];
  allCircles: StudyCircle[];
}

interface EnrolledCourse {
  id: string;
  title: string;
}

const ROLE_COLORS: Record<string, string> = {
  learner: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  educator: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
  industry_professional: "bg-green-500/10 text-green-600 dark:text-green-400",
  industry_partner: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
  academic_institution: "bg-teal-500/10 text-teal-600 dark:text-teal-400",
};

const ROLE_LABELS: Record<string, string> = {
  learner: "Student",
  educator: "Educator",
  industry_professional: "Mentor",
  industry_partner: "Partner",
  academic_institution: "Institution",
};

const createCircleSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters").max(100),
  description: z.string().max(300).optional(),
  courseId: z.string().optional(),
  visibility: z.enum(["open", "invite_only"]),
});

type CreateCircleForm = z.infer<typeof createCircleSchema>;

function CircleCard({ circle, isMember }: { circle: StudyCircle; isMember: boolean }) {
  const { toast } = useToast();
  const isFull = (circle.memberCount || 0) >= (circle.maxMembers || 10);

  const joinMutation = useMutation({
    mutationFn: () => apiRequest("POST", `/api/circles/${circle.id}/join`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/circles"] });
      toast({ title: "Joined circle!", description: `Welcome to ${circle.name}` });
    },
    onError: (e: any) => {
      toast({ title: "Error", description: e.message || "Failed to join circle", variant: "destructive" });
    },
  });

  return (
    <Card className="hover-elevate" data-testid={`card-circle-${circle.id}`}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <h3 className="font-semibold truncate" data-testid={`text-circle-name-${circle.id}`}>
                {circle.name}
              </h3>
              {circle.visibility === "invite_only" ? (
                <Lock className="w-3 h-3 text-muted-foreground shrink-0" />
              ) : (
                <Globe className="w-3 h-3 text-muted-foreground shrink-0" />
              )}
            </div>
            {circle.courseName && (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                <BookOpen className="w-3 h-3" />
                <span className="truncate">{circle.courseName}</span>
              </div>
            )}
            {circle.description && (
              <p className="text-sm text-muted-foreground line-clamp-2">{circle.description}</p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Users className="w-4 h-4" />
              <span data-testid={`text-circle-members-${circle.id}`}>
                {circle.memberCount ?? 0}/{circle.maxMembers ?? 10}
              </span>
            </div>
            {isFull && (
              <Badge variant="secondary" className="text-xs">Full</Badge>
            )}
          </div>

          <div className="flex items-center gap-2">
            {isMember ? (
              <Link href={`/txp/circles/${circle.id}`}>
                <Button size="sm" variant="default" className="gap-1" data-testid={`button-enter-circle-${circle.id}`}>
                  Enter
                  <ArrowRight className="w-3 h-3" />
                </Button>
              </Link>
            ) : isFull ? (
              <Button size="sm" variant="outline" disabled data-testid={`button-circle-full-${circle.id}`}>
                Circle is full
              </Button>
            ) : (
              <Button
                size="sm"
                variant="outline"
                onClick={() => joinMutation.mutate()}
                disabled={joinMutation.isPending}
                data-testid={`button-join-circle-${circle.id}`}
              >
                {joinMutation.isPending ? "Joining..." : "Join"}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function CreateCircleDialog({ enrolledCourses }: { enrolledCourses: EnrolledCourse[] }) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [, setLocation] = useLocation();

  const form = useForm<CreateCircleForm>({
    resolver: zodResolver(createCircleSchema),
    defaultValues: { name: "", description: "", courseId: "", visibility: "open" },
  });

  const createMutation = useMutation({
    mutationFn: async (data: CreateCircleForm) => {
      const course = enrolledCourses.find(c => c.id === data.courseId);
      const res = await apiRequest("POST", "/api/circles", {
        ...data,
        courseId: data.courseId || null,
        courseName: course?.title || null,
      });
      return res.json() as Promise<StudyCircle>;
    },
    onSuccess: async (data: StudyCircle) => {
      queryClient.invalidateQueries({ queryKey: ["/api/circles"] });
      setOpen(false);
      form.reset();
      toast({ title: "Circle created!", description: `${data.name} is ready` });
      setLocation(`/txp/circles/${data.id}`);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create circle", variant: "destructive" });
    },
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2" data-testid="button-create-circle">
          <Plus className="w-4 h-4" />
          Create Circle
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create a Study Circle</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit((d) => createMutation.mutate(d))} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Circle Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. SOC Analyst – Week 2 Circle" {...field} data-testid="input-circle-name" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description <span className="text-muted-foreground font-normal">(optional)</span></FormLabel>
                  <FormControl>
                    <Textarea placeholder="What will this circle focus on?" rows={2} {...field} data-testid="input-circle-description" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="courseId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Link to Course <span className="text-muted-foreground font-normal">(optional)</span></FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-circle-course">
                        <SelectValue placeholder="Select an enrolled course" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="none">No course linked</SelectItem>
                      {enrolledCourses.map(course => (
                        <SelectItem key={course.id} value={course.id}>{course.title}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="visibility"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Visibility</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-circle-visibility">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="open">Open — anyone enrolled in the course can join</SelectItem>
                      <SelectItem value="invite_only">Invite Only — you control who joins</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={createMutation.isPending} data-testid="button-submit-create-circle">
                {createMutation.isPending ? "Creating..." : "Create Circle"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export default function TXPCircles() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<"my" | "discover">("my");

  const { data: circlesData, isLoading } = useQuery<CircleData>({
    queryKey: ["/api/circles"],
    enabled: !!user,
  });

  const { data: enrolledCourses = [] } = useQuery<EnrolledCourse[]>({
    queryKey: ["/api/lxp/my-enrolled-courses"],
    enabled: !!user,
  });

  const myCircleIds = new Set((circlesData?.myCircles || []).map(c => c.id));

  const discoverCircles = (circlesData?.allCircles || []).filter(c => !myCircleIds.has(c.id));

  return (
    <TXPLayout>
      {/* Header */}
      <div className="border-b sticky top-0 bg-background/95 backdrop-blur z-10">
        <div className="flex items-center justify-between px-4 py-3 gap-3">
          <div>
            <h1 className="font-bold text-xl" data-testid="text-circles-title">Study Circles</h1>
            <p className="text-xs text-muted-foreground">Private focus groups for deep learning</p>
          </div>
          <CreateCircleDialog enrolledCourses={enrolledCourses} />
        </div>

        {/* Tabs */}
        <div className="flex border-t">
          {[
            { key: "my", label: "My Circles" },
            { key: "discover", label: "Discover" },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as "my" | "discover")}
              className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.key
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground"
              }`}
              data-testid={`tab-circles-${tab.key}`}
            >
              {tab.label}
              {tab.key === "my" && circlesData?.myCircles?.length ? (
                <span className="ml-1.5 text-xs bg-primary/10 text-primary px-1.5 py-0.5 rounded-full">
                  {circlesData.myCircles.length}
                </span>
              ) : null}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-3">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-5">
                <Skeleton className="h-5 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2 mb-3" />
                <Skeleton className="h-8 w-24" />
              </CardContent>
            </Card>
          ))
        ) : activeTab === "my" ? (
          circlesData?.myCircles?.length === 0 ? (
            <div className="text-center py-16 space-y-3">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto">
                <Users className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="font-semibold">You haven't joined any circles yet</p>
              <p className="text-sm text-muted-foreground">Create a circle or discover existing ones below.</p>
              <Button variant="outline" onClick={() => setActiveTab("discover")} data-testid="button-discover-circles">
                Discover Circles
              </Button>
            </div>
          ) : (
            (circlesData?.myCircles || []).map(circle => (
              <CircleCard key={circle.id} circle={circle} isMember={true} />
            ))
          )
        ) : discoverCircles.length === 0 ? (
          <div className="text-center py-16 space-y-3">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto">
              <GraduationCap className="w-8 h-8 text-muted-foreground" />
            </div>
            <p className="font-semibold">No circles to discover yet</p>
            <p className="text-sm text-muted-foreground">Be the first to create a study circle!</p>
          </div>
        ) : (
          discoverCircles.map(circle => (
            <CircleCard key={circle.id} circle={circle} isMember={false} />
          ))
        )}
      </div>
    </TXPLayout>
  );
}
