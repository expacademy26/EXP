// CyberTech Enterprise — Virtual Company Chat Page
// /lxp/cox/cybertech/chat
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import {
  Building2,
  ArrowLeft,
  Shield,
  PanelLeftClose,
  PanelLeft,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useCoxChat, type CoxAgent } from "@/hooks/use-cox-chat";
import { AgentSidebar } from "@/components/cox/agent-sidebar";
import { ChatWindow } from "@/components/cox/chat-window";

export default function CoxChatPage() {
  const {
    isOnboarded,
    activeAgent,
    isStreaming,
    streamingContent,
    canCompleteOnboarding,
    completeOnboarding,
    selectAgent,
    getAgentMessages,
    sendMessage,
  } = useCoxChat();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Fetch agent list from the server
  const { data: agents = [], isLoading: agentsLoading } = useQuery<CoxAgent[]>({
    queryKey: ["/api/cox/agents"],
  });

  // Resolve current active agent object
  const currentAgent = agents.find((a) => a.slug === activeAgent) || {
    slug: "priya",
    name: "Priya Sharma",
    title: "HR Manager",
    icon: "👩‍💼",
    color: "pink",
  };

  const currentMessages = getAgentMessages(activeAgent);

  const handleSend = (message: string) => {
    sendMessage(message, activeAgent);
  };

  const handleSelectAgent = (slug: string) => {
    selectAgent(slug);
    setSidebarOpen(false); // Close mobile sidebar
  };

  if (agentsLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="border-b bg-card">
          <div className="container mx-auto px-4 py-4">
            <Skeleton className="h-8 w-64 mb-2" />
            <Skeleton className="h-4 w-48" />
          </div>
        </div>
        <div className="container mx-auto px-4 py-6">
          <div className="flex gap-4 h-[calc(100vh-140px)]">
            <Skeleton className="w-72 h-full rounded-lg hidden md:block" />
            <Skeleton className="flex-1 h-full rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b bg-card shrink-0">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/lxp/coe">
                <Button variant="ghost" size="icon" data-testid="button-back-coe-hub">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div className="p-2 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 text-white">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-lg font-bold">🏢 CyberTech Enterprise</h1>
                  <Badge variant="outline" className="text-xs hidden sm:inline-flex">
                    Virtual Company
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  {isOnboarded
                    ? "Full access — chat with any team member"
                    : "HR Onboarding — complete to unlock team access"}
                </p>
              </div>
            </div>

            {/* Mobile sidebar toggle */}
            <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="md:hidden"
                  data-testid="button-mobile-sidebar"
                >
                  <PanelLeft className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-80 p-0">
                <AgentSidebar
                  agents={agents}
                  activeAgent={activeAgent}
                  isOnboarded={isOnboarded}
                  canCompleteOnboarding={canCompleteOnboarding}
                  onSelectAgent={handleSelectAgent}
                  onCompleteOnboarding={completeOnboarding}
                />
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden">
        <div className="container mx-auto px-4 py-4 flex gap-4 h-[calc(100vh-73px)]">
          {/* Desktop sidebar */}
          <Card className="w-72 shrink-0 hidden md:flex flex-col overflow-hidden">
            <AgentSidebar
              agents={agents}
              activeAgent={activeAgent}
              isOnboarded={isOnboarded}
              canCompleteOnboarding={canCompleteOnboarding}
              onSelectAgent={handleSelectAgent}
              onCompleteOnboarding={completeOnboarding}
            />
          </Card>

          {/* Chat window */}
          <Card className="flex-1 flex flex-col overflow-hidden">
            <ChatWindow
              agent={currentAgent}
              messages={currentMessages}
              isStreaming={isStreaming}
              streamingContent={streamingContent}
              onSendMessage={handleSend}
            />
          </Card>
        </div>
      </div>
    </div>
  );
}
