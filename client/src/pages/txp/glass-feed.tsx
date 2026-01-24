// TXP 3.0 - Thread Exchange Platform Feed with Glassmorphism
import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useLocation, useSearch } from "wouter";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { TXPGlassLayout, ROLE_COLORS, THREAD_TYPE_COLORS } from "@/components/txp-glass-layout";
import { ThreadCard, ThreadComposer } from "@/components/thread-card";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Loader2, X, Plus } from "lucide-react";
import type { Post } from "@shared/schema";

interface ExtendedThread extends Post {
  author?: {
    id: string;
    firstName?: string;
    lastName?: string;
    profileImageUrl?: string | null;
    role?: string;
    institution?: string;
  };
  userHasLiked?: boolean;
  userHasBookmarked?: boolean;
}

type ThreadType = "question" | "insight" | "research_note" | "project_update" | "announcement";

export default function TXPGlassFeed() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const searchString = useSearch();
  
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [threadContent, setThreadContent] = useState("");
  const [selectedType, setSelectedType] = useState<ThreadType>("insight");
  const [topicTags, setTopicTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Check for compose param in URL
  useEffect(() => {
    const params = new URLSearchParams(searchString);
    if (params.get("compose") === "true") {
      setIsComposerOpen(true);
      setLocation("/txp/feed", { replace: true });
      setTimeout(() => textareaRef.current?.focus(), 100);
    }
  }, [searchString, setLocation]);

  // Fetch threads
  const { data: threads = [], isLoading } = useQuery<ExtendedThread[]>({
    queryKey: ["/api/posts"],
  });

  // Create thread mutation
  const createThreadMutation = useMutation({
    mutationFn: async (data: { 
      content: string; 
      threadType: ThreadType;
      topicTags: string[];
    }) => {
      const response = await apiRequest("POST", "/api/posts", {
        content: data.content,
        threadType: data.threadType,
        topicTags: JSON.stringify(data.topicTags),
        hashtags: data.topicTags.map(t => t.replace(/\s+/g, '')),
        visibility: "public",
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      setThreadContent("");
      setSelectedType("insight");
      setTopicTags([]);
      setIsComposerOpen(false);
      toast({
        title: "Thread posted!",
        description: "Your thread is now live in the feed.",
      });
    },
    onError: () => {
      toast({
        title: "Failed to post",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmitThread = () => {
    if (!threadContent.trim()) return;
    createThreadMutation.mutate({
      content: threadContent,
      threadType: selectedType,
      topicTags,
    });
  };

  const addTopicTag = () => {
    if (newTag.trim() && !topicTags.includes(newTag.trim())) {
      setTopicTags([...topicTags, newTag.trim()]);
      setNewTag("");
    }
  };

  const removeTopicTag = (tag: string) => {
    setTopicTags(topicTags.filter(t => t !== tag));
  };

  const threadTypes = [
    { value: "question", label: "Question" },
    { value: "insight", label: "Insight" },
    { value: "research_note", label: "Research Note" },
    { value: "project_update", label: "Project Update" },
    { value: "announcement", label: "Announcement" },
  ] as const;

  // Map user role to SEMPI role
  const getUserRole = () => {
    if (!user?.role) return "student";
    if (user.role === "learner") return "student";
    if (user.role === "educator") return "educator";
    if (user.role === "industry_professional") return "mentor";
    if (user.role === "industry_partner") return "partner";
    if (user.role === "academic_institution") return "institution";
    return "student";
  };

  return (
    <TXPGlassLayout showFilters={true}>
      <div className="max-w-2xl mx-auto">
        {/* Page Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-white mb-2">Feed</h1>
          <p className="text-white/60">
            Discover threads across roles with filters for topics, institutions, and evidence.
          </p>
        </div>

        {/* Thread Composer */}
        <div className="glass-card rounded-2xl p-5 mb-6">
          <h3 className="font-bold text-white mb-2">Start a Thread</h3>
          <p className="text-white/50 text-sm mb-4">
            Post a question, insight, research note, project update, or webinar announcement...
          </p>

          {/* Thread Type Buttons */}
          <div className="flex flex-wrap gap-2 mb-4">
            {threadTypes.map((type) => {
              const colors = THREAD_TYPE_COLORS[type.value];
              const isSelected = selectedType === type.value;
              return (
                <Button
                  key={type.value}
                  variant={isSelected ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedType(type.value)}
                  className={isSelected ? colors.bg : ""}
                  data-testid={`thread-type-${type.value}`}
                >
                  {type.label}
                </Button>
              );
            })}
          </div>

          {/* Content Input */}
          <Textarea
            ref={textareaRef}
            placeholder="Share your thoughts..."
            value={threadContent}
            onChange={(e) => setThreadContent(e.target.value)}
            className="min-h-24 bg-white/5 border-white/10 text-white placeholder:text-white/40 resize-none mb-4"
            data-testid="input-thread-content"
          />

          {/* Topic Tags */}
          <div className="mb-4">
            <div className="flex flex-wrap gap-2 mb-2">
              {topicTags.map((tag) => (
                <Badge 
                  key={tag}
                  variant="outline"
                  className="bg-white/10 border-white/20 text-white/80 gap-1"
                >
                  {tag}
                  <button 
                    onClick={() => removeTopicTag(tag)}
                    className="ml-1 hover:text-red-400"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add topic tag..."
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTopicTag())}
                className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/40"
                data-testid="input-topic-tag"
              />
              <Button
                variant="outline"
                size="icon"
                onClick={addTopicTag}
                data-testid="button-add-tag"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Publish Button */}
          <div className="flex justify-end">
            <Button
              onClick={handleSubmitThread}
              disabled={!threadContent.trim() || createThreadMutation.isPending}
              className="bg-red-500 hover:bg-red-600 text-white rounded-full px-6"
              data-testid="button-publish-thread"
            >
              {createThreadMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Posting...
                </>
              ) : (
                "Publish"
              )}
            </Button>
          </div>
        </div>

        {/* Thread Feed */}
        <div className="space-y-4">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-white/50" />
            </div>
          ) : threads.length === 0 ? (
            <div className="glass-card rounded-2xl p-8 text-center">
              <p className="text-white/60 mb-4">No threads yet. Be the first to start a conversation!</p>
              <Button
                onClick={() => textareaRef.current?.focus()}
                className="bg-blue-500 hover:bg-blue-600 text-white rounded-full"
              >
                Start a Thread
              </Button>
            </div>
          ) : (
            threads.map((thread) => {
              // Parse topic tags if they're a JSON string
              let parsedTopicTags: string[] = [];
              try {
                if (thread.topicTags) {
                  parsedTopicTags = JSON.parse(thread.topicTags);
                } else if (thread.hashtags) {
                  parsedTopicTags = JSON.parse(thread.hashtags);
                }
              } catch {
                parsedTopicTags = [];
              }

              return (
                <ThreadCard
                  key={thread.id}
                  id={thread.id}
                  author={thread.author || { id: thread.authorId }}
                  content={thread.content}
                  threadType={(thread.threadType as ThreadType) || "insight"}
                  threadStatus={thread.threadStatus as "live" | "verified" | "offer" | null}
                  topicTags={parsedTopicTags}
                  createdAt={thread.createdAt || new Date()}
                  likesCount={thread.likesCount || 0}
                  repliesCount={thread.repliesCount || 0}
                  repostsCount={thread.repostsCount || 0}
                  hasStudentEngagement={thread.hasStudentEngagement ?? undefined}
                  hasEducatorEngagement={thread.hasEducatorEngagement ?? undefined}
                  hasMentorEngagement={thread.hasMentorEngagement ?? undefined}
                  hasPartnerEngagement={thread.hasPartnerEngagement ?? undefined}
                  hasInstitutionEngagement={thread.hasInstitutionEngagement ?? undefined}
                  onReply={() => toast({ title: "Reply", description: "Reply feature coming soon!" })}
                  onQuote={() => toast({ title: "Quote", description: "Quote feature coming soon!" })}
                  onRepost={() => toast({ title: "Repost", description: "Repost feature coming soon!" })}
                  onBookmark={() => toast({ title: "Bookmark", description: "Bookmark feature coming soon!" })}
                  onShare={() => toast({ title: "Share", description: "Share feature coming soon!" })}
                />
              );
            })
          )}
        </div>
      </div>
    </TXPGlassLayout>
  );
}
