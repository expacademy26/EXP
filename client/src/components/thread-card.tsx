// TXP 3.0 - Thread Card Component with SEMPI Exchange Bar
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  MessageCircle, 
  Repeat2, 
  Bookmark, 
  Share,
  Quote
} from "lucide-react";
import { ROLE_COLORS, THREAD_TYPE_COLORS, STATUS_COLORS } from "./txp-glass-layout";

interface ThreadAuthor {
  id: string;
  firstName?: string;
  lastName?: string;
  profileImageUrl?: string | null;
  role?: string;
  institution?: string;
}

interface ThreadCardProps {
  id: string;
  author: ThreadAuthor;
  title?: string;
  content: string;
  threadType?: "question" | "insight" | "research_note" | "project_update" | "announcement";
  threadStatus?: "live" | "verified" | "offer" | null;
  topicTags?: string[];
  createdAt: Date | string;
  likesCount?: number;
  repliesCount?: number;
  repostsCount?: number;
  hasStudentEngagement?: boolean;
  hasEducatorEngagement?: boolean;
  hasMentorEngagement?: boolean;
  hasPartnerEngagement?: boolean;
  hasInstitutionEngagement?: boolean;
  isThread?: boolean;
  quickUpdatesCount?: number;
  onReply?: () => void;
  onQuote?: () => void;
  onRepost?: () => void;
  onBookmark?: () => void;
  onShare?: () => void;
}

// Map user roles to SEMPI roles
function getUserSempiRole(role?: string): keyof typeof ROLE_COLORS {
  if (!role) return "student";
  if (role === "learner") return "student";
  if (role === "educator") return "educator";
  if (role === "industry_professional") return "mentor";
  if (role === "industry_partner") return "partner";
  if (role === "academic_institution") return "institution";
  return "student";
}

// Format relative time
function formatRelativeTime(date: Date | string): string {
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
  return then.toLocaleDateString();
}

