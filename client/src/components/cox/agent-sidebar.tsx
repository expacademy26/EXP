// CyberTech Enterprise — Agent Sidebar
// Shows all 12 agents, locked/unlocked based on onboarding state
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Lock, CheckCircle } from "lucide-react";
import type { CoxAgent } from "@/hooks/use-cox-chat";

interface AgentSidebarProps {
  agents: CoxAgent[];
  activeAgent: string;
  isOnboarded: boolean;
  canCompleteOnboarding: boolean;
  onSelectAgent: (slug: string) => void;
  onCompleteOnboarding: () => void;
}

// Map color names to Tailwind ring/bg classes for the active indicator
const colorMap: Record<string, { bg: string; ring: string; text: string }> = {
  pink: { bg: "bg-pink-500/10", ring: "ring-pink-500", text: "text-pink-500" },
  gold: { bg: "bg-amber-500/10", ring: "ring-amber-500", text: "text-amber-500" },
  blue: { bg: "bg-blue-500/10", ring: "ring-blue-500", text: "text-blue-500" },
  gray: { bg: "bg-gray-500/10", ring: "ring-gray-500", text: "text-gray-500" },
  cyan: { bg: "bg-cyan-500/10", ring: "ring-cyan-500", text: "text-cyan-500" },
  green: { bg: "bg-emerald-500/10", ring: "ring-emerald-500", text: "text-emerald-500" },
  red: { bg: "bg-red-500/10", ring: "ring-red-500", text: "text-red-500" },
  purple: { bg: "bg-purple-500/10", ring: "ring-purple-500", text: "text-purple-500" },
  orange: { bg: "bg-orange-500/10", ring: "ring-orange-500", text: "text-orange-500" },
  teal: { bg: "bg-teal-500/10", ring: "ring-teal-500", text: "text-teal-500" },
};

export function AgentSidebar({
  agents,
  activeAgent,
  isOnboarded,
  canCompleteOnboarding,
  onSelectAgent,
  onCompleteOnboarding,
}: AgentSidebarProps) {
  return (
    <div className="flex flex-col h-full">
      {/* Sidebar header */}
      <div className="p-4 border-b">
        <h2 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">
          Team Directory
        </h2>
        <p className="text-xs text-muted-foreground mt-1">
          {isOnboarded ? "12 agents available" : "Complete onboarding to unlock"}
        </p>
      </div>

      {/* Complete Onboarding button */}
      {canCompleteOnboarding && (
        <div className="p-3 border-b">
          <Button
            onClick={onCompleteOnboarding}
            className="w-full bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white shadow-lg shadow-emerald-500/25 transition-all duration-300"
            data-testid="button-complete-onboarding"
          >
            <CheckCircle className="w-4 h-4 mr-2" />
            Complete Onboarding ✅
          </Button>
        </div>
      )}

      {/* Agent list */}
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {agents.map((agent) => {
            const isLocked = !isOnboarded && agent.slug !== "priya";
            const isActive = activeAgent === agent.slug;
            const colors = colorMap[agent.color] || colorMap.gray;
            const isPriyaOnboarded = isOnboarded && agent.slug === "priya";

            return (
              <button
                key={agent.slug}
                onClick={() => !isLocked && onSelectAgent(agent.slug)}
                disabled={isLocked}
                data-testid={`agent-${agent.slug}`}
                className={`
                  w-full flex items-center gap-3 px-3 py-3 rounded-lg text-left transition-all duration-200
                  ${isLocked
                    ? "opacity-40 cursor-not-allowed"
                    : "hover:bg-accent cursor-pointer"
                  }
                  ${isActive ? `${colors.bg} ring-1 ${colors.ring}` : ""}
                `}
              >
                {/* Agent avatar/icon */}
                <div
                  className={`
                    w-10 h-10 rounded-full flex items-center justify-center text-lg shrink-0
                    ${isActive ? colors.bg : "bg-muted"}
                    transition-colors duration-200
                  `}
                >
                  {isLocked ? (
                    <Lock className="w-4 h-4 text-muted-foreground" />
                  ) : (
                    <span>{agent.icon}</span>
                  )}
                </div>

                {/* Agent info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm truncate">
                      {agent.name}
                    </span>
                    {isPriyaOnboarded && (
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground truncate block">
                    {isLocked ? "🔒 Locked" : agent.title}
                  </span>
                </div>

                {/* Status dot */}
                {!isLocked && (
                  <div className={`w-2 h-2 rounded-full shrink-0 ${isActive ? "bg-emerald-500 animate-pulse" : "bg-emerald-500/50"}`} />
                )}
              </button>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}
