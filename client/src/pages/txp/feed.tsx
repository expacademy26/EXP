// TXP Feed - Academic microblogging platform
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Link } from "wouter";
import { ArrowLeft, Heart, MessageCircle, Send, Hash, Sparkles } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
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

export default function TXPFeed() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [postContent, setPostContent] = useState("");
  const [hashtags, setHashtags] = useState("");
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState("");

  const { data: posts = [], isLoading } = useQuery<ExtendedPost[]>({
    queryKey: ["/api/posts"],
  });

  const createPostMutation = useMutation({
    mutationFn: async (data: { content: string; hashtags?: string[] }) => {
      await apiRequest("POST", "/api/posts", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      setPostContent("");
      setHashtags("");
      toast({
        title: "Posted!",
        description: "Your post has been published",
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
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

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">TXP Feed</h1>
              <p className="text-sm text-muted-foreground">Academic microblogging community</p>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 max-w-3xl">
        {/* Post Composer */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-start gap-4">
              <Avatar>
                <AvatarImage src={user?.profileImageUrl || undefined} />
                <AvatarFallback>{user?.firstName?.[0] || user?.email?.[0] || "U"}</AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-3">
                <Textarea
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

        {/* Posts Feed */}
        {isLoading ? (
          <div className="text-center py-12 text-muted-foreground">Loading feed...</div>
        ) : posts.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Sparkles className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No posts yet. Be the first to share something!</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {posts.map(post => (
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
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