// SEMPI Exchange Bar Component
function SEMPIBar({ 
  hasStudent, 
  hasEducator, 
  hasMentor, 
  hasPartner, 
  hasInstitution 
}: { 
  hasStudent?: boolean; 
  hasEducator?: boolean; 
  hasMentor?: boolean; 
  hasPartner?: boolean; 
  hasInstitution?: boolean; 
}) {
  const roles = [
    { key: "S", active: hasStudent, color: "bg-green-500", label: "Student" },
    { key: "E", active: hasEducator, color: "bg-blue-500", label: "Educator" },
    { key: "M", active: hasMentor, color: "bg-purple-500", label: "Mentor" },
    { key: "P", active: hasPartner, color: "bg-red-500", label: "Partner" },
    { key: "I", active: hasInstitution, color: "bg-amber-500", label: "Institution" },
  ];

  return (
    <div className="flex items-center gap-1">
      <span className="text-xs text-white/40 mr-2">Exchange:</span>
      <div className="flex items-center">
        {roles.map((role, index) => (
          <div key={role.key} className="flex items-center">
            <div 
              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                role.active 
                  ? `${role.color} text-white` 
                  : "bg-white/10 text-white/30"
              }`}
              title={role.label}
              data-testid={`sempi-${role.key.toLowerCase()}`}
            >
              {role.key}
            </div>
            {index < roles.length - 1 && (
              <div className={`w-3 h-0.5 ${role.active || roles[index + 1].active ? "bg-white/30" : "bg-white/10"}`} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ThreadCard({
  id,
  author,
  title,
  content,
  threadType = "insight",
  threadStatus,
  topicTags = [],
  createdAt,
  likesCount = 0,
  repliesCount = 0,
  repostsCount = 0,
  hasStudentEngagement,
  hasEducatorEngagement,
  hasMentorEngagement,
  hasPartnerEngagement,
  hasInstitutionEngagement,
  isThread = false,
  quickUpdatesCount = 0,
  onReply,
  onQuote,
  onRepost,
  onBookmark,
  onShare,
}: ThreadCardProps) {
  const authorRole = getUserSempiRole(author.role);
  const roleColors = ROLE_COLORS[authorRole];
  const typeColors = THREAD_TYPE_COLORS[threadType];
  const statusColors = threadStatus ? STATUS_COLORS[threadStatus] : null;

  const authorName = author.firstName && author.lastName 
    ? `${author.firstName} ${author.lastName}` 
    : author.institution || "Anonymous";
  
  const authorInitials = author.firstName && author.lastName
    ? `${author.firstName[0]}${author.lastName[0]}`
    : authorName[0];

  return (
    <div 
      className="glass-card rounded-2xl p-5 hover:bg-white/[0.03] transition-colors"
      data-testid={`thread-card-${id}`}
    >
      {/* Thread Header Label */}
      {isThread && (
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs font-bold text-white/50 uppercase tracking-wider">THREAD</span>
          {title && <span className="text-white font-bold text-lg">{title}</span>}
        </div>
      )}

      {/* Header: Role Badge + Author + Status */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          {/* Role Badge */}
          <Badge 
            className={`${roleColors.bg} text-white border-0 text-xs px-2 py-0.5`}
            data-testid={`role-badge-${authorRole}`}
          >
            {roleColors.label}
          </Badge>
          
          {/* Author */}
          <div className="flex items-center gap-2">
            <span className="font-semibold text-white">{authorName}</span>
            <span className="text-white/40 text-sm">· {formatRelativeTime(createdAt)}</span>
          </div>
        </div>

        {/* Status Badge */}
        {statusColors && (
          <Badge 
            className={`${statusColors.bg} ${statusColors.text} border-0 text-xs px-3 py-1`}
            data-testid={`status-badge-${threadStatus}`}
          >
            {statusColors.label}
          </Badge>
        )}
      </div>

      {/* Content */}
      <div className="mb-3">
        <p className="text-white font-medium text-lg leading-relaxed">{content}</p>
      </div>

      {/* Topic Tags */}
      {topicTags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {topicTags.map((tag, index) => (
            <Badge 
              key={index}
              variant="outline" 
              className="bg-white/5 border-white/20 text-white/70 text-xs"
              data-testid={`topic-tag-${index}`}
            >
              {tag}
            </Badge>
          ))}
        </div>
      )}

      {/* Thread Type Badge */}
      <div className="flex items-center gap-2 mb-4">
        <Badge 
          variant="outline" 
          className={`${typeColors.bg}/20 ${typeColors.text} border-0 text-xs`}
          data-testid={`type-badge-${threadType}`}
        >
          {typeColors.label}
        </Badge>
      </div>

      {/* SEMPI Exchange Bar + Actions */}
      <div className="flex items-center justify-between pt-3 border-t border-white/10">
        <SEMPIBar 
          hasStudent={hasStudentEngagement}
          hasEducator={hasEducatorEngagement}
          hasMentor={hasMentorEngagement}
          hasPartner={hasPartnerEngagement}
          hasInstitution={hasInstitutionEngagement}
        />

        <div className="flex items-center gap-1 text-white/50">
          <Button 
            variant="ghost" 
            size="sm" 
            className="gap-1"
            onClick={onReply}
            data-testid={`button-reply-${id}`}
          >
            <MessageCircle className="w-4 h-4" />
            <span className="text-xs">Reply</span>
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            className="gap-1"
            onClick={onQuote}
            data-testid={`button-quote-${id}`}
          >
            <Quote className="w-4 h-4" />
            <span className="text-xs">Quote</span>
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            className="gap-1"
            onClick={onRepost}
            data-testid={`button-repost-${id}`}
          >
            <Repeat2 className="w-4 h-4" />
            <span className="text-xs">Repost</span>
          </Button>
        </div>
      </div>
    </div>
  );
}

// Thread Composer Component
interface ThreadComposerProps {
  onSubmit: (data: {
    content: string;
    threadType: string;
    topicTags: string[];
  }) => void;
  isLoading?: boolean;
}

export function ThreadComposer({ onSubmit, isLoading }: ThreadComposerProps) {
  const threadTypes = [
    { value: "question", label: "Question", color: "bg-blue-500" },
    { value: "insight", label: "Insight", color: "bg-white/10" },
    { value: "research_note", label: "Research Note", color: "bg-white/10" },
    { value: "project_update", label: "Project Update", color: "bg-white/10" },
    { value: "announcement", label: "Announcement", color: "bg-white/10" },
  ];

  return (
    <div className="glass-card rounded-2xl p-5 mb-6">
      <h3 className="font-bold text-white mb-2">Start a Thread</h3>
      <p className="text-white/50 text-sm mb-4">
        Post a question, insight, research note, project update, or webinar announcement...
      </p>

      {/* Thread Type Buttons */}
      <div className="flex flex-wrap gap-2 mb-4">
        {threadTypes.map((type) => (
          <Button
            key={type.value}
            variant="outline"
            size="sm"
            className={`${type.color} border-white/20 text-white hover:bg-white/20 rounded-full`}
            data-testid={`thread-type-${type.value}`}
          >
            {type.label}
          </Button>
        ))}
        <Button
          variant="outline"
          size="sm"
          className="bg-red-500 border-0 text-white hover:bg-red-600 rounded-full ml-auto"
          data-testid="button-publish-thread"
        >
          Publish
        </Button>
      </div>
    </div>
  );
}
