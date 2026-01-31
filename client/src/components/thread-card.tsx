import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MessageCircle, Quote, Repeat2, Bookmark, Share2 } from "lucide-react";

export type ThreadType = "question" | "insight" | "research" | "update" | "announcement";
export type UserRole = "student" | "educator" | "mentor" | "partner" | "institution";
export type ThreadStatus = "live" | "verified" | "offer" | null;

interface ThreadAuthor {
  id: string;
  name: string;
  role: UserRole;
  avatarUrl?: string;
  institution?: string;
}

interface SEMPIEngagement {
  student: boolean;
  educator: boolean;
  mentor: boolean;
  partner: boolean;
  institution: boolean;
}

export interface ThreadData {
  id: string;
  author: ThreadAuthor;
  type: ThreadType;
  content: string;
  tags: string[];
  status?: ThreadStatus;
  engagement: SEMPIEngagement;
  replyCount: number;
  quoteCount: number;
  repostCount: number;
  bookmarkCount: number;
  createdAt: Date;
}

const roleColors: Record<UserRole, { bg: string; text: string; dot: string }> = {
  student: { bg: "bg-blue-500/20", text: "text-blue-400", dot: "bg-blue-500" },
  educator: { bg: "bg-green-500/20", text: "text-green-400", dot: "bg-green-500" },
  mentor: { bg: "bg-red-500/20", text: "text-red-400", dot: "bg-red-500" },
  partner: { bg: "bg-purple-500/20", text: "text-purple-400", dot: "bg-purple-500" },
  institution: { bg: "bg-amber-500/20", text: "text-amber-400", dot: "bg-amber-500" },
};

const statusColors: Record<string, { bg: string; text: string }> = {
  live: { bg: "bg-red-500", text: "text-white" },
  verified: { bg: "bg-green-500", text: "text-white" },
  offer: { bg: "bg-blue-500", text: "text-white" },
};

const typeLabels: Record<ThreadType, string> = {
  question: "Question",
  insight: "Insight",
  research: "Research Note",
  update: "Project Update",
  announcement: "Announcement",
};

interface ThreadCardProps {
  thread: ThreadData;
  onReply?: (threadId: string) => void;
  onQuote?: (threadId: string) => void;
  onRepost?: (threadId: string) => void;
  onBookmark?: (threadId: string) => void;
  onShare?: (threadId: string) => void;
}

export function ThreadCard({ thread, onReply, onQuote, onRepost, onBookmark, onShare }: ThreadCardProps) {
  const roleStyle = roleColors[thread.author.role];
  const statusStyle = thread.status ? statusColors[thread.status] : null;

  const getInitials = (name: string) => {
    return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
  };

  return (
    <div 
      className="glass-card rounded-2xl p-5 space-y-4 hover:border-white/20 transition-all"
      data-testid={`thread-card-${thread.id}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Badge 
            className={`${roleStyle.bg} ${roleStyle.text} border-0 px-3 py-1 font-medium`}
            data-testid={`thread-role-${thread.author.role}`}
          >
            <span className={`w-2 h-2 rounded-full ${roleStyle.dot} mr-2`} />
            {thread.author.role.charAt(0).toUpperCase() + thread.author.role.slice(1)}
          </Badge>
          <span className="text-white font-medium">{thread.author.name}</span>
        </div>
        {statusStyle && (
          <Badge className={`${statusStyle.bg} ${statusStyle.text} border-0 uppercase text-xs font-bold`}>
            {thread.status}
          </Badge>
        )}
      </div>

      <div className="space-y-3">
        <p className="text-white text-lg font-medium leading-relaxed">{thread.content}</p>
        
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline" className="border-white/20 text-white/60 text-xs">
            {typeLabels[thread.type]}
          </Badge>
          {thread.tags.map((tag, i) => (
            <Badge 
              key={i} 
              variant="outline" 
              className="border-white/10 text-white/50 text-xs hover:border-white/30 cursor-pointer"
            >
              {tag}
            </Badge>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-white/10">
        <div className="flex items-center gap-2">
          <span className="text-white/40 text-sm mr-2">Exchange:</span>
          <SEMPIBar engagement={thread.engagement} />
        </div>
        
        <div className="flex items-center gap-1 text-white/50 text-sm">
          <button 
            onClick={() => onReply?.(thread.id)}
            className="flex items-center gap-1 hover:text-white transition-colors px-2 py-1 rounded"
          >
            <MessageCircle className="w-4 h-4" />
            Reply
          </button>
          <span className="text-white/20">·</span>
          <button 
            onClick={() => onQuote?.(thread.id)}
            className="flex items-center gap-1 hover:text-white transition-colors px-2 py-1 rounded"
          >
            <Quote className="w-4 h-4" />
            Quote
          </button>
          <span className="text-white/20">·</span>
          <button 
            onClick={() => onRepost?.(thread.id)}
            className="flex items-center gap-1 hover:text-white transition-colors px-2 py-1 rounded"
          >
            <Repeat2 className="w-4 h-4" />
            Repost
          </button>
        </div>
      </div>
    </div>
  );
}

function SEMPIBar({ engagement }: { engagement: SEMPIEngagement }) {
  const roles: { key: keyof SEMPIEngagement; label: string; color: string }[] = [
    { key: "student", label: "S", color: "bg-blue-500" },
    { key: "educator", label: "E", color: "bg-green-500" },
    { key: "mentor", label: "M", color: "bg-red-500" },
    { key: "partner", label: "P", color: "bg-purple-500" },
    { key: "institution", label: "I", color: "bg-amber-500" },
  ];

  return (
    <div className="flex items-center gap-0" data-testid="sempi-bar">
      {roles.map((role, index) => (
        <div key={role.key} className="flex items-center">
          <div
            className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
              engagement[role.key]
                ? `${role.color} text-white`
                : "bg-white/10 text-white/30"
            }`}
            title={`${role.key.charAt(0).toUpperCase() + role.key.slice(1)} ${engagement[role.key] ? "engaged" : "not engaged"}`}
          >
            {role.label}
          </div>
          {index < roles.length - 1 && (
            <div className={`w-3 h-0.5 ${engagement[role.key] && engagement[roles[index + 1].key] ? "bg-white/30" : "bg-white/10"}`} />
          )}
        </div>
      ))}
    </div>
  );
}

export function ThreadComposer({ onPublish }: { onPublish?: (type: ThreadType, content: string) => void }) {
  return (
    <div className="glass-card rounded-2xl p-5 space-y-4" data-testid="thread-composer">
      <h3 className="text-lg font-semibold text-white">Start a Thread</h3>
      <p className="text-white/50 text-sm">Post a question, insight, research note, project update, or webinar...</p>
      
      <div className="flex flex-wrap gap-2">
        <Button 
          size="sm" 
          className="bg-blue-500 hover:bg-blue-600 text-white border-0 rounded-full"
          data-testid="thread-type-question"
        >
          Question
        </Button>
        <Button 
          size="sm" 
          variant="outline"
          className="border-white/20 text-white hover:bg-white/10 rounded-full"
          data-testid="thread-type-research"
        >
          Research
        </Button>
        <Button 
          size="sm" 
          variant="outline"
          className="border-white/20 text-white hover:bg-white/10 rounded-full"
          data-testid="thread-type-update"
        >
          Update
        </Button>
        <Button 
          size="sm" 
          variant="outline"
          className="border-red-500/50 text-red-400 hover:bg-red-500/10 rounded-full"
          data-testid="thread-type-publish"
        >
          Publish
        </Button>
      </div>
    </div>
  );
}
