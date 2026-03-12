// TXP Study Circle Detail — Private mini-feed for a focus group
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  Users,
  BookOpen,
  Globe,
  Lock,
  Send,
  Crown,
  LogOut,
} from "lucide-react";
import { TXPLayout } from "@/components/txp-layout";
import { SempiBar } from "@/components/sempi-bar";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";
import type { StudyCircle, StudyCircleMember, StudyCirclePost } from "@shared/schema";

interface MemberWithUser extends StudyCircleMember {
  user: {
    id: string;
    firstName?: string | null;
    lastName?: string | null;
    profileImageUrl?: string | null;
    role?: string | null;
  } | null;
}

interface PostWithAuthor extends StudyCirclePost {
  author: {
    id: string;
    firstName?: string | null;
    lastName?: string | null;
    profileImageUrl?: string | null;
    role?: string | null;
  } | null;
}

interface CircleDetail extends StudyCircle {
  members: MemberWithUser[];
  isMember: boolean;
}

const ROLE_LABELS: Record<string, { label: string; color: string }> = {
  learner: { label: "Student", color: "bg-blue-500/10 text-blue-600 dark:text-blue-400" },
  educator: { label: "Educator", color: "bg-purple-500/10 text-purple-600 dark:text-purple-400" },
  industry_professional: { label: "Mentor", color: "bg-green-500/10 text-green-600 dark:text-green-400" },
  industry_partner: { label: "Partner", color: "bg-orange-500/10 text-orange-600 dark:text-orange-400" },
  academic_institution: { label: "Institution", color: "bg-teal-500/10 text-teal-600 dark:text-teal-400" },
};

function getSempiFromMembers(members: MemberWithUser[]) {
  const sempi = { S: 0, E: 0, M: 0, P: 0, I: 0 };
  for (const m of members) {
    if (!m.user?.role) continue;
    if (m.user.role === "learner") sempi.S++;
    else if (m.user.role === "educator") sempi.E++;
    else if (m.user.role === "industry_professional") sempi.M++;
    else if (m.user.role === "industry_partner") sempi.P++;
    else if (m.user.role === "academic_institution") sempi.I++;
  }
  return sempi;
}

