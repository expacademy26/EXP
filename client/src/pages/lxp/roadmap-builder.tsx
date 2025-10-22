// LXP Career Roadmap Builder with AI Tutor integration
import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Link } from "wouter";
import { ArrowLeft, Sparkles, Send, MessageSquare, Loader2 } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function RoadmapBuilder() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [targetRole, setTargetRole] = useState("");
  const [passion, setPassion] = useState("");
  const [strengths, setStrengths] = useState("");
  const [aiQuestion, setAiQuestion] = useState("");
  const [chatHistory, setChatHistory] = useState<Array<{ role: string; content: string }>>([]);

  const createRoadmapMutation = useMutation({
    mutationFn: async (data: { targetRole: string; passion: string; strengths: string }) => {
      await apiRequest("POST", "/api/roadmaps", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/roadmaps"] });
      toast({
        title: "Roadmap created!",
        description: "Your career roadmap has been saved",
      });
      setTargetRole("");
      setPassion("");
      setStrengths("");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const aiChatMutation = useMutation({
    mutationFn: async (message: string) => {
      const response = await apiRequest<{ response: string }>("POST", "/api/ai-tutor/chat", { message });
      return response.response;
    },
    onSuccess: (response) => {
      setChatHistory(prev => [...prev, { role: "assistant", content: response }]);
      setAiQuestion("");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleAskAI = () => {
    if (!aiQuestion.trim()) return;
    setChatHistory(prev => [...prev, { role: "user", content: aiQuestion }]);
    aiChatMutation.mutate(aiQuestion);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link href="/lxp/courses">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">Career Roadmap Builder</h1>
              <p className="text-sm text-muted-foreground">Plan your path to success with AI guidance</p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Roadmap Form */}
          <Card>
            <CardHeader>
              <CardTitle>Build Your Roadmap</CardTitle>
              <CardDescription>Define your career goals and aspirations</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Target Role</label>
                <Input
                  placeholder="e.g., Full Stack Developer, Data Scientist"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  data-testid="input-target-role"
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Your Passion</label>
                <Textarea
                  placeholder="What excites you? What do you love doing?"
                  value={passion}
                  onChange={(e) => setPassion(e.target.value)}
                  className="min-h-24"
                  data-testid="input-passion"
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Your Strengths</label>
                <Textarea
                  placeholder="What are you good at? What comes naturally to you?"
                  value={strengths}
                  onChange={(e) => setStrengths(e.target.value)}
                  className="min-h-24"
                  data-testid="input-strengths"
                />
              </div>

              <Button
                onClick={() => createRoadmapMutation.mutate({ targetRole, passion, strengths })}
                disabled={!targetRole || !passion || !strengths || createRoadmapMutation.isPending}
                className="w-full"
                data-testid="button-create-roadmap"
              >
                {createRoadmapMutation.isPending ? "Creating..." : "Create Roadmap"}
              </Button>
            </CardContent>
          </Card>

          {/* AI Tutor Chat */}
          <Card className="flex flex-col">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                AI Career Tutor
              </CardTitle>
              <CardDescription>Get personalized career guidance and advice</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col">
              <ScrollArea className="flex-1 h-[400px] pr-4 mb-4">
                <div className="space-y-4">
                  {chatHistory.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>Ask me anything about career planning, skills, or courses!</p>
                    </div>
                  ) : (
                    chatHistory.map((msg, idx) => (
                      <div
                        key={idx}
                        className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[80%] rounded-lg p-3 ${
                            msg.role === "user"
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted"
                          }`}
                        >
                          <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                        </div>
                      </div>
                    ))
                  )}
                  {aiChatMutation.isPending && (
                    <div className="flex justify-start">
                      <div className="bg-muted rounded-lg p-3">
                        <Loader2 className="w-5 h-5 animate-spin" />
                      </div>
                    </div>
                  )}
                </div>
              </ScrollArea>

              <div className="flex gap-2">
                <Input
                  placeholder="Ask the AI Tutor..."
                  value={aiQuestion}
                  onChange={(e) => setAiQuestion(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleAskAI()}
                  data-testid="input-ai-question"
                />
                <Button
                  onClick={handleAskAI}
                  disabled={!aiQuestion.trim() || aiChatMutation.isPending}
                  data-testid="button-ask-ai"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
