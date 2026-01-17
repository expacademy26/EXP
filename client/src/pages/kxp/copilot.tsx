import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { KXPLayout } from "@/components/kxp-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { 
  Bot, Send, FileText, MessageSquare, Plus, History, 
  Sparkles, BookOpen, Lightbulb, ArrowRight, Loader2
} from "lucide-react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { KxpChatSession, KxpChatMessage } from "@shared/schema";

interface ChatMessageDisplay {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  createdAt?: Date | string | null;
  referencesUsed?: string[];
}

const suggestedPrompts = [
  "Summarize the key findings from papers on machine learning in healthcare",
  "What are the current trends in cybersecurity research?",
  "Compare different approaches to natural language processing",
  "Explain the methodology used in recent AI ethics papers",
];

export default function KXPCopilot() {
  const { toast } = useToast();
  const [selectedSession, setSelectedSession] = useState<string | null>(null);
  const [inputMessage, setInputMessage] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: sessions, isLoading: loadingSessions } = useQuery<KxpChatSession[]>({
    queryKey: ["/api/kxp/chat-sessions"],
  });

  const { data: messages, isLoading: loadingMessages } = useQuery<KxpChatMessage[]>({
    queryKey: ["/api/kxp/chat-sessions", selectedSession, "messages"],
    enabled: !!selectedSession,
  });

  const createSessionMutation = useMutation({
    mutationFn: async (title?: string) => {
      const res = await apiRequest("POST", "/api/kxp/chat-sessions", { title: title || "New Chat" });
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/kxp/chat-sessions"] });
      setSelectedSession(data.id);
    },
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      const res = await apiRequest("POST", `/api/kxp/chat-sessions/${selectedSession}/messages`, { content });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/kxp/chat-sessions", selectedSession, "messages"] });
      setInputMessage("");
    },
    onError: () => {
      toast({ title: "Failed to send message", variant: "destructive" });
    },
  });

  const handleNewChat = () => {
    createSessionMutation.mutate("New Chat");
  };

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return;
    if (!selectedSession) {
      createSessionMutation.mutate(inputMessage.slice(0, 50));
      return;
    }
    sendMessageMutation.mutate(inputMessage);
  };

  const handlePromptClick = (prompt: string) => {
    setInputMessage(prompt);
    if (!selectedSession) {
      createSessionMutation.mutate(prompt.slice(0, 50));
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const displayMessages: ChatMessageDisplay[] = messages?.map(m => ({
    id: m.id,
    role: m.role as "user" | "assistant" | "system",
    content: m.content,
    createdAt: m.createdAt,
    referencesUsed: m.referencesUsed ? JSON.parse(m.referencesUsed) : undefined,
  })) || [];

  return (
    <KXPLayout>
      <div className="flex gap-6 h-[calc(100vh-250px)] min-h-[500px]">
        <Card className="w-64 flex-shrink-0 hidden lg:flex flex-col">
          <CardHeader className="p-4">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-sm">Chat History</CardTitle>
              <Button variant="ghost" size="icon" onClick={handleNewChat} data-testid="button-new-chat">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <Separator />
          <ScrollArea className="flex-1">
            <div className="p-2 space-y-1">
              {loadingSessions ? (
                Array(5).fill(0).map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))
              ) : sessions && sessions.length > 0 ? (
                sessions.map((session) => (
                  <Button
                    key={session.id}
                    variant={selectedSession === session.id ? "secondary" : "ghost"}
                    className="w-full justify-start text-left h-auto py-2"
                    onClick={() => setSelectedSession(session.id)}
                    data-testid={`button-session-${session.id}`}
                  >
                    <MessageSquare className="w-4 h-4 mr-2 flex-shrink-0" />
                    <span className="truncate text-sm">{session.title || "New Chat"}</span>
                  </Button>
                ))
              ) : (
                <div className="p-4 text-center text-sm text-muted-foreground">
                  <History className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  No chat history yet
                </div>
              )}
            </div>
          </ScrollArea>
        </Card>

        <Card className="flex-1 flex flex-col">
          <CardHeader className="border-b">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Bot className="w-6 h-6 text-primary" />
              </div>
              <div>
                <CardTitle>Research Copilot</CardTitle>
                <CardDescription>AI-powered research assistant grounded in your library</CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
            <ScrollArea className="flex-1 p-4">
              {!selectedSession && displayMessages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-8">
                  <div className="p-4 rounded-full bg-primary/10 mb-6">
                    <Sparkles className="w-12 h-12 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Welcome to Research Copilot</h3>
                  <p className="text-muted-foreground mb-6 max-w-md">
                    Ask questions about your research papers, get summaries, compare methodologies, and discover insights across your library.
                  </p>
                  
                  <div className="grid md:grid-cols-2 gap-3 w-full max-w-2xl">
                    {suggestedPrompts.map((prompt, i) => (
                      <Button
                        key={i}
                        variant="outline"
                        className="h-auto py-3 px-4 text-left justify-start"
                        onClick={() => handlePromptClick(prompt)}
                        data-testid={`button-suggested-prompt-${i}`}
                      >
                        <Lightbulb className="w-4 h-4 mr-2 flex-shrink-0 text-primary" />
                        <span className="text-sm line-clamp-2">{prompt}</span>
                      </Button>
                    ))}
                  </div>

                  <div className="flex items-center gap-4 mt-8 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <BookOpen className="w-4 h-4" />
                      <span>Grounded in your papers</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <FileText className="w-4 h-4" />
                      <span>Cites sources</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 pb-4">
                  {loadingMessages ? (
                    Array(3).fill(0).map((_, i) => (
                      <div key={i} className={`flex ${i % 2 === 0 ? "justify-end" : "justify-start"}`}>
                        <Skeleton className="h-20 w-3/4 rounded-lg" />
                      </div>
                    ))
                  ) : (
                    displayMessages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[80%] rounded-lg p-4 ${
                            message.role === "user"
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted"
                          }`}
                        >
                          <p className="whitespace-pre-wrap">{message.content}</p>
                          {message.referencesUsed && message.referencesUsed.length > 0 && (
                            <div className="mt-3 pt-3 border-t border-border/50">
                              <p className="text-xs opacity-70 mb-1">Sources:</p>
                              <div className="flex flex-wrap gap-1">
                                {message.referencesUsed.map((ref, i) => (
                                  <Badge key={i} variant="secondary" className="text-xs">
                                    <FileText className="w-3 h-3 mr-1" />
                                    {ref}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </ScrollArea>

            <div className="border-t p-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Ask about your research papers..."
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSendMessage()}
                  disabled={sendMessageMutation.isPending}
                  data-testid="input-chat-message"
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={!inputMessage.trim() || sendMessageMutation.isPending}
                  data-testid="button-send-message"
                >
                  {sendMessageMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </KXPLayout>
  );
}
