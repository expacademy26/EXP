// CyberTech Enterprise — Chat Window
// Right-side chat area with SSE streaming display, typing indicator, and message input
import { useState, useRef, useEffect } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, Loader2 } from "lucide-react";
import type { CoxAgent, CoxMessage } from "@/hooks/use-cox-chat";

interface ChatWindowProps {
  agent: CoxAgent;
  messages: CoxMessage[];
  isStreaming: boolean;
  streamingContent: string;
  onSendMessage: (message: string) => void;
}

// Map agent color to Tailwind gradient classes
const agentGradients: Record<string, string> = {
  pink: "from-pink-500 to-rose-600",
  gold: "from-amber-500 to-yellow-600",
  blue: "from-blue-500 to-indigo-600",
  gray: "from-gray-500 to-slate-600",
  cyan: "from-cyan-500 to-teal-600",
  green: "from-emerald-500 to-green-600",
  red: "from-red-500 to-rose-700",
  purple: "from-purple-500 to-violet-600",
  orange: "from-orange-500 to-amber-600",
  teal: "from-teal-500 to-cyan-600",
};

export function ChatWindow({
  agent,
  messages,
  isStreaming,
  streamingContent,
  onSendMessage,
}: ChatWindowProps) {
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const gradient = agentGradients[agent.color] || agentGradients.gray;

  // Auto-scroll to bottom on new messages or streaming content
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingContent]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || isStreaming) return;
    onSendMessage(trimmed);
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Chat header */}
      <div className={`bg-gradient-to-r ${gradient} p-4 rounded-t-lg`}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-lg">
            {agent.icon}
          </div>
          <div className="text-white">
            <h3 className="font-semibold">{agent.name}</h3>
            <p className="text-sm text-white/80">{agent.title}</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs text-white/70">Online</span>
          </div>
        </div>
      </div>

      {/* Messages area */}
      <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
        <div className="space-y-4 pb-2">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {/* Agent avatar for agent messages */}
              {msg.role === "agent" && (
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm shrink-0 mr-2 mt-1">
                  {agent.icon}
                </div>
              )}

              <div
                className={`
                  max-w-[80%] rounded-2xl px-4 py-3 shadow-sm
                  ${msg.role === "user"
                    ? "bg-primary text-primary-foreground rounded-br-md"
                    : "bg-muted rounded-bl-md"
                  }
                `}
              >
                <p className="whitespace-pre-wrap text-sm leading-relaxed">{msg.content}</p>
                <span className="text-[10px] opacity-50 mt-1 block">
                  {msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>
            </div>
          ))}

          {/* Streaming message (currently being received) */}
          {isStreaming && streamingContent && (
            <div className="flex justify-start">
              <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm shrink-0 mr-2 mt-1">
                {agent.icon}
              </div>
              <div className="max-w-[80%] rounded-2xl rounded-bl-md bg-muted px-4 py-3 shadow-sm">
                <p className="whitespace-pre-wrap text-sm leading-relaxed">
                  {streamingContent}
                  <span className="inline-block w-1.5 h-4 bg-foreground/70 animate-pulse ml-0.5 align-text-bottom rounded-sm" />
                </p>
              </div>
            </div>
          )}

          {/* Typing indicator (streaming but no content yet) */}
          {isStreaming && !streamingContent && (
            <div className="flex justify-start items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm shrink-0">
                {agent.icon}
              </div>
              <div className="bg-muted rounded-2xl rounded-bl-md px-4 py-3 shadow-sm">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 rounded-full bg-foreground/40 animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-2 h-2 rounded-full bg-foreground/40 animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-2 h-2 rounded-full bg-foreground/40 animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                  <span className="text-xs">{agent.name.split(" ")[0]} is typing...</span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Message input */}
      <div className="border-t p-4 bg-card">
        <div className="flex gap-2 items-center">
          <Input
            placeholder={`Message ${agent.name.split(" ")[0]}...`}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isStreaming}
            className="flex-1"
            data-testid="input-cox-message"
          />
          <Button
            onClick={handleSend}
            disabled={!input.trim() || isStreaming}
            size="icon"
            className={`bg-gradient-to-r ${gradient} hover:opacity-90 text-white shadow-lg transition-all duration-200`}
            data-testid="button-cox-send"
          >
            {isStreaming ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
