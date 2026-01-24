// TXP 3.0 - Thread Exchange Platform Feed with Start Thread + Quick Update
import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useLocation, useSearch } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TXPGlassLayout, ROLE_COLORS, THREAD_TYPE_COLORS } from "@/components/txp-glass-layout";
import { ThreadCard } from "@/components/thread-card";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Loader2, X, Plus, MessageSquarePlus, Zap, Link2, Mic, ChevronDown } from "lucide-react";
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
  quickUpdates?: ExtendedThread[];
}

type ThreadType = "question" | "insight" | "research_note" | "project_update" | "announcement";
type VisibilityScope = "public" | "institution_only" | "mentor_only" | "community";

export default function TXPGlassFeed() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const searchString = useSearch();
  
  // Start Thread Modal State
  const [showStartThreadModal, setShowStartThreadModal] = useState(false);
  const [threadTitle, setThreadTitle] = useState("");
  const [threadContent, setThreadContent] = useState("");
  const [selectedType, setSelectedType] = useState<ThreadType>("insight");
  const [topicTags, setTopicTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState("");
  const [allowReferences, setAllowReferences] = useState(true);
  const [allowRecordings, setAllowRecordings] = useState(false);
  const [visibilityScope, setVisibilityScope] = useState<VisibilityScope>("public");
  
  // Quick Update State
  const [quickUpdateContent, setQuickUpdateContent] = useState("");
  const [selectedThreadId, setSelectedThreadId] = useState<string>("");
  const [showQuickUpdateThreadSelect, setShowQuickUpdateThreadSelect] = useState(false);

  // Check for compose param in URL
  useEffect(() => {
    const params = new URLSearchParams(searchString);
    if (params.get("compose") === "true") {
      setShowStartThreadModal(true);
      setLocation("/txp/feed", { replace: true });
    }
  }, [searchString, setLocation]);

  // Fetch all threads (isThread = true)
  const { data: threads = [], isLoading } = useQuery<ExtendedThread[]>({
    queryKey: ["/api/txp/threads"],
  });

  // Fetch user's threads for Quick Update dropdown
  const { data: userThreads = [] } = useQuery<ExtendedThread[]>({
    queryKey: ["/api/txp/my-threads"],
  });

  // Create Thread mutation
  const createThreadMutation = useMutation({
    mutationFn: async (data: { 
      title: string;
      content: string;
      threadType: ThreadType;
      topicTags: string[];
      allowReferences: boolean;
      allowRecordings: boolean;
      visibilityScope: VisibilityScope;
    }) => {
      const response = await apiRequest("POST", "/api/txp/threads", {
        threadTitle: data.title,
        content: data.content,
        threadType: data.threadType,
        topicTags: JSON.stringify(data.topicTags),
        hashtags: data.topicTags.map(t => t.replace(/\s+/g, '')),
        isThread: true,
        allowReferences: data.allowReferences,
        allowRecordings: data.allowRecordings,
        visibilityScope: data.visibilityScope,
        visibility: "public",
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/txp/threads"] });
      queryClient.invalidateQueries({ queryKey: ["/api/txp/my-threads"] });
      resetThreadForm();
      setShowStartThreadModal(false);
      toast({
        title: "Thread created!",
        description: "Your thread is now live. Add updates to keep the conversation going.",
      });
    },
    onError: () => {
      toast({
        title: "Failed to create thread",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Quick Update mutation
  const createQuickUpdateMutation = useMutation({
    mutationFn: async (data: { content: string; parentThreadId: string }) => {
      const response = await apiRequest("POST", "/api/txp/quick-update", {
        content: data.content,
        parentThreadId: data.parentThreadId,
        isThread: false,
        visibility: "public",
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/txp/threads"] });
      setQuickUpdateContent("");
      setSelectedThreadId("");
      toast({
        title: "Update posted!",
        description: "Your quick update has been added to the thread.",
      });
    },
    onError: () => {
      toast({
        title: "Failed to post update",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    },
  });

  const resetThreadForm = () => {
    setThreadTitle("");
    setThreadContent("");
    setSelectedType("insight");
    setTopicTags([]);
    setNewTag("");
    setAllowReferences(true);
    setAllowRecordings(false);
    setVisibilityScope("public");
  };

  const handleCreateThread = () => {
    if (!threadTitle.trim() || !threadContent.trim()) {
      toast({
        title: "Missing information",
        description: "Please provide both a title and content for your thread.",
        variant: "destructive",
      });
      return;
    }
    createThreadMutation.mutate({
      title: threadTitle,
      content: threadContent,
      threadType: selectedType,
      topicTags,
      allowReferences,
      allowRecordings,
      visibilityScope,
    });
  };

  const handleQuickUpdate = () => {
    if (!quickUpdateContent.trim()) {
      toast({
        title: "Empty update",
        description: "Please write something for your quick update.",
        variant: "destructive",
      });
      return;
    }
    if (!selectedThreadId) {
      toast({
        title: "Select a thread",
        description: "Please select which thread to post your update to.",
        variant: "destructive",
      });
      return;
    }
    createQuickUpdateMutation.mutate({
      content: quickUpdateContent,
      parentThreadId: selectedThreadId,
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
    { value: "announcement", label: "Webinar" },
  ] as const;

  const visibilityOptions = [
    { value: "public", label: "Public" },
    { value: "institution_only", label: "Institution Only" },
    { value: "mentor_only", label: "Mentor Only" },
    { value: "community", label: "Community" },
  ] as const;

  // Get suggested/recent threads for Quick Update
  const suggestedThreads = userThreads.length > 0 ? userThreads : threads.filter(t => t.isThread).slice(0, 5);

  return (
    <TXPGlassLayout showFilters={true}>
      <div className="max-w-2xl mx-auto">
        {/* Page Header with CTAs */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Feed</h1>
            <p className="text-white/60">
              Threads (topic containers) + Quick Updates (micro-posts inside threads)
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setShowQuickUpdateThreadSelect(!showQuickUpdateThreadSelect)}
              data-testid="button-quick-update"
            >
              <Zap className="w-4 h-4 mr-2" />
              Quick Update
            </Button>
            <Button
              onClick={() => setShowStartThreadModal(true)}
              data-testid="button-start-thread"
            >
              <MessageSquarePlus className="w-4 h-4 mr-2" />
              Start Thread
            </Button>
          </div>
        </div>

        {/* Quick Update Composer */}
        {showQuickUpdateThreadSelect && (
          <div className="glass-card rounded-2xl p-5 mb-6">
            <h3 className="font-bold text-white mb-2">Quick Update</h3>
            <p className="text-white/50 text-sm mb-4">
              Post a short update into a thread (keeps the feed organized).
            </p>
            
            {/* Thread Selector */}
            <div className="mb-4">
              <Label className="text-white/70 text-sm mb-2 block">Post to:</Label>
              <Select value={selectedThreadId} onValueChange={setSelectedThreadId}>
                <SelectTrigger className="bg-white/5 border-white/10 text-white" data-testid="select-thread">
                  <SelectValue placeholder="Select a thread..." />
                </SelectTrigger>
                <SelectContent>
                  {suggestedThreads.length > 0 ? (
                    suggestedThreads.map((thread) => (
                      <SelectItem key={thread.id} value={thread.id}>
                        {thread.threadTitle || thread.content.slice(0, 50)}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="none" disabled>No threads available</SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
            
            {/* Quick Update Input */}
            <div className="flex gap-3">
              <Input
                placeholder="Write a short update..."
                value={quickUpdateContent}
                onChange={(e) => setQuickUpdateContent(e.target.value)}
                className="flex-1 bg-white/5 border-white/10 text-white placeholder:text-white/40"
                data-testid="input-quick-update"
              />
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="icon"
                  title="Add Reference"
                  data-testid="button-add-ref"
                >
                  <Link2 className="w-4 h-4" />
                </Button>
                <Button
                  onClick={handleQuickUpdate}
                  disabled={!quickUpdateContent.trim() || !selectedThreadId || createQuickUpdateMutation.isPending}
                  data-testid="button-post-update"
                >
                  {createQuickUpdateMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Post"}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Your Threads Sidebar (Left side - shown in layout) */}
        
        {/* Thread Feed */}
        <div className="space-y-4">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-white/50" />
            </div>
          ) : threads.length === 0 ? (
            <div className="glass-card rounded-2xl p-8 text-center">
              <MessageSquarePlus className="w-12 h-12 mx-auto text-white/30 mb-4" />
              <p className="text-white/60 mb-4">No threads yet. Start a conversation!</p>
              <Button onClick={() => setShowStartThreadModal(true)}>
                Start Thread
              </Button>
            </div>
          ) : (
            threads.map((thread) => {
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
                  title={thread.threadTitle || undefined}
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
                  isThread={thread.isThread ?? false}
                  quickUpdatesCount={thread.quickUpdates?.length || 0}
                  onReply={() => {
                    setSelectedThreadId(thread.id);
                    setShowQuickUpdateThreadSelect(true);
                  }}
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

      {/* Start Thread Modal */}
      <Dialog open={showStartThreadModal} onOpenChange={setShowStartThreadModal}>
        <DialogContent className="max-w-lg bg-[#0a0a12] border-white/10 text-white">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Start a Thread</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 mt-4">
            {/* Title */}
            <div>
              <Label className="text-white/70 mb-2 block">1) Title (required)</Label>
              <Input
                placeholder="Thread title..."
                value={threadTitle}
                onChange={(e) => setThreadTitle(e.target.value)}
                className="bg-white/5 border-white/10 text-white placeholder:text-white/40"
                data-testid="input-thread-title"
              />
            </div>

            {/* Thread Type */}
            <div>
              <Label className="text-white/70 mb-2 block">2) Type (required)</Label>
              <div className="flex flex-wrap gap-2">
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
            </div>

            {/* Tags */}
            <div>
              <Label className="text-white/70 mb-2 block">3) Tags (optional)</Label>
              <div className="flex flex-wrap gap-2 mb-2">
                {topicTags.map((tag) => (
                  <Badge 
                    key={tag}
                    variant="outline"
                    className="bg-white/10 border-white/20 text-white/80 gap-1"
                  >
                    {tag}
                    <button onClick={() => removeTopicTag(tag)} className="ml-1">
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder="Add tag..."
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTopicTag())}
                  className="flex-1 bg-white/5 border-white/10 text-white placeholder:text-white/40"
                />
                <Button variant="outline" size="icon" onClick={addTopicTag}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Evidence */}
            <div>
              <Label className="text-white/70 mb-2 block">4) Evidence (optional)</Label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <Switch 
                    checked={allowReferences} 
                    onCheckedChange={setAllowReferences}
                    data-testid="switch-allow-references"
                  />
                  <span className="text-sm text-white/70">Allow references</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <Switch 
                    checked={allowRecordings} 
                    onCheckedChange={setAllowRecordings}
                    data-testid="switch-allow-recordings"
                  />
                  <span className="text-sm text-white/70">Allow recordings</span>
                </label>
              </div>
            </div>

            {/* Visibility */}
            <div>
              <Label className="text-white/70 mb-2 block">5) Visibility</Label>
              <Select value={visibilityScope} onValueChange={(v) => setVisibilityScope(v as VisibilityScope)}>
                <SelectTrigger className="bg-white/5 border-white/10 text-white" data-testid="select-visibility">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {visibilityOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Content */}
            <div>
              <Label className="text-white/70 mb-2 block">Content</Label>
              <Textarea
                placeholder="Write the first post for your thread..."
                value={threadContent}
                onChange={(e) => setThreadContent(e.target.value)}
                className="min-h-24 bg-white/5 border-white/10 text-white placeholder:text-white/40 resize-none"
                data-testid="input-thread-content"
              />
            </div>

            {/* Create Button */}
            <Button
              onClick={handleCreateThread}
              disabled={!threadTitle.trim() || !threadContent.trim() || createThreadMutation.isPending}
              className="w-full"
              data-testid="button-create-thread"
            >
              {createThreadMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </TXPGlassLayout>
  );
}
