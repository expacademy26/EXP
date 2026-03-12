// TXP Thread Detail - Single thread view with replies and prominent SEMPI display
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
  MessageSquare,
  Tag,
  GraduationCap,
  Briefcase,
  Building2,
  Send,
  Info,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { TXPLayout } from "@/components/txp-layout";
import { SempiBar } from "@/components/sempi-bar";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";
import type { SempiData } from "@shared/schema";

interface ThreadAuthor {
  id: string;
  firstName?: string;
  lastName?: string;
  profileImageUrl?: string | null;
  role?: string;
}

interface EnrichedReply {
  id: string;
  content: string;
  createdAt: string;
  author: ThreadAuthor | null;
}

interface EnrichedThread {
  id: string;
  title: string;
  content: string;
  tags: string[] | null;
  replyCount: number | null;
  createdAt: string;
  author: ThreadAuthor | null;
  replies: EnrichedReply[];
  sempi: SempiData;
}

const ROLE_LABELS: Record<string, { label: string; color: string }> = {
  learner: { label: "Student", color: "bg-blue-500/10 text-blue-600 dark:text-blue-400" },
  educator: { label: "Educator", color: "bg-purple-500/10 text-purple-600 dark:text-purple-400" },
  industry_professional: { label: "Mentor", color: "bg-green-500/10 text-green-600 dark:text-green-400" },
  industry_partner: { label: "Partner", color: "bg-orange-500/10 text-orange-600 dark:text-orange-400" },
  academic_institution: { label: "Institution", color: "bg-teal-500/10 text-teal-600 dark:text-teal-400" },
};

