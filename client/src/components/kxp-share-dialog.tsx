import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Share2, Copy, Check, Send, Link, Hash } from "lucide-react";

type ShareType = "paper" | "webinar" | "project";

interface ShareItem {
  id: string;
  title: string;
  description?: string;
  url?: string;
  sessionLink?: string;
}

interface KXPShareDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: ShareType;
  item: ShareItem;
}

const defaultHashtags: Record<ShareType, string[]> = {
  paper: ["#Research", "#AcademicTwitter", "#OpenScience", "#PhD", "#Academia"],
  webinar: ["#Webinar", "#LiveSession", "#Learning", "#Education", "#Workshop"],
  project: ["#ResearchCollab", "#Collaboration", "#TeamScience", "#OpenResearch", "#ProjectUpdate"],
};

const communityTags: Record<ShareType, string[]> = {
  paper: ["#MachineLearning", "#AI", "#DataScience", "#NLP", "#DeepLearning", "#Cybersecurity", "#QuantumComputing"],
  webinar: ["#TechTalk", "#AIWebinar", "#EdTech", "#ProfessionalDevelopment", "#STEM"],
  project: ["#OpenSource", "#ResearchProject", "#Innovation", "#Startup", "#TechCommunity"],
};

const defaultMessages: Record<ShareType, (item: ShareItem) => string> = {
  paper: (item) => `📚 Just discovered this fascinating research:\n\n"${item.title}"\n\nHighly recommend for anyone interested in this field!`,
  webinar: (item) => `🎓 Join me for this upcoming webinar!\n\n"${item.title}"\n\n${item.sessionLink ? `Join here: ${item.sessionLink}\n\n` : ""}Don't miss out on this learning opportunity!`,
  project: (item) => `🔬 Excited to share this research project:\n\n"${item.title}"\n\n${item.description ? item.description.slice(0, 100) + "..." : ""}\n\nLooking for collaborators and feedback!`,
};

