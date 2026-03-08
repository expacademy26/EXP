// TXP Thread Exchange - Structured academic long-form discussions with SEMPI
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Search,
  MessageSquare,
  Plus,
  Tag,
  GraduationCap,
  Briefcase,
  Building2,
  Users,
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

interface EnrichedThread {
  id: string;
  title: string;
  content: string;
  tags: string[] | null;
  replyCount: number | null;
  createdAt: string;
  author: ThreadAuthor | null;
  sempi: SempiData;
}

const ROLE_LABELS: Record<string, { label: string; icon: typeof GraduationCap; color: string }> = {
  learner: { label: "Student", icon: GraduationCap, color: "bg-blue-500/10 text-blue-600 dark:text-blue-400" },
  educator: { label: "Educator", icon: GraduationCap, color: "bg-purple-500/10 text-purple-600 dark:text-purple-400" },
  industry_professional: { label: "Mentor", icon: Briefcase, color: "bg-green-500/10 text-green-600 dark:text-green-400" },
  industry_partner: { label: "Partner", icon: Building2, color: "bg-orange-500/10 text-orange-600 dark:text-orange-400" },
  academic_institution: { label: "Institution", icon: Building2, color: "bg-teal-500/10 text-teal-600 dark:text-teal-400" },
};

function ThreadCard({ thread }: { thread: EnrichedThread }) {
  const authorName = thread.author
    ? `${thread.author.firstName || ""} ${thread.author.lastName || ""}`.trim() || "Unknown"
    : "Unknown";
  const authorInitial = authorName[0]?.toUpperCase() || "U";
  const roleInfo = thread.author?.role ? ROLE_LABELS[thread.author.role] : null;

  return (
    <Card className="hover-elevate" data-testid={`card-thread-${thread.id}`}>
      <CardContent className="p-5">
        <div className="flex items-start gap-3">
          <Avatar className="w-9 h-9 shrink-0">
            <AvatarImage src={thread.author?.profileImageUrl || undefined} />
            <AvatarFallback className="bg-primary/10 text-primary text-sm">
              {authorInitial}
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
              <span className="text-xs text-muted-foreground ml-auto">
                {formatDistanceToNow(new Date(thread.createdAt), { addSuffix: true })}
              </span>
            </div>

            <Link href={`/txp/threads/${thread.id}`}>
              <h3 className="font-bold text-base leading-snug hover:text-primary transition-colors cursor-pointer mb-2" data-testid={`text-thread-title-${thread.id}`}>
                {thread.title}
              </h3>
            </Link>

            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
              {thread.content}
            </p>

            {thread.tags && thread.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-3">
                {thread.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-xs">
                    <Tag className="w-2.5 h-2.5 mr-1" />
                    {tag}
                  </Badge>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <SempiBar sempi={thread.sempi} size="sm" />
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <MessageSquare className="w-3.5 h-3.5" />
                <span>{thread.replyCount ?? 0} {(thread.replyCount ?? 0) === 1 ? "reply" : "replies"}</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ThreadSkeleton() {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start gap-3">
          <Skeleton className="w-9 h-9 rounded-full shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-7 w-48" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function TXPThreads() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tagsInput, setTagsInput] = useState("");

  const { data: threads = [], isLoading } = useQuery<EnrichedThread[]>({
    queryKey: ["/api/threads", search],
    queryFn: async () => {
      const url = search ? `/api/threads?search=${encodeURIComponent(search)}` : "/api/threads";
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch threads");
      return res.json();
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const tags = tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      return apiRequest("POST", "/api/threads", { title, content, tags });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/threads"] });
      setDialogOpen(false);
      setTitle("");
      setContent("");
      setTagsInput("");
      toast({ title: "Thread created", description: "Your thread is now live." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create thread.", variant: "destructive" });
    },
  });

  return (
    <TXPLayout>
      <div className="border-b sticky top-0 bg-background/95 backdrop-blur z-10 px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-bold text-xl" data-testid="text-page-title">Thread Exchange</h1>
            <p className="text-xs text-muted-foreground">Structured academic discussions</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" data-testid="button-start-thread">
                <Plus className="w-4 h-4 mr-1" />
                Start a Thread
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Start a Thread</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <div className="space-y-1.5">
                  <Label htmlFor="thread-title">Title</Label>
                  <Input
                    id="thread-title"
                    placeholder="What's your discussion about?"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    data-testid="input-thread-title"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="thread-content">Content</Label>
                  <Textarea
                    id="thread-content"
                    placeholder="Share your thoughts, questions, or insights..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    rows={5}
                    data-testid="input-thread-content"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="thread-tags">Tags (comma-separated)</Label>
                  <Input
                    id="thread-tags"
                    placeholder="e.g. AI, Research, Career"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    data-testid="input-thread-tags"
                  />
                </div>
                <Button
                  onClick={() => createMutation.mutate()}
                  disabled={!title.trim() || !content.trim() || createMutation.isPending}
                  className="w-full"
                  data-testid="button-submit-thread"
                >
                  {createMutation.isPending ? "Posting..." : "Post Thread"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="p-4 space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search threads..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            data-testid="input-search-threads"
          />
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => <ThreadSkeleton key={i} />)}
          </div>
        ) : threads.length === 0 ? (
          <div className="text-center py-16 space-y-3">
            <Users className="w-12 h-12 mx-auto text-muted-foreground" />
            <p className="text-lg font-semibold">
              {search ? "No threads found" : "No threads yet"}
            </p>
            <p className="text-sm text-muted-foreground">
              {search
                ? "Try a different search term."
                : "Be the first to start a structured discussion."}
            </p>
            {!search && (
              <Button onClick={() => setDialogOpen(true)} data-testid="button-start-first-thread">
                <Plus className="w-4 h-4 mr-2" />
                Start First Thread
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {threads.map((thread) => (
              <ThreadCard key={thread.id} thread={thread} />
            ))}
          </div>
        )}
      </div>
    </TXPLayout>
  );
}