export default function TXPCircleDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const [postContent, setPostContent] = useState("");

  const { data: circle, isLoading: circleLoading } = useQuery<CircleDetail>({
    queryKey: ["/api/circles", id],
    queryFn: async () => {
      const res = await fetch(`/api/circles/${id}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load circle");
      return res.json();
    },
    enabled: !!id,
  });

  const { data: posts = [], isLoading: postsLoading } = useQuery<PostWithAuthor[]>({
    queryKey: ["/api/circles", id, "posts"],
    queryFn: async () => {
      const res = await fetch(`/api/circles/${id}/posts`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load posts");
      return res.json();
    },
    enabled: !!id && !!circle?.isMember,
  });

  const joinMutation = useMutation({
    mutationFn: () => apiRequest("POST", `/api/circles/${id}/join`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/circles", id] });
      queryClient.invalidateQueries({ queryKey: ["/api/circles"] });
      toast({ title: "Joined circle!" });
    },
    onError: (e: any) => {
      toast({ title: "Error", description: e.message || "Failed to join", variant: "destructive" });
    },
  });

  const leaveMutation = useMutation({
    mutationFn: () => apiRequest("DELETE", `/api/circles/${id}/leave`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/circles", id] });
      queryClient.invalidateQueries({ queryKey: ["/api/circles"] });
      toast({ title: "Left circle" });
    },
  });

  const postMutation = useMutation({
    mutationFn: () => apiRequest("POST", `/api/circles/${id}/posts`, { content: postContent }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/circles", id, "posts"] });
      setPostContent("");
      toast({ title: "Posted to circle" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to post", variant: "destructive" });
    },
  });

  if (circleLoading) {
    return (
      <TXPLayout>
        <div className="p-4 space-y-4">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      </TXPLayout>
    );
  }

  if (!circle) {
    return (
      <TXPLayout>
        <div className="p-4 text-center py-16">
          <p className="text-muted-foreground">Circle not found.</p>
          <Link href="/txp/circles">
            <Button variant="ghost" className="mt-3">Back to Circles</Button>
          </Link>
        </div>
      </TXPLayout>
    );
  }

  const sempi = getSempiFromMembers(circle.members || []);
  const isFull = (circle.memberCount || 0) >= (circle.maxMembers || 10);
  const isCreator = user?.id === circle.creatorId;

  return (
    <TXPLayout>
      {/* Header */}
      <div className="border-b sticky top-0 bg-background/95 backdrop-blur z-10 px-4 py-3">
        <Link href="/txp/circles">
          <Button variant="ghost" size="sm" className="gap-2 mb-2" data-testid="button-back-circles">
            <ArrowLeft className="w-4 h-4" />
            Circles
          </Button>
        </Link>

        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-bold text-lg leading-tight" data-testid="text-circle-title">
                {circle.name}
              </h1>
              {circle.visibility === "invite_only" ? (
                <Lock className="w-3.5 h-3.5 text-muted-foreground" />
              ) : (
                <Globe className="w-3.5 h-3.5 text-muted-foreground" />
              )}
            </div>
            {circle.courseName && (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-0.5">
                <BookOpen className="w-3 h-3" />
                <span>{circle.courseName}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {circle.isMember ? (
              !isCreator && (
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1.5"
                  onClick={() => leaveMutation.mutate()}
                  disabled={leaveMutation.isPending}
                  data-testid="button-leave-circle"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Leave
                </Button>
              )
            ) : isFull ? (
              <Badge variant="secondary">Circle Full</Badge>
            ) : (
              <Button
                size="sm"
                onClick={() => joinMutation.mutate()}
                disabled={joinMutation.isPending}
                data-testid="button-join-circle"
              >
                {joinMutation.isPending ? "Joining..." : "Join Circle"}
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="p-4 space-y-5">
        {/* Role Exchange Signal */}
        <Card className="border-dashed">
          <CardContent className="p-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
              Circle Role Composition
            </p>
            <SempiBar sempi={sempi} size="md" />
            <p className="text-xs text-muted-foreground mt-2">
              {circle.memberCount ?? 0} of {circle.maxMembers ?? 10} members
            </p>
          </CardContent>
        </Card>

        {/* Description */}
        {circle.description && (
          <p className="text-sm text-muted-foreground" data-testid="text-circle-description">
            {circle.description}
          </p>
        )}

        {/* Members */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Users className="w-4 h-4 text-muted-foreground" />
            <h2 className="font-semibold text-sm">Members</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {(circle.members || []).map((member) => {
              const name = member.user
                ? `${member.user.firstName || ""} ${member.user.lastName || ""}`.trim() || "Unknown"
                : "Unknown";
              const roleInfo = member.user?.role ? ROLE_LABELS[member.user.role] : null;
              return (
                <div
                  key={member.id}
                  className="flex items-center gap-2 bg-muted/50 rounded-full px-3 py-1.5"
                  data-testid={`member-${member.userId}`}
                >
                  <Avatar className="w-5 h-5">
                    <AvatarImage src={member.user?.profileImageUrl || undefined} />
                    <AvatarFallback className="text-[10px]">{name[0]}</AvatarFallback>
                  </Avatar>
                  <span className="text-sm font-medium">{name}</span>
                  {member.role === "owner" && <Crown className="w-3 h-3 text-yellow-500" />}
                  {roleInfo && (
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${roleInfo.color}`}>
                      {roleInfo.label}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <Separator />

        {/* Circle Feed */}
        {circle.isMember ? (
          <div className="space-y-4">
            <h2 className="font-semibold text-sm">Circle Discussions</h2>

            {/* Compose */}
            <div className="flex gap-3">
              <Avatar className="w-8 h-8 shrink-0">
                <AvatarImage src={user?.profileImageUrl || undefined} />
                <AvatarFallback className="bg-primary/10 text-primary text-sm">
                  {(user?.firstName?.[0] || "U").toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-2">
                <Textarea
                  placeholder="Share something with the circle..."
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                  rows={3}
                  data-testid="input-circle-post"
                />
                <div className="flex justify-end">
                  <Button
                    size="sm"
                    disabled={!postContent.trim() || postMutation.isPending}
                    onClick={() => postMutation.mutate()}
                    data-testid="button-submit-circle-post"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    {postMutation.isPending ? "Posting..." : "Post"}
                  </Button>
                </div>
              </div>
            </div>

            {/* Posts */}
            {postsLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 2 }).map((_, i) => (
                  <Card key={i}>
                    <CardContent className="p-4">
                      <Skeleton className="h-4 w-2/3 mb-2" />
                      <Skeleton className="h-12 w-full" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : posts.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p className="text-sm">No discussions yet. Start the conversation!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {posts.map((post) => {
                  const authorName = post.author
                    ? `${post.author.firstName || ""} ${post.author.lastName || ""}`.trim() || "Unknown"
                    : "Unknown";
                  const roleInfo = post.author?.role ? ROLE_LABELS[post.author.role] : null;

                  return (
                    <div key={post.id} className="flex gap-3" data-testid={`circle-post-${post.id}`}>
                      <Avatar className="w-8 h-8 shrink-0">
                        <AvatarImage src={post.author?.profileImageUrl || undefined} />
                        <AvatarFallback className="bg-primary/10 text-primary text-sm">
                          {authorName[0].toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="font-semibold text-sm">{authorName}</span>
                          {roleInfo && (
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${roleInfo.color}`}>
                              {roleInfo.label}
                            </span>
                          )}
                          <span className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(post.createdAt!), { addSuffix: true })}
                          </span>
                        </div>
                        <p className="text-sm leading-relaxed whitespace-pre-wrap" data-testid={`text-circle-post-content-${post.id}`}>
                          {post.content}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <Lock className="w-8 h-8 mx-auto mb-2 opacity-40" />
            <p className="text-sm font-medium">Join the circle to see discussions</p>
            {!isFull && (
              <Button
                className="mt-3"
                onClick={() => joinMutation.mutate()}
                disabled={joinMutation.isPending}
                data-testid="button-join-to-read"
              >
                {joinMutation.isPending ? "Joining..." : "Join Circle"}
              </Button>
            )}
          </div>
        )}
      </div>
    </TXPLayout>
  );
}
