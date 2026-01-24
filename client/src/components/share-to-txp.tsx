// Reusable component to share content to TXP (Thread Exchange Platform)
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useLocation } from "wouter";
import { Send } from "lucide-react";

export type ShareType = 
  | "course_catalog"      // Sharing a course from catalog
  | "course_completion"   // Completed a course
  | "certificate"         // Earned a certificate
  | "roadmap"            // Created/updated career roadmap
  | "achievement"        // General achievement
  | "enrollment";        // Enrolled in a course

interface ShareToTXPProps {
  type: ShareType;
  title: string;              // Course title, certificate name, etc.
  description?: string;       // Optional additional details
  hashtags?: string[];        // Suggested hashtags
  variant?: "icon" | "button" | "outline";
  size?: "sm" | "default" | "lg";
  className?: string;
}

export function ShareToTXP({
  type,
  title,
  description,
  hashtags = [],
  variant = "icon",
  size = "default",
  className = "",
}: ShareToTXPProps) {
  const [, setLocation] = useLocation();

  // Generate the share message based on type
  const generateMessage = (): string => {
    const hashtagString = hashtags.length > 0 
      ? "\n\n" + hashtags.map(tag => `#${tag.replace(/^#/, '')}`).join(" ")
      : "";

    switch (type) {
      case "course_catalog":
        return `Check out this amazing course: "${title}"! ${description || "Looks like a great learning opportunity."} ${hashtagString}`;
      
      case "course_completion":
        return `I just completed "${title}"! ${description || "Another step forward in my learning journey."} ${hashtagString}`;
      
      case "certificate":
        return `Proud to share that I've earned my certificate for "${title}"! ${description || "Hard work pays off."} ${hashtagString}`;
      
      case "roadmap":
        return `I've updated my career roadmap: "${title}". ${description || "Excited about the journey ahead!"} ${hashtagString}`;
      
      case "achievement":
        return `Achievement unlocked: "${title}"! ${description || ""} ${hashtagString}`;
      
      case "enrollment":
        return `Just enrolled in "${title}"! ${description || "Excited to start this learning journey."} ${hashtagString}`;
      
      default:
        return `${title} ${description || ""} ${hashtagString}`;
    }
  };

  const handleShare = () => {
    const message = generateMessage();
    // Navigate to TXP feed with pre-populated message
    const encodedMessage = encodeURIComponent(message);
    const encodedHashtags = encodeURIComponent(hashtags.join(","));
    setLocation(`/txp/feed?share=true&message=${encodedMessage}&hashtags=${encodedHashtags}`);
  };

  // Icon-only button (for cards, compact spaces)
  if (variant === "icon") {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleShare();
            }}
            className={className}
            data-testid={`button-share-txp-${type}`}
          >
            <Send className="w-4 h-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>Share to TXP</p>
        </TooltipContent>
      </Tooltip>
    );
  }

  // Outline button
  if (variant === "outline") {
    return (
      <Button
        variant="outline"
        size={size}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          handleShare();
        }}
        className={className}
        data-testid={`button-share-txp-${type}`}
      >
        <Send className="w-4 h-4 mr-2" />
        Share to TXP
      </Button>
    );
  }

  // Full button with text
  return (
    <Button
      variant="default"
      size={size}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        handleShare();
      }}
      className={className}
      data-testid={`button-share-txp-${type}`}
    >
      <Send className="w-4 h-4 mr-2" />
      Share to TXP
    </Button>
  );
}
