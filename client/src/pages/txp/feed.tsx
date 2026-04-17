// TXP 2.0 Feed - Gen-Z Academic Microblogging Platform
import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useLocation, useSearch, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { TXPMediaUpload, type MediaItem } from "@/components/txp-media-upload";
import { 
  Heart, 
  MessageCircle, 
  Repeat2, 
  Bookmark, 
  Share, 
  MoreHorizontal,
  Image as ImageIcon,
  Film,
  Smile,
  MapPin,
  CheckCircle,
  Globe,
  Users,
  Lock,
  GraduationCap,
  X,
  Play,
  Megaphone
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TXPLayout } from "@/components/txp-layout";
import { SempiBar } from "@/components/sempi-bar";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Post, PostMedia } from "@shared/schema";

interface ExtendedPost extends Post {
  author?: {
    id: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    profileImageUrl?: string | null;
    role?: string;
    institution?: string;
    company?: string;
    headline?: string;
    learnerType?: string;
    educatorType?: string;
    industryProfType?: string;
    academicInstitutionType?: string;
    industryPartnerType?: string;
  };
  userHasLiked?: boolean;
  userHasBookmarked?: boolean;
  userHasReposted?: boolean;
  media?: PostMedia[];
  community?: {
    id: string;
    name: string;
    slug: string;
  };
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

type FeedTab = "for-you" | "following" | "communities";
type PostVisibility = "public" | "followers" | "university";

// Compact local word list for real-time client-side warning (learner role only).
// This is intentionally a short list of obvious cases — the AI does the real judgment.
const FOUL_WORD_LIST = [
  "fuck", "shit", "ass", "bitch", "cunt", "dick", "pussy", "bastard", "damn",
  "hell", "piss", "crap", "slut", "whore", "nigger", "faggot", "retard",
  "idiot", "moron", "stupid", "kill yourself", "kys",
];
type PostAudience = "everyone" | "students" | "educators" | "mentors" | "partners" | "institution";

// SEMPI audience config
const AUDIENCE_CONFIG: Record<PostAudience, { label: string; description: string; sempiKey: string; color: string; bgClass: string; textClass: string; borderClass: string }> = {
  everyone:    { label: "Everyone",           description: "Visible to all platform members",          sempiKey: "All",  color: "#6b7280", bgClass: "bg-muted",                      textClass: "text-muted-foreground",  borderClass: "border-border" },
  students:    { label: "Students (S)",       description: "Learners on the platform",                 sempiKey: "S",    color: "#3b82f6", bgClass: "bg-blue-100 dark:bg-blue-950",  textClass: "text-blue-700 dark:text-blue-300",   borderClass: "border-blue-300 dark:border-blue-700" },
  educators:   { label: "Educators (E)",      description: "Certified educators and teachers",         sempiKey: "E",    color: "#8b5cf6", bgClass: "bg-violet-100 dark:bg-violet-950", textClass: "text-violet-700 dark:text-violet-300", borderClass: "border-violet-300 dark:border-violet-700" },
  mentors:     { label: "Mentors (M)",        description: "Industry professionals and mentors",       sempiKey: "M",    color: "#10b981", bgClass: "bg-emerald-100 dark:bg-emerald-950", textClass: "text-emerald-700 dark:text-emerald-300", borderClass: "border-emerald-300 dark:border-emerald-700" },
  partners:    { label: "Partners (P)",       description: "Industry partners and organisations",      sempiKey: "P",    color: "#f59e0b", bgClass: "bg-amber-100 dark:bg-amber-950", textClass: "text-amber-700 dark:text-amber-300", borderClass: "border-amber-300 dark:border-amber-700" },
  institution: { label: "Institutions (I)",   description: "Academic institutions and universities",   sempiKey: "I",    color: "#14b8a6", bgClass: "bg-teal-100 dark:bg-teal-950",  textClass: "text-teal-700 dark:text-teal-300",   borderClass: "border-teal-300 dark:border-teal-700" },
};

// Role badge config for author display in posts
const TXP_ROLE_BADGES: Record<string, { label: string; color: string }> = {
  learner:               { label: "Learner",               color: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300" },
  educator:              { label: "Educator",              color: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300" },
  industry_professional: { label: "Industry Pro",          color: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300" },
  academic_institution:  { label: "Institution",           color: "bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300" },
  industry_partner:      { label: "Partner",               color: "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300" },
  exp_admin:             { label: "EXP Admin",             color: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300" },
};

const TXP_SUBROLE_MAP: Record<string, string> = {
  school_student: "School Student", college_student: "College Student",
  fresh_graduate: "Fresh Graduate", career_switcher: "Career Switcher",
  school_teacher: "School Teacher", college_professor: "Professor",
  lecturer: "Lecturer", researcher: "Researcher", alumni_educator: "Alumni Educator",
  industry_expert: "Industry Expert", working_professional: "Professional",
  freelancer_consultant: "Freelancer", mentor: "Mentor",
  university_admin: "University Admin", department_head: "Dept Head",
  faculty_lead: "Faculty Lead", research_lead: "Research Lead",
  accreditation_officer: "Accreditation", industry_liaison: "Liaison",
  hr_recruiter: "HR Recruiter", talent_manager: "Talent Mgr",
  learning_development: "L&D", csr_lead: "CSR", operations_manager: "Ops Mgr", project_sponsor: "Sponsor",
};

function getAuthorSubRole(author: { learnerType?: string; educatorType?: string; industryProfType?: string; academicInstitutionType?: string; industryPartnerType?: string }): string | null {
  const key = author.learnerType || author.educatorType || author.industryProfType || author.academicInstitutionType || author.industryPartnerType;
  return key ? (TXP_SUBROLE_MAP[key] ?? null) : null;
}

// Per-role SEMPI permission matrix
function getSempiAudienceOptions(role?: string | null, isPremium?: boolean, isVerified?: boolean): {
  audience: PostAudience;
  allowed: boolean;
  gate?: "premium" | "verify";
}[] {
  const all: PostAudience[] = ["everyone", "students", "educators", "mentors", "partners", "institution"];
  if (!role) return all.map(a => ({ audience: a, allowed: true }));
  
  type PermSet = { free: PostAudience[]; verifiedFree: PostAudience[]; premium: PostAudience[] };
  const matrix: Record<string, PermSet> = {
    learner:              { free: ["students"], verifiedFree: ["educators", "institution"], premium: ["mentors", "partners", "everyone"] },
    educator:             { free: ["educators"], verifiedFree: ["students", "institution", "mentors"], premium: ["partners", "everyone"] },
    industry_professional:{ free: ["mentors"], verifiedFree: ["educators"], premium: ["students", "partners", "everyone"] },
    academic_institution: { free: ["institution"], verifiedFree: ["educators"], premium: ["students", "partners", "everyone"] },
    industry_partner:     { free: ["partners"], verifiedFree: ["mentors"], premium: ["students", "institution", "everyone"] },
  };
  const perms = matrix[role] ?? { free: all, verifiedFree: [], premium: [] };

  return all.map((audience) => {
    if (perms.free.includes(audience)) return { audience, allowed: true };
    if (perms.verifiedFree.includes(audience)) {
      return isVerified ? { audience, allowed: true } : { audience, allowed: false, gate: "verify" as const };
    }
    if (perms.premium.includes(audience)) {
      if (!isPremium) return { audience, allowed: false, gate: "premium" as const };
      if (!isVerified) return { audience, allowed: false, gate: "verify" as const };
      return { audience, allowed: true };
    }
    return { audience, allowed: false, gate: "premium" as const };
  });
}

export default function TXPFeed() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const searchString = useSearch();
  const [postContent, setPostContent] = useState("");
  const [postMedia, setPostMedia] = useState<MediaItem[]>([]);
  const [postVisibility, setPostVisibility] = useState<PostVisibility>("public");
  const [postTargetAudience, setPostTargetAudience] = useState<PostAudience>("everyone");
  const [isEducatorAnnouncement, setIsEducatorAnnouncement] = useState(false);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [viewingReplies, setViewingReplies] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState("");
  const [activeTab, setActiveTab] = useState<FeedTab>("for-you");
  const [isSharing, setIsSharing] = useState(false);
  const [isComposerExpanded, setIsComposerExpanded] = useState(false);
  const [complianceError, setComplianceError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  const isLearner = user?.role === "learner";
  const isEducator = user?.role === "educator";

  // Handle pre-populated message from URL (for sharing from LXP/EXP)
  useEffect(() => {
    const params = new URLSearchParams(searchString);
    const share = params.get("share");
    const message = params.get("message");
    const compose = params.get("compose");

    if (share === "true" && message) {
      setPostContent(decodeURIComponent(message));
      setIsSharing(true);
      setIsComposerExpanded(true);
      setLocation("/txp/feed", { replace: true });
      
      setTimeout(() => {
        textareaRef.current?.focus();
      }, 100);
      
      toast({
        title: "Ready to share!",
        description: "Your message is ready. Edit it if needed and click Post.",
      });
    }

    if (compose === "true") {
      setIsComposerExpanded(true);
      setLocation("/txp/feed", { replace: true });
      setTimeout(() => {
        textareaRef.current?.focus();
      }, 100);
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

  // Circle suggestion banner state
  const [circleBannerDismissed, setCircleBannerDismissed] = useState(
    () => typeof window !== "undefined" && localStorage.getItem("txp_circle_banner_dismissed") === "true"
  );

  // Fetch enrolled courses to show circle suggestion
  const { data: enrolledCourses = [] } = useQuery<{ id: string; title: string }[]>({
    queryKey: ["/api/lxp/my-enrolled-courses"],
    enabled: !!user && !circleBannerDismissed,
  });

  const { data: circlesData } = useQuery<{ myCircles: { courseId: string }[]; allCircles: { courseId: string; memberCount: number; maxMembers: number; id: string; name: string }[] }>({
    queryKey: ["/api/circles"],
    enabled: !!user && !circleBannerDismissed && enrolledCourses.length > 0,
  });

  // Find a course with an open circle the user isn't in
  const circleSuggestion = (() => {
    if (circleBannerDismissed || !circlesData || !enrolledCourses.length) return null;
    const myCircleCourseIds = new Set((circlesData.myCircles || []).map(c => c.courseId).filter(Boolean));
    for (const course of enrolledCourses) {
      if (myCircleCourseIds.has(course.id)) continue;
      const openCircle = (circlesData.allCircles || []).find(
        c => c.courseId === course.id && (c.memberCount || 0) < (c.maxMembers || 10)
      );
      if (openCircle) return { course, circle: openCircle };
    }
    return null;
  })();

  const dismissCircleBanner = () => {
    setCircleBannerDismissed(true);
    localStorage.setItem("txp_circle_banner_dismissed", "true");
  };

  const createPostMutation = useMutation({
    mutationFn: async (data: { 
      content: string; 
      hashtags?: string[]; 
      media?: Array<{ type: string; url: string; width?: number; height?: number; duration?: number }>;
      visibility?: PostVisibility;
      targetAudience?: PostAudience;
      isEducatorAnnouncement?: boolean;
      restrictedToUniversity?: string;
    }) => {
      await apiRequest("POST", "/api/posts", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      setPostContent("");
      setPostMedia([]);
      setPostVisibility("public");
      setIsEducatorAnnouncement(false);
      setIsSharing(false);
      setIsComposerExpanded(false);
      setComplianceError(null);
      toast({
        title: "Posted!",
        description: isSharing ? "Your achievement has been shared!" : "Your post is live",
      });
    },
    onError: (error: Error) => {
      const msg: string = error?.message || "";
      // apiRequest throws "422: <json body>" — parse and show inline
      if (msg.startsWith("422:")) {
        const REASON_LABELS: Record<string, string> = {
          profanity: "Your post contains language that isn't allowed on this platform.",
          sexual_content: "Your post contains sexual content which isn't permitted here.",
          hate_speech: "Your post contains hate speech or discriminatory language.",
          harassment: "Your post contains harassment or personal attacks.",
          violence: "Your post contains threats or violent content.",
          spam: "Your post doesn't appear to be related to education or career topics.",
        };
        try {
          const jsonStr = msg.slice(4).trim();
          const body = JSON.parse(jsonStr);
          const friendlyReason = body.reason ? (REASON_LABELS[body.reason] || null) : null;
          setComplianceError(
            friendlyReason || body.message ||
            "Your post contains content that isn't appropriate for this platform. Please review and repost.",
          );
        } catch {
          setComplianceError(
            "Your post contains content that isn't appropriate for this platform. Please review and repost.",
          );
        }
        return; // Don't clear draft, don't toast
      }
      toast({
        title: "Error posting",
        description: msg || "Something went wrong. Please try again.",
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
      await queryClient.cancelQueries({ queryKey: ["/api/posts"] });
      const previousPosts = queryClient.getQueryData<ExtendedPost[]>(["/api/posts"]);
      
      queryClient.setQueryData<ExtendedPost[]>(["/api/posts"], (old) => {
        if (!old) return old;
        return old.map(post => {
          if (post.id === postId) {
            return {
              ...post,
              likesCount: Math.max(0, (post.likesCount || 0) + (userHasLiked ? -1 : 1)),
              userHasLiked: !userHasLiked,
            };
          }
          return post;
        });
      });
      
      return { previousPosts };
    },
    onError: (error: Error, variables, context) => {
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
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
    },
  });

  const replyMutation = useMutation({
    mutationFn: async ({ postId, content }: { postId: string; content: string }) => {
      await apiRequest("POST", `/api/posts/${postId}/replies`, { content });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/posts", variables.postId, "replies"] });
      setReplyingTo(null);
      setReplyContent("");
      toast({
        title: "Reply posted!",
        description: "Your reply is now visible",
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

  const submitPost = () => {
    const hashtagMatches = postContent.match(/#\w+/g);
    const hashtags = hashtagMatches?.map(h => h.slice(1)) || [];
    const mediaForSubmission = postMedia.map(m => ({
      type: m.type,
      url: m.url,
      width: m.width,
      height: m.height,
      duration: m.duration,
    }));
    createPostMutation.mutate({
      content: postContent,
      hashtags: hashtags.length > 0 ? hashtags : undefined,
      media: mediaForSubmission.length > 0 ? mediaForSubmission : undefined,
      visibility: postVisibility,
      targetAudience: postTargetAudience,
      isEducatorAnnouncement: isEducator && isEducatorAnnouncement,
      restrictedToUniversity: postVisibility === "university" && user?.institution ? user.institution : undefined,
    });
  };

  const handleSubmitPost = async () => {
    if (!postContent.trim() && postMedia.length === 0) return;
    
    // Check if any media is still uploading
    if (postMedia.some(m => m.isUploading)) {
      toast({
        title: "Please wait",
        description: "Media is still uploading...",
      });
      return;
    }

    setComplianceError(null);
    submitPost();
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

  // Format relative time
  const formatRelativeTime = (date: Date | string) => {
    const now = new Date();
    const then = new Date(date);
    const diffMs = now.getTime() - then.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "now";
    if (diffMins < 60) return `${diffMins}m`;
    if (diffHours < 24) return `${diffHours}h`;
    if (diffDays < 7) return `${diffDays}d`;
    return then.toLocaleDateString("en-US", { month: "short", day: "numeric" });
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
      <div className="mt-4 space-y-4 pl-12" data-testid={`replies-${postId}`}>
        {replies.length === 0 ? (
          <p className="text-sm text-muted-foreground py-2">No replies yet. Be the first!</p>
        ) : (
          replies.map(reply => (
            <div key={reply.id} className="flex gap-3" data-testid={`reply-${reply.id}`}>
              <Avatar className="w-8 h-8">
                <AvatarImage src={reply.author?.profileImageUrl || undefined} />
                <AvatarFallback className="text-xs bg-primary/10">
                  {reply.author?.firstName?.[0] || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold">
                    {reply.author?.firstName} {reply.author?.lastName}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    @{reply.author?.email?.split("@")[0]}
                  </span>
                  <span className="text-xs text-muted-foreground">·</span>
                  <span className="text-xs text-muted-foreground">
                    {formatRelativeTime(reply.createdAt)}
                  </span>
                </div>
                <p className="text-sm mt-1">{reply.content}</p>
              </div>
            </div>
          ))
        )}
      </div>
    );
  };

  // Filter posts based on active tab
  const filteredPosts = posts.filter(post => {
    if (activeTab === "following") {
      const followingIds = followingList.map(f => f.user?.id || f.followingId).filter(Boolean);
      return followingIds.includes(post.authorId);
    }
    if (activeTab === "communities") {
      return post.communityId != null;
    }
    return true;
  });

  // Get user initials
  const getUserInitials = () => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    return user?.email?.[0]?.toUpperCase() || "U";
  };

  return (
    <TXPLayout>
      {/* Feed Header with Tabs */}
      <div className="sticky top-0 bg-background/95 backdrop-blur z-40 border-b lg:top-0 pt-0 lg:pt-0">
        <div className="px-4 py-3">
          <h1 className="text-xl font-bold">Home</h1>
        </div>
        <div className="flex">
          <button
            onClick={() => setActiveTab("for-you")}
            className={`flex-1 py-4 text-center relative font-medium transition-colors hover:bg-muted/50 ${
              activeTab === "for-you" ? "font-bold" : "text-muted-foreground"
            }`}
            data-testid="tab-for-you"
          >
            For you
            {activeTab === "for-you" && (
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-14 h-1 bg-primary rounded-full" />
            )}
          </button>
          <button
            onClick={() => setActiveTab("following")}
            className={`flex-1 py-4 text-center relative font-medium transition-colors hover:bg-muted/50 ${
              activeTab === "following" ? "font-bold" : "text-muted-foreground"
            }`}
            data-testid="tab-following"
          >
            Following
            {activeTab === "following" && (
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-14 h-1 bg-primary rounded-full" />
            )}
          </button>
          <button
            onClick={() => setActiveTab("communities")}
            className={`flex-1 py-4 text-center relative font-medium transition-colors hover:bg-muted/50 ${
              activeTab === "communities" ? "font-bold" : "text-muted-foreground"
            }`}
            data-testid="tab-communities"
          >
            Communities
            {activeTab === "communities" && (
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-14 h-1 bg-primary rounded-full" />
            )}
          </button>
        </div>
      </div>

      {/* Post Composer */}
      <div className={`border-b p-4 ${isSharing ? "bg-primary/5" : ""}`}>
        {isSharing && (
          <div className="flex items-center justify-between mb-3 text-sm text-primary">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              <span>Sharing achievement from EXP</span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => {
                setIsSharing(false);
                setPostContent("");
              }}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        )}
        
        <div className="flex gap-3">
          <Avatar className="w-10 h-10">
            <AvatarImage src={user?.profileImageUrl || undefined} />
            <AvatarFallback className="bg-primary/10 text-primary font-semibold">
              {getUserInitials()}
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1">
            <Textarea
              ref={textareaRef}
              placeholder="What's happening in academia?"
              value={postContent}
              onChange={(e) => setPostContent(e.target.value)}
              onFocus={() => setIsComposerExpanded(true)}
              className={`resize-none border-0 bg-transparent text-lg placeholder:text-muted-foreground/70 focus-visible:ring-0 p-0 ${
                isComposerExpanded ? "min-h-24" : "min-h-12"
              }`}
              data-testid="input-new-post"
            />
            
            {/* Real-time local foul-word warning (learner only, non-blocking) */}
            {isLearner && postContent.length > 0 && (() => {
              const lower = postContent.toLowerCase();
              const hit = FOUL_WORD_LIST.some(w => lower.includes(w));
              return hit ? (
                <p className="text-xs text-amber-600 dark:text-amber-400 mt-1" data-testid="local-word-warning">
                  Some language here may not be allowed on this platform.
                </p>
              ) : null;
            })()}

            {/* Hashtag preview */}
            {postContent.match(/#\w+/g) && (
              <div className="flex flex-wrap gap-1 mt-2">
                {postContent.match(/#\w+/g)?.map((tag, i) => (
                  <Badge key={i} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
            
            {/* Media Upload Preview */}
            {isComposerExpanded && (
              <div className="mt-3">
                <TXPMediaUpload
                  media={postMedia}
                  onMediaChange={setPostMedia}
                  maxFiles={4}
                  disabled={createPostMutation.isPending}
                />
              </div>
            )}

            {isComposerExpanded && (
              <>
                <Separator className="my-3" />
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-1">
                    {/* SEMPI Audience Targeting Dropdown */}
                    {(() => {
                      const audienceOptions = getSempiAudienceOptions(user?.role, user?.isPremium ?? false, user?.isVerified ?? false);
                      const currentConfig = AUDIENCE_CONFIG[postTargetAudience];
                      return (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              className={`rounded-full text-xs gap-1 border ${currentConfig.textClass} ${currentConfig.borderClass}`}
                              data-testid="button-post-audience"
                            >
                              <Users className="w-3 h-3" />
                              {currentConfig.label}
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="start" className="w-72">
                            <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                              Target Audience (SEMPI)
                            </div>
                            {audienceOptions.map(({ audience, allowed, gate }) => {
                              const cfg = AUDIENCE_CONFIG[audience];
                              return (
                                <DropdownMenuItem
                                  key={audience}
                                  data-testid={`audience-${audience}`}
                                  className={`gap-2 ${!allowed ? "opacity-60" : ""}`}
                                  onClick={() => {
                                    if (!allowed) {
                                      toast({
                                        title: gate === "premium" ? "Premium Required" : "Verification Required",
                                        description: gate === "premium"
                                          ? "Upgrade to Premium to post to this audience."
                                          : "Verify your account to post to this audience.",
                                        variant: "destructive",
                                      });
                                      return;
                                    }
                                    setPostTargetAudience(audience);
                                  }}
                                >
                                  <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${cfg.bgClass} ${cfg.textClass} border ${cfg.borderClass} flex-shrink-0`}>
                                    {cfg.sempiKey}
                                  </span>
                                  <div className="flex-1 min-w-0">
                                    <p className={`font-medium text-sm ${cfg.textClass}`}>{cfg.label}</p>
                                    <p className="text-xs text-muted-foreground truncate">{cfg.description}</p>
                                  </div>
                                  {gate === "premium" && (
                                    <Badge variant="outline" className="text-xs ml-auto flex-shrink-0 border-amber-400 text-amber-600">Pro</Badge>
                                  )}
                                  {gate === "verify" && (
                                    <Badge variant="outline" className="text-xs ml-auto flex-shrink-0 border-blue-400 text-blue-600">Verify</Badge>
                                  )}
                                  {postTargetAudience === audience && (
                                    <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
                                  )}
                                </DropdownMenuItem>
                              );
                            })}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      );
                    })()}
                    
                    {/* Educator Announcement Toggle */}
                    {isEducator && (
                      <Button 
                        variant={isEducatorAnnouncement ? "default" : "ghost"} 
                        size="sm" 
                        className="rounded-full text-xs gap-1"
                        onClick={() => setIsEducatorAnnouncement(!isEducatorAnnouncement)}
                        data-testid="button-educator-announcement"
                      >
                        <Megaphone className="w-3 h-3" />
                        Announcement
                      </Button>
                    )}
                    
                    <Button variant="ghost" size="icon" className="h-9 w-9 text-primary" data-testid="button-add-emoji">
                      <Smile className="w-5 h-5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-9 w-9 text-primary" data-testid="button-add-location">
                      <MapPin className="w-5 h-5" />
                    </Button>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    {postContent.length > 0 && (
                      <span className={`text-sm ${postContent.length > 280 ? "text-destructive" : "text-muted-foreground"}`}>
                        {280 - postContent.length}
                      </span>
                    )}
                    <Button
                      onClick={handleSubmitPost}
                      disabled={(!postContent.trim() && postMedia.length === 0) || postContent.length > 280 || createPostMutation.isPending || postMedia.some(m => m.isUploading)}
                      className="rounded-full px-5"
                      data-testid="button-submit-post"
                    >
                      {createPostMutation.isPending ? "Posting..." : "Post"}
                    </Button>
                  </div>
                </div>

                {/* Inline compliance error (422 rejection) — draft is preserved */}
                {complianceError && (
                  <div
                    className="mt-3 flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/5 px-3 py-2"
                    data-testid="compliance-error"
                  >
                    <span className="mt-0.5 text-destructive">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                    </span>
                    <p className="text-xs text-destructive leading-snug flex-1">{complianceError}</p>
                    <button
                      onClick={() => setComplianceError(null)}
                      className="text-destructive/60 hover:text-destructive shrink-0"
                      data-testid="button-dismiss-compliance-error"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Study Circle Auto-Suggest Banner */}
      {circleSuggestion && (
        <div className="mx-4 my-3 p-4 rounded-xl bg-primary/5 border border-primary/15 flex items-start justify-between gap-3" data-testid="banner-circle-suggestion">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold">Join a Study Circle for <span className="text-primary">{circleSuggestion.course.title}</span></p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {circleSuggestion.circle.memberCount ?? 0} members are studying together · {(circleSuggestion.circle.maxMembers || 10) - (circleSuggestion.circle.memberCount || 0)} spots left
            </p>
            <div className="flex items-center gap-2 mt-2">
              <Link href={`/txp/circles/${circleSuggestion.circle.id}`}>
                <Button size="sm" variant="default" className="h-7 text-xs" data-testid="button-banner-join-circle">
                  Join Circle
                </Button>
              </Link>
              <Link href="/txp/circles">
                <Button size="sm" variant="ghost" className="h-7 text-xs" data-testid="button-banner-view-circles">
                  View all
                </Button>
              </Link>
            </div>
          </div>
          <button
            onClick={dismissCircleBanner}
            className="text-muted-foreground hover:text-foreground shrink-0 mt-0.5"
            data-testid="button-dismiss-circle-banner"
            aria-label="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Posts Feed */}
      <div>
        {(isLoading || (activeTab === "following" && isLoadingFollowing)) ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="text-center py-16 px-4">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
              {activeTab === "following" ? (
                <Users className="w-8 h-8 text-muted-foreground" />
              ) : activeTab === "communities" ? (
                <Users className="w-8 h-8 text-muted-foreground" />
              ) : (
                <GraduationCap className="w-8 h-8 text-muted-foreground" />
              )}
            </div>
            <h3 className="text-xl font-bold mb-2">
              {activeTab === "following"
                ? "No posts from people you follow"
                : activeTab === "communities"
                ? "No community posts yet"
                : "Welcome to TXP!"}
            </h3>
            <p className="text-muted-foreground max-w-sm mx-auto">
              {activeTab === "following"
                ? "When you follow people, their posts will show up here."
                : activeTab === "communities"
                ? "Join communities to see posts from your academic circles."
                : "Connect with students, educators, and researchers. Share your academic journey!"}
            </p>
          </div>
        ) : (
          filteredPosts.map(post => (
            <article
              key={post.id}
              className="border-b hover:bg-muted/30 transition-colors"
              data-testid={`post-${post.id}`}
            >
              <div className="px-4 py-3">
                <div className="flex gap-3">
                  {/* Author Avatar */}
                  <Avatar className="w-10 h-10 flex-shrink-0">
                    <AvatarImage src={post.author?.profileImageUrl || undefined} />
                    <AvatarFallback className="bg-primary/10 text-primary text-sm font-semibold">
                      {post.author?.firstName?.[0] || "U"}
                    </AvatarFallback>
                  </Avatar>

                  {/* Post Content */}
                  <div className="flex-1 min-w-0">
                    {/* Author Info */}
                    <div className="flex items-center gap-1 flex-wrap">
                      <span className="font-bold text-sm truncate">
                        {post.author?.firstName} {post.author?.lastName}
                      </span>
                      {post.author?.role && TXP_ROLE_BADGES[post.author.role] && (() => {
                        const badge = TXP_ROLE_BADGES[post.author!.role!];
                        const subRole = getAuthorSubRole(post.author as any);
                        return (
                          <span
                            className={`inline-flex items-center gap-0.5 text-xs px-1.5 py-0.5 rounded-md font-medium flex-shrink-0 ${badge.color}`}
                            data-testid={`author-role-badge-${post.id}`}
                          >
                            {badge.label}{subRole ? ` · ${subRole}` : ""}
                          </span>
                        );
                      })()}
                      <span className="text-muted-foreground text-sm truncate">
                        @{post.author?.email?.split("@")[0]}
                      </span>
                      <span className="text-muted-foreground text-sm">·</span>
                      <span className="text-muted-foreground text-sm flex-shrink-0">
                        {formatRelativeTime(post.createdAt!)}
                      </span>
                      
                      {/* SEMPI Audience Badge */}
                      {post.targetAudience && post.targetAudience !== "everyone" && (() => {
                        const aud = post.targetAudience as PostAudience;
                        const cfg = AUDIENCE_CONFIG[aud];
                        if (!cfg) return null;
                        return (
                          <span className={`inline-flex items-center gap-0.5 text-xs px-1.5 py-0.5 rounded-full border font-medium ${cfg.bgClass} ${cfg.textClass} ${cfg.borderClass}`} data-testid={`post-audience-badge-${post.id}`}>
                            <span className="font-bold">{cfg.sempiKey}</span>
                            <span className="hidden sm:inline">&rarr; {cfg.label.split(" ")[0]}</span>
                          </span>
                        );
                      })()}

                    </div>

                    {/* Headline or Institution under name */}
                    {(post.author?.headline || post.author?.institution || post.author?.company) && (
                      <p className="text-xs text-muted-foreground mb-1 truncate" data-testid={`author-headline-${post.id}`}>
                        {post.author.headline || post.author.institution || post.author.company}
                      </p>
                    )}

                    {/* Community */}
                    {post.community && (
                      <div className="flex items-center gap-1 mb-2">
                        <Badge variant="secondary" className="text-xs">
                          <Users className="w-3 h-3 mr-1" />
                          {post.community.name}
                        </Badge>
                      </div>
                    )}

                    {/* Post Text */}
                    <div className="text-sm whitespace-pre-wrap break-words">
                      {post.content.split(/(#\w+)/g).map((part, i) => 
                        part.startsWith("#") ? (
                          <span key={i} className="text-primary hover:underline cursor-pointer">
                            {part}
                          </span>
                        ) : (
                          <span key={i}>{part}</span>
                        )
                      )}
                    </div>

                    {/* Hashtags */}
                    {post.hashtags && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {(() => {
                          try {
                            const tags = typeof post.hashtags === 'string' ? JSON.parse(post.hashtags) : post.hashtags;
                            if (Array.isArray(tags)) {
                              return tags.map((tag: string, i: number) => (
                                <Badge
                                  key={i}
                                  variant="secondary"
                                  className="text-xs cursor-pointer hover:bg-primary/20"
                                >
                                  #{tag}
                                </Badge>
                              ));
                            }
                          } catch {
                            return null;
                          }
                          return null;
                        })()}
                      </div>
                    )}
                    
                    {/* Media Display */}
                    {post.media && post.media.length > 0 && (
                      <div className={`mt-3 grid gap-0.5 rounded-xl overflow-hidden ${
                        post.media.length === 1 ? "grid-cols-1" : 
                        post.media.length === 2 ? "grid-cols-2" : 
                        post.media.length === 3 ? "grid-cols-2" : 
                        "grid-cols-2"
                      }`} data-testid={`post-media-${post.id}`}>
                        {post.media.map((mediaItem, idx) => (
                          <div 
                            key={mediaItem.id || idx}
                            className={`relative bg-muted ${
                              post.media!.length === 3 && idx === 0 ? "row-span-2" : ""
                            }`}
                          >
                            {mediaItem.type === "video" ? (
                              <div className="relative aspect-video">
                                <video
                                  src={mediaItem.url.startsWith("/objects") ? mediaItem.url : mediaItem.url}
                                  className="w-full h-full object-cover"
                                  controls
                                  muted
                                  playsInline
                                />
                                <div className="absolute bottom-2 left-2 px-1.5 py-0.5 rounded bg-black/70 text-white text-xs">
                                  <Play className="w-3 h-3 inline mr-1" />
                                  {mediaItem.duration ? `${Math.floor(mediaItem.duration / 60)}:${String(mediaItem.duration % 60).padStart(2, "0")}` : "Video"}
                                </div>
                              </div>
                            ) : (
                              <img
                                src={mediaItem.url.startsWith("/objects") ? mediaItem.url : mediaItem.url}
                                alt=""
                                className={`w-full object-cover ${
                                  post.media!.length === 1 ? "max-h-96" : 
                                  post.media!.length === 3 && idx === 0 ? "h-full" : 
                                  "aspect-square"
                                }`}
                                loading="lazy"
                              />
                            )}
                            {mediaItem.type === "gif" && (
                              <div className="absolute bottom-2 left-2 px-1.5 py-0.5 rounded bg-black/70 text-white text-xs font-bold">
                                GIF
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* SEMPI Bar */}
                    <div className="mt-3 mb-1">
                      <SempiBar postId={post.id} size="sm" />
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-between mt-3 max-w-md">
                      {/* Reply */}
                      <button
                        onClick={() => setReplyingTo(replyingTo === post.id ? null : post.id)}
                        className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors group"
                        data-testid={`button-reply-${post.id}`}
                      >
                        <div className="p-2 rounded-full group-hover:bg-primary/10 transition-colors">
                          <MessageCircle className="w-4 h-4" />
                        </div>
                        <span className="text-sm">{post.repliesCount || 0}</span>
                      </button>

                      {/* Repost */}
                      <button
                        className="flex items-center gap-2 text-muted-foreground hover:text-green-500 transition-colors group"
                        data-testid={`button-repost-${post.id}`}
                      >
                        <div className="p-2 rounded-full group-hover:bg-green-500/10 transition-colors">
                          <Repeat2 className="w-4 h-4" />
                        </div>
                        <span className="text-sm">{post.repostsCount || 0}</span>
                      </button>

                      {/* Like */}
                      <button
                        onClick={() => handleLike(post.id, post.userHasLiked || false)}
                        className={`flex items-center gap-2 transition-colors group ${
                          post.userHasLiked 
                            ? "text-red-500" 
                            : "text-muted-foreground hover:text-red-500"
                        }`}
                        data-testid={`button-like-${post.id}`}
                      >
                        <div className="p-2 rounded-full group-hover:bg-red-500/10 transition-colors">
                          <Heart className={`w-4 h-4 ${post.userHasLiked ? "fill-current" : ""}`} />
                        </div>
                        <span className="text-sm">{post.likesCount || 0}</span>
                      </button>

                      {/* Bookmark */}
                      <button
                        className={`flex items-center gap-2 transition-colors group ${
                          post.userHasBookmarked 
                            ? "text-primary" 
                            : "text-muted-foreground hover:text-primary"
                        }`}
                        data-testid={`button-bookmark-${post.id}`}
                      >
                        <div className="p-2 rounded-full group-hover:bg-primary/10 transition-colors">
                          <Bookmark className={`w-4 h-4 ${post.userHasBookmarked ? "fill-current" : ""}`} />
                        </div>
                      </button>

                      {/* Share */}
                      <button
                        className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors group"
                        data-testid={`button-share-${post.id}`}
                      >
                        <div className="p-2 rounded-full group-hover:bg-primary/10 transition-colors">
                          <Share className="w-4 h-4" />
                        </div>
                      </button>
                    </div>

                    {/* Reply Input */}
                    {replyingTo === post.id && (
                      <div className="mt-4 flex gap-3 pl-2 border-l-2 border-primary/30">
                        <Avatar className="w-8 h-8">
                          <AvatarImage src={user?.profileImageUrl || undefined} />
                          <AvatarFallback className="text-xs bg-primary/10">
                            {getUserInitials()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 space-y-2">
                          <Textarea
                            placeholder="Post your reply..."
                            value={replyContent}
                            onChange={(e) => setReplyContent(e.target.value)}
                            className="min-h-16 resize-none text-sm"
                            data-testid={`input-reply-${post.id}`}
                          />
                          <div className="flex justify-end gap-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                setReplyingTo(null);
                                setReplyContent("");
                              }}
                            >
                              Cancel
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => handleReply(post.id)}
                              disabled={!replyContent.trim() || replyMutation.isPending}
                              className="rounded-full"
                              data-testid={`button-submit-reply-${post.id}`}
                            >
                              Reply
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Show Replies Button */}
                    {(post.repliesCount || 0) > 0 && (
                      <button
                        className="mt-2 text-sm text-primary hover:underline"
                        onClick={() => toggleReplies(post.id)}
                        data-testid={`button-toggle-replies-${post.id}`}
                      >
                        {viewingReplies === post.id ? "Hide replies" : `View ${post.repliesCount} ${post.repliesCount === 1 ? "reply" : "replies"}`}
                      </button>
                    )}

                    {/* Replies Section */}
                    <RepliesSection postId={post.id} />
                  </div>

                  {/* More Options */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0" data-testid={`button-more-${post.id}`}>
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>Copy link</DropdownMenuItem>
                      <DropdownMenuItem>Report post</DropdownMenuItem>
                      {post.authorId === user?.id && (
                        <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </article>
          ))
        )}
      </div>
    </TXPLayout>
  );
}
