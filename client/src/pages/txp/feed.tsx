// TXP Feed - Academic microblogging platform
import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useLocation, useSearch } from "wouter";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Heart, MessageCircle, Send, Hash, Sparkles, Users, TrendingUp, CheckCircle } from "lucide-react";
import { TXPLayout } from "@/components/txp-layout";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Post } from "@shared/schema";

interface ExtendedPost extends Post {
  author?: {
    firstName?: string;
    lastName?: string;
    email?: string;
    profileImageUrl?: string | null;
  };
  userHasLiked?: boolean;
}

interface Reply {
  id: string;
  postId: string;
  authorId: string;
  content: string;
  createdAt: Date;
  author?: {
    firstName?: string;
    lastName?: string;
    email?: string;
    profileImageUrl?: string | null;
  };
}

export default function TXPFeed() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const searchString = useSearch();
  const [postContent, setPostContent] = useState("");
  const [hashtags, setHashtags] = useState("");
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [viewingReplies, setViewingReplies] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [isSharing, setIsSharing] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Handle pre-populated message from URL (for sharing from LXP/EXP)
  useEffect(() => {
    const params = new URLSearchParams(searchString);
    const share = params.get("share");
    const message = params.get("message");
    const hashtagsParam = params.get("hashtags");

    if (share === "true" && message) {
      setPostContent(decodeURIComponent(message));
      if (hashtagsParam) {
        setHashtags(decodeURIComponent(hashtagsParam));
      }
      setIsSharing(true);
      
      // Clear URL params after loading
      setLocation("/txp/feed", { replace: true });
      
      // Focus on textarea and scroll to it
      setTimeout(() => {
        textareaRef.current?.focus();
        textareaRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 100);
      
      toast({
        title: "Ready to share!",
        description: "Your message is ready. Edit it if needed and click Post.",
      });
    }
  }, [searchString, setLocation, toast]);

  const { data: posts = [], isLoading } = useQuery<ExtendedPost[]>({
    queryKey: ["/api/posts"],
  });

  // Fetch following list for filtering
  const { data: followingList = [], isLoading: isLoadingFollowing, refetch: refetchFollowing } = useQuery<{ id: string; followingId: string; user: { id: string } }[]>({
    queryKey: ["/api/users", user?.id, "following"],
    enabled: !!user?.id,
  });

  // Refetch following list when switching to Following tab
  useEffect(() => {
    if (activeTab === "following" && user?.id) {
      refetchFollowing();
    }
  }, [activeTab, user?.id, refetchFollowing]);

  const createPostMutation = useMutation({
    mutationFn: async (data: { content: string; hashtags?: string[] }) => {
      await apiRequest("POST", "/api/posts", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      setPostContent("");
      setHashtags("");
      setIsSharing(false);
      toast({
        title: "Posted!",
        description: isSharing ? "Your achievement has been shared!" : "Your post has been published",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const likeMutation = useMutation({
    mutationFn: async ({ postId, userHasLiked }: { postId: string; userHasLiked: boolean }) => {
      if (userHasLiked) {
        await apiRequest("DELETE", `/api/posts/${postId}/like`, {});
      } else {
        await apiRequest("POST", `/api/posts/${postId}/like`, {});
      }
    },
    onMutate: async ({ postId, userHasLiked }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["/api/posts"] });
      
      // Snapshot previous value
      const previousPosts = queryClient.getQueryData<ExtendedPost[]>(["/api/posts"]);
      
      // Optimistically update cache
      queryClient.setQueryData<ExtendedPost[]>(["/api/posts"], (old) => {
        if (!old) return old;
        return old.map(post => {
          if (post.id === postId) {
            const newLikesCount = Math.max(0, (post.likesCount || 0) + (userHasLiked ? -1 : 1));
            return {
              ...post,
              likesCount: newLikesCount,
              userHasLiked: !userHasLiked,
            };
          }
          return post;
        });
      });
      
      return { previousPosts };
    },
    onError: (error: Error, variables, context) => {
      // Rollback on error
      if (context?.previousPosts) {
        queryClient.setQueryData(["/api/posts"], context.previousPosts);
      }
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
    onSettled: () => {
      // Always refetch after mutation to ensure consistency
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
    },
  });

  const replyMutation = useMutation({
    mutationFn: async ({ postId, content }: { postId: string; content: string }) => {
      await apiRequest("POST", `/api/posts/${postId}/replies`, { content });
    },
    onSuccess: (_, variables) => {
      // Invalidate both posts and the specific replies query
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/posts", variables.postId, "replies"] });
      setReplyingTo(null);
      setReplyContent("");
      toast({
        title: "Reply posted!",
        description: "Your reply has been published",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmitPost = () => {
    if (!postContent.trim()) return;
    
    const hashtagArray = hashtags
      .split(",")
      .map(h => h.trim())
      .filter(h => h.length > 0);

    createPostMutation.mutate({
      content: postContent,
      hashtags: hashtagArray.length > 0 ? hashtagArray : undefined,
    });
  };

  const handleLike = (postId: string, userHasLiked: boolean) => {
    likeMutation.mutate({ postId, userHasLiked });
  };

  const handleReply = (postId: string) => {
    if (!replyContent.trim()) return;
    replyMutation.mutate({ postId, content: replyContent });
  };

  const toggleReplies = (postId: string) => {
    setViewingReplies(viewingReplies === postId ? null : postId);
  };

  // Reply display component
  const RepliesSection = ({ postId }: { postId: string }) => {
    const { data: replies = [] } = useQuery<Reply[]>({
      queryKey: ["/api/posts", postId, "replies"],
      queryFn: async () => {
        const response = await fetch(`/api/posts/${postId}/replies`);
        if (!response.ok) throw new Error("Failed to fetch replies");
        return response.json();
      },
      enabled: viewingReplies === postId,
    });

    if (viewingReplies !== postId) return null;

    return (
      <div className="mt-4 space-y-3 pl-4 border-l-2 border-muted" data-testid={`replies-${postId}`}>
        {replies.length === 0 ? (
          <p className="text-sm text-muted-foreground py-2">No replies yet.</p>
        ) : (
          replies.map(reply => (
            <div key={reply.id} className="flex gap-3" data-testid={`reply-${reply.id}`}>
              <Avatar className="w-8 h-8 flex-shrink-0">
                <AvatarImage src={reply.author?.profileImageUrl || undefined} />
                <AvatarFallback className="text-xs">
                  {reply.author?.firstName?.[0] || reply.author?.email?.[0] || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-semibold">
                    {reply.author?.firstName && reply.author?.lastName
                      ? `${reply.author.firstName} ${reply.author.lastName}`
                      : reply.author?.email || "User"}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(reply.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-sm text-foreground">{reply.content}</p>
              </div>
            </div>
          ))
        )}
      </div>
    );
  };

  // Filter posts based on active tab
  const filteredPosts = posts.filter(post => {
    if (activeTab === "mine") {
      return post.authorId === user?.id;
    }
    if (activeTab === "following") {
      // Get list of user IDs we're following
      const followingIds = followingList.map(f => f.user?.id || f.followingId).filter(Boolean);
      // Show posts only from users we're following
      return followingIds.includes(post.authorId);
    }
    // "all" tab shows all posts
    return true;
  });

  return (
    <TXPLayout>
      <div className="space-y-6">
        {/* Page Title */}
        <div>
          <h2 className="text-3xl font-bold">Feed</h2>
          <p className="text-muted-foreground mt-1">
            Share insights, ask questions, and engage with the community
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Feed Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Post Composer */}
            <Card className={isSharing ? "ring-2 ring-primary" : ""}>
              <CardHeader>
                {isSharing && (
                  <div className="flex items-center gap-2 mb-3 text-sm text-primary">
                    <CheckCircle className="w-4 h-4" />
                    <span>Sharing from LXP - Edit your message below</span>
                  </div>
                )}
                <div className="flex items-start gap-4">
                  <Avatar>
                    <AvatarImage src={user?.profileImageUrl || undefined} />
                    <AvatarFallback>{user?.firstName?.[0] || user?.email?.[0] || "U"}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 space-y-3">
                    <Textarea
                      ref={textareaRef}
                      placeholder="What's on your mind? Share insights, ask questions, or start a discussion..."
                      value={postContent}
                      onChange={(e) => setPostContent(e.target.value)}
                      className="min-h-24 resize-none"
                      data-testid="input-post-content"
                    />
                    <Input
                      placeholder="Add hashtags (comma-separated): e.g., ai, blockchain, fintech"
                      value={hashtags}
                      onChange={(e) => setHashtags(e.target.value)}
                      data-testid="input-post-hashtags"
                    />
                    <div className="flex justify-end">
                      <Button
                        onClick={handleSubmitPost}
                        disabled={!postContent.trim() || createPostMutation.isPending}
                        data-testid="button-submit-post"
                      >
                        <Send className="w-4 h-4 mr-2" />
                        {createPostMutation.isPending ? "Posting..." : "Post"}
                      </Button>
                    </div>
                  </div>
                </div>
              </CardHeader>
            </Card>

            {/* Feed Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="all" data-testid="tab-all-posts">
                  <Sparkles className="w-4 h-4 mr-2" />
                  All Posts
                </TabsTrigger>
                <TabsTrigger value="following" data-testid="tab-following">
                  <Users className="w-4 h-4 mr-2" />
                  Following
                </TabsTrigger>
                <TabsTrigger value="mine" data-testid="tab-my-posts">
                  My Posts
                </TabsTrigger>
              </TabsList>

              <TabsContent value={activeTab} className="mt-6">
                {/* Posts Feed */}
                {(isLoading || (activeTab === "following" && isLoadingFollowing)) ? (
                  <div className="text-center py-12 text-muted-foreground">Loading feed...</div>
                ) : filteredPosts.length === 0 ? (
                  <Card>
                    <CardContent className="py-12 text-center">
                      <Sparkles className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                      <p className="text-muted-foreground">
                        {activeTab === "mine" 
                          ? "You haven't posted anything yet. Share your first thought!" 
                          : activeTab === "following"
                          ? "No posts from people you follow yet. Try following someone!"
                          : "No posts yet. Be the first to share something!"}
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-4">
                    {filteredPosts.map(post => (
              <Card key={post.id} className="hover-elevate" data-testid={`card-post-${post.id}`}>
                <CardContent className="p-6">
                  <div className="flex gap-4">
                    <Avatar className="flex-shrink-0">
                      <AvatarImage src={post.author?.profileImageUrl || undefined} />
                      <AvatarFallback>
                        {post.author?.firstName?.[0] || post.author?.email?.[0] || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <div className="font-semibold">
                            {post.author?.firstName && post.author?.lastName
                              ? `${post.author.firstName} ${post.author.lastName}`
                              : post.author?.email || "User"}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {new Date(post.createdAt!).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      
                      <p className="text-foreground mb-3 whitespace-pre-wrap">{post.content}</p>
                      
                      {post.hashtags && (() => {
                        try {
                          const tags = typeof post.hashtags === 'string' ? JSON.parse(post.hashtags) : post.hashtags;
                          return Array.isArray(tags) && tags.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-3">
                              {tags.map((tag: string, idx: number) => (
                                <Badge key={idx} variant="secondary" className="text-xs">
                                  <Hash className="w-3 h-3 mr-1" />
                                  {tag}
                                </Badge>
                              ))}
                            </div>
                          );
                        } catch {
                          return null;
                        }
                      })()}
                      
                      <div className="flex items-center gap-6 text-muted-foreground">
                        <button 
                          className={`flex items-center gap-1 hover:text-destructive transition-colors ${
                            post.userHasLiked ? 'text-destructive' : ''
                          }`}
                          onClick={() => handleLike(post.id, post.userHasLiked || false)}
                          data-testid={`button-like-post-${post.id}`}
                        >
                          <Heart className={`w-4 h-4 ${post.userHasLiked ? 'fill-current' : ''}`} />
                          <span className="text-sm" data-testid={`count-likes-${post.id}`}>
                            {post.likesCount || 0}
                          </span>
                        </button>
                        <button 
                          className="flex items-center gap-1 hover:text-primary transition-colors" 
                          onClick={() => setReplyingTo(replyingTo === post.id ? null : post.id)}
                          data-testid={`button-reply-post-${post.id}`}
                        >
                          <MessageCircle className="w-4 h-4" />
                          <span className="text-sm" data-testid={`count-replies-${post.id}`}>
                            {post.repliesCount || 0}
                          </span>
                        </button>
                      </div>

                      {/* Reply Form */}
                      {replyingTo === post.id && (
                        <div className="mt-4 flex gap-2">
                          <Textarea
                            placeholder="Write your reply..."
                            value={replyContent}
                            onChange={(e) => setReplyContent(e.target.value)}
                            className="min-h-20 resize-none"
                            data-testid={`input-reply-${post.id}`}
                          />
                          <div className="flex flex-col gap-2">
                            <Button
                              size="sm"
                              onClick={() => handleReply(post.id)}
                              disabled={!replyContent.trim() || replyMutation.isPending}
                              data-testid={`button-submit-reply-${post.id}`}
                            >
                              <Send className="w-3 h-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                setReplyingTo(null);
                                setReplyContent("");
                              }}
                              data-testid={`button-cancel-reply-${post.id}`}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      )}

                      {/* Show Replies Button */}
                      {(post.repliesCount || 0) > 0 && (
                        <button
                          className="mt-3 text-sm text-primary hover:underline"
                          onClick={() => toggleReplies(post.id)}
                          data-testid={`button-toggle-replies-${post.id}`}
                        >
                          {viewingReplies === post.id ? "Hide" : "View"} {post.repliesCount} {post.repliesCount === 1 ? "reply" : "replies"}
                        </button>
                      )}

                      {/* Replies Section */}
                      <RepliesSection postId={post.id} />
                    </div>
                  </div>
                </CardContent>
              </Card>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar - Trending Hashtags */}
          <div className="hidden lg:block space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  <h2 className="font-bold">Trending Topics</h2>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {posts.length > 0 ? (
                  (() => {
                    // Extract and count hashtags
                    const hashtagCounts: Record<string, number> = {};
                    posts.forEach(post => {
                      if (post.hashtags) {
                        try {
                          const tags = typeof post.hashtags === 'string' ? JSON.parse(post.hashtags) : post.hashtags;
                          if (Array.isArray(tags)) {
                            tags.forEach(tag => {
                              hashtagCounts[tag] = (hashtagCounts[tag] || 0) + 1;
                            });
                          }
                        } catch {}
                      }
                    });
                    
                    const topHashtags = Object.entries(hashtagCounts)
                      .sort((a, b) => b[1] - a[1])
                      .slice(0, 10);
                    
                    return topHashtags.length > 0 ? (
                      topHashtags.map(([tag, count]) => (
                        <div key={tag} className="flex items-center justify-between hover-elevate p-2 rounded-md cursor-pointer">
                          <div className="flex items-center gap-2">
                            <Hash className="w-4 h-4 text-muted-foreground" />
                            <span className="text-sm font-medium">{tag}</span>
                          </div>
                          <Badge variant="secondary" className="text-xs">{count}</Badge>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground">No trending topics yet</p>
                    );
                  })()
                ) : (
                  <p className="text-sm text-muted-foreground">No trending topics yet</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </TXPLayout>
  );
}