function AuthorInfo({ author, timestamp }: { author: ThreadAuthor | null; timestamp: string }) {
  const name = author
    ? `${author.firstName || ""} ${author.lastName || ""}`.trim() || "Unknown"
    : "Unknown";
  const initial = name[0]?.toUpperCase() || "U";
  const roleInfo = author?.role ? ROLE_LABELS[author.role] : null;

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <Avatar className="w-8 h-8">
        <AvatarImage src={author?.profileImageUrl || undefined} />
        <AvatarFallback className="bg-primary/10 text-primary text-sm">{initial}</AvatarFallback>
      </Avatar>
      <span className="font-semibold text-sm">{name}</span>
      {roleInfo && (
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${roleInfo.color}`}>
          {roleInfo.label}
        </span>
      )}
      <span className="text-xs text-muted-foreground">
        {formatDistanceToNow(new Date(timestamp), { addSuffix: true })}
      </span>
    </div>
  );
}

interface RelatedThread {
  id: string;
  title: string;
  tags: string[] | null;
  replyCount: number | null;
  sharedTagCount: number;
}

export default function TXPThreadDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const [replyContent, setReplyContent] = useState("");

  const { data: thread, isLoading } = useQuery<EnrichedThread>({
    queryKey: ["/api/threads", id],
    queryFn: async () => {
      const res = await fetch(`/api/threads/${id}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch thread");
      return res.json();
    },
    enabled: !!id,
  });

  const { data: relatedThreads = [] } = useQuery<RelatedThread[]>({
    queryKey: ["/api/threads", id, "related"],
    queryFn: async () => {
      const res = await fetch(`/api/threads/${id}/related`);
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!id,
  });

  const replyMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", `/api/threads/${id}/replies`, { content: replyContent });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/threads", id] });
      queryClient.invalidateQueries({ queryKey: ["/api/threads"] });
      setReplyContent("");
      toast({ title: "Reply posted" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to post reply.", variant: "destructive" });
    },
  });

  if (isLoading) {
    return (
      <TXPLayout>
        <div className="p-4 space-y-4">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-10 w-48" />
        </div>
      </TXPLayout>
    );
  }

  if (!thread) {
    return (
      <TXPLayout>
        <div className="p-4 text-center py-16">
          <p className="text-muted-foreground">Thread not found.</p>
          <Link href="/txp/threads">
            <Button variant="ghost" className="mt-3">Back to Threads</Button>
          </Link>
        </div>
      </TXPLayout>
    );
  }

  return (
    <TXPLayout>
      <div className="border-b sticky top-0 bg-background/95 backdrop-blur z-10 px-4 py-3">
        <Link href="/txp/threads">
          <Button variant="ghost" size="sm" className="gap-2" data-testid="button-back-threads">
            <ArrowLeft className="w-4 h-4" />
            Thread Exchange
          </Button>
        </Link>
      </div>

      <div className="p-4 space-y-5">
        {/* Thread Header */}
        <div>
          <AuthorInfo author={thread.author} timestamp={thread.createdAt} />
          <h1 className="font-bold text-xl mt-3 leading-snug" data-testid="text-thread-title">
            {thread.title}
          </h1>
          {thread.tags && thread.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {thread.tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs">
                  <Tag className="w-2.5 h-2.5 mr-1" />
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </div>

        {/* SEMPI Bar - Prominent in thread detail */}
        <Card className="border-2 border-dashed">
          <CardContent className="p-4">
            <div className="flex items-start gap-2 mb-3">
              <Info className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Role Exchange Signal</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Shows which roles have participated in this discussion
                </p>
              </div>
            </div>
            <SempiBar sempi={thread.sempi} size="md" />
          </CardContent>
        </Card>

        {/* Thread Content */}
        <div className="prose prose-sm dark:prose-invert max-w-none">
          <p className="text-base leading-relaxed whitespace-pre-wrap" data-testid="text-thread-content">
            {thread.content}
          </p>
        </div>

        {/* Related Threads (Conversation Intelligence) */}
        {relatedThreads.length > 0 && (
          <Card className="border-dashed">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-4 h-4 text-primary" />
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  {relatedThreads.length} related thread{relatedThreads.length !== 1 ? "s" : ""} active right now
                </p>
              </div>
              <div className="space-y-2">
                {relatedThreads.map(related => (
                  <Link key={related.id} href={`/txp/threads/${related.id}`}>
                    <div
                      className="group flex items-start justify-between gap-2 p-2 rounded-lg hover-elevate cursor-pointer"
                      data-testid={`related-thread-${related.id}`}
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium leading-tight truncate group-hover:text-primary transition-colors">
                          {related.title}
                        </p>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          {(related.tags || []).slice(0, 3).map(tag => (
                            <span key={tag} className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                              {tag}
                            </span>
                          ))}
                          <span className="text-xs text-muted-foreground">
                            {related.replyCount ?? 0} replies · {related.sharedTagCount} shared topic{related.sharedTagCount !== 1 ? "s" : ""}
                          </span>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5 group-hover:text-primary transition-colors" />
                    </div>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <Separator />

        {/* Replies Section */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <MessageSquare className="w-5 h-5 text-muted-foreground" />
            <h2 className="font-bold text-base">
              {thread.replyCount ?? 0} {(thread.replyCount ?? 0) === 1 ? "Reply" : "Replies"}
            </h2>
          </div>

          {thread.replies.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-sm">No replies yet. Be the first to contribute!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {thread.replies.map((reply) => (
                <div key={reply.id} className="flex gap-3" data-testid={`reply-${reply.id}`}>
                  <Avatar className="w-8 h-8 shrink-0">
                    <AvatarImage src={reply.author?.profileImageUrl || undefined} />
                    <AvatarFallback className="bg-primary/10 text-primary text-sm">
                      {(reply.author?.firstName?.[0] || "U").toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="font-semibold text-sm">
                        {reply.author
                          ? `${reply.author.firstName || ""} ${reply.author.lastName || ""}`.trim() || "Unknown"
                          : "Unknown"}
                      </span>
                      {reply.author?.role && ROLE_LABELS[reply.author.role] && (
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ROLE_LABELS[reply.author.role].color}`}>
                          {ROLE_LABELS[reply.author.role].label}
                        </span>
                      )}
                      <span className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(reply.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap" data-testid={`text-reply-content-${reply.id}`}>
                      {reply.content}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Reply Input */}
        {user && (
          <div className="pt-2 pb-4">
            <Separator className="mb-4" />
            <div className="flex gap-3">
              <Avatar className="w-8 h-8 shrink-0">
                <AvatarImage src={user.profileImageUrl || undefined} />
                <AvatarFallback className="bg-primary/10 text-primary text-sm">
                  {(user.firstName?.[0] || "U").toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-2">
                <Textarea
                  placeholder="Add your thoughts to this discussion..."
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  rows={3}
                  data-testid="input-thread-reply"
                />
                <div className="flex justify-end">
                  <Button
                    size="sm"
                    disabled={!replyContent.trim() || replyMutation.isPending}
                    onClick={() => replyMutation.mutate()}
                    data-testid="button-submit-reply"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    {replyMutation.isPending ? "Posting..." : "Reply"}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </TXPLayout>
  );
}