export function KXPShareDialog({ open, onOpenChange, type, item }: KXPShareDialogProps) {
  const { toast } = useToast();
  const [message, setMessage] = useState(() => defaultMessages[type](item));
  const [selectedHashtags, setSelectedHashtags] = useState<string[]>(defaultHashtags[type].slice(0, 3));
  const [selectedCommunityTags, setSelectedCommunityTags] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [customTag, setCustomTag] = useState("");

  const shareMutation = useMutation({
    mutationFn: async () => {
      const fullMessage = `${message}\n\n${[...selectedHashtags, ...selectedCommunityTags].join(" ")}`;
      const res = await apiRequest("POST", "/api/posts", {
        content: fullMessage,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      toast({
        title: "Shared to TXP!",
        description: "Your post has been published to your feed.",
      });
      onOpenChange(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Share failed",
        description: error.message || "Could not share to TXP. Please try again.",
        variant: "destructive",
      });
    },
  });

  const toggleHashtag = (tag: string, isDefault: boolean) => {
    if (isDefault) {
      setSelectedHashtags((prev) =>
        prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
      );
    } else {
      setSelectedCommunityTags((prev) =>
        prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
      );
    }
  };

  const addCustomTag = () => {
    if (customTag.trim()) {
      const tag = customTag.startsWith("#") ? customTag.trim() : `#${customTag.trim()}`;
      if (!selectedCommunityTags.includes(tag) && !selectedHashtags.includes(tag)) {
        setSelectedCommunityTags((prev) => [...prev, tag]);
      }
      setCustomTag("");
    }
  };

  const copyToClipboard = async () => {
    const fullMessage = `${message}\n\n${[...selectedHashtags, ...selectedCommunityTags].join(" ")}`;
    await navigator.clipboard.writeText(fullMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast({
      title: "Copied!",
      description: "Message copied to clipboard.",
    });
  };

  const previewMessage = `${message}\n\n${[...selectedHashtags, ...selectedCommunityTags].join(" ")}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="h-5 w-5" />
            Share to TXP
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label className="text-sm font-medium">Sharing: {type.charAt(0).toUpperCase() + type.slice(1)}</Label>
            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{item.title}</p>
          </div>

          {item.sessionLink && (
            <div className="flex items-center gap-2 p-2 bg-muted rounded-md">
              <Link className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm truncate flex-1">{item.sessionLink}</span>
              <Badge variant="secondary" className="text-xs">Session Link</Badge>
            </div>
          )}

          <div>
            <Label htmlFor="message">Message</Label>
            <Textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="mt-1.5 min-h-[120px]"
              placeholder="Write your message..."
              data-testid="input-share-message"
            />
          </div>

          <div>
            <Label className="flex items-center gap-1">
              <Hash className="h-4 w-4" />
              Default Hashtags
            </Label>
            <div className="flex flex-wrap gap-2 mt-2">
              {defaultHashtags[type].map((tag) => (
                <Badge
                  key={tag}
                  variant={selectedHashtags.includes(tag) ? "default" : "outline"}
                  className="cursor-pointer toggle-elevate"
                  onClick={() => toggleHashtag(tag, true)}
                  data-testid={`hashtag-${tag.replace("#", "")}`}
                >
                  {tag}
                </Badge>
              ))}
            </div>
          </div>

          <div>
            <Label className="flex items-center gap-1">
              <Hash className="h-4 w-4" />
              Community Tags
            </Label>
            <div className="flex flex-wrap gap-2 mt-2">
              {communityTags[type].map((tag) => (
                <Badge
                  key={tag}
                  variant={selectedCommunityTags.includes(tag) ? "default" : "outline"}
                  className="cursor-pointer toggle-elevate"
                  onClick={() => toggleHashtag(tag, false)}
                  data-testid={`community-tag-${tag.replace("#", "")}`}
                >
                  {tag}
                </Badge>
              ))}
            </div>
          </div>

          <div>
            <Label htmlFor="custom-tag">Add Custom Tag</Label>
            <div className="flex gap-2 mt-1.5">
              <Input
                id="custom-tag"
                value={customTag}
                onChange={(e) => setCustomTag(e.target.value)}
                placeholder="Enter custom hashtag"
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addCustomTag())}
                data-testid="input-custom-tag"
              />
              <Button type="button" variant="outline" size="sm" onClick={addCustomTag} data-testid="button-add-tag">
                Add
              </Button>
            </div>
          </div>

          {selectedCommunityTags.filter((t) => !communityTags[type].includes(t)).length > 0 && (
            <div className="flex flex-wrap gap-2">
              {selectedCommunityTags
                .filter((t) => !communityTags[type].includes(t))
                .map((tag) => (
                  <Badge
                    key={tag}
                    variant="default"
                    className="cursor-pointer"
                    onClick={() => toggleHashtag(tag, false)}
                  >
                    {tag} ×
                  </Badge>
                ))}
            </div>
          )}

          <div className="border rounded-md p-3 bg-muted/50">
            <Label className="text-xs text-muted-foreground">Preview</Label>
            <p className="text-sm whitespace-pre-wrap mt-1">{previewMessage}</p>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={copyToClipboard} data-testid="button-copy-share">
            {copied ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
            {copied ? "Copied!" : "Copy"}
          </Button>
          <Button
            onClick={() => shareMutation.mutate()}
            disabled={shareMutation.isPending || !message.trim()}
            data-testid="button-post-txp"
          >
            <Send className="h-4 w-4 mr-2" />
            {shareMutation.isPending ? "Posting..." : "Post to TXP"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function ShareButton({
  type,
  item,
  variant = "ghost",
  size = "icon",
}: {
  type: ShareType;
  item: ShareItem;
  variant?: "ghost" | "outline" | "default";
  size?: "icon" | "sm" | "default";
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant={variant}
        size={size}
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
        }}
        data-testid={`button-share-${type}-${item.id}`}
      >
        <Share2 className="h-4 w-4" />
        {size !== "icon" && <span className="ml-2">Share</span>}
      </Button>
      <KXPShareDialog open={open} onOpenChange={setOpen} type={type} item={item} />
    </>
  );
}
