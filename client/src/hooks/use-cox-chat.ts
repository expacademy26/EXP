// Custom hook for CyberTech Enterprise (COX) chat state management
import { useState, useCallback, useRef, useEffect } from "react";

export interface CoxAgent {
  slug: string;
  name: string;
  title: string;
  icon: string;
  color: string;
}

export interface CoxMessage {
  id: string;
  role: "user" | "agent";
  content: string;
  agentSlug: string;
  timestamp: Date;
}

const ONBOARDING_KEY = "cybertech_onboarded";

export function useCoxChat() {
  const [isOnboarded, setIsOnboarded] = useState<boolean>(() => {
    return localStorage.getItem(ONBOARDING_KEY) === "true";
  });
  const [activeAgent, setActiveAgent] = useState<string>("priya");
  const [messagesByAgent, setMessagesByAgent] = useState<Record<string, CoxMessage[]>>({});
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const abortControllerRef = useRef<AbortController | null>(null);

  // Count user messages sent to Priya
  const priyaUserMessageCount = (messagesByAgent["priya"] || []).filter(
    (m) => m.role === "user"
  ).length;

  const canCompleteOnboarding = !isOnboarded && priyaUserMessageCount >= 3;

  const completeOnboarding = useCallback(() => {
    localStorage.setItem(ONBOARDING_KEY, "true");
    setIsOnboarded(true);
  }, []);

  const selectAgent = useCallback(
    (slug: string) => {
      if (!isOnboarded && slug !== "priya") return;
      setActiveAgent(slug);
    },
    [isOnboarded]
  );

  const getAgentMessages = useCallback(
    (agentSlug: string): CoxMessage[] => {
      return messagesByAgent[agentSlug] || [];
    },
    [messagesByAgent]
  );

  const sendMessage = useCallback(
    async (message: string, agentSlug: string) => {
      if (isStreaming) return;

      // Add user message immediately
      const userMsg: CoxMessage = {
        id: `user-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        role: "user",
        content: message,
        agentSlug,
        timestamp: new Date(),
      };

      setMessagesByAgent((prev) => ({
        ...prev,
        [agentSlug]: [...(prev[agentSlug] || []), userMsg],
      }));

      setIsStreaming(true);
      setStreamingContent("");

      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const response = await fetch("/api/cox/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ agent: agentSlug, message }),
          credentials: "include",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const reader = response.body!.getReader();
        const decoder = new TextDecoder();
        let fullContent = "";
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          // Keep the last potentially incomplete line in the buffer
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const data = line.slice(6).trim();
              if (data === "[DONE]") {
                break;
              }
              try {
                const parsed = JSON.parse(data);
                if (parsed.content) {
                  fullContent += parsed.content;
                  setStreamingContent(fullContent);
                }
              } catch {
                // Skip malformed JSON chunks
              }
            }
          }
        }

        // Finalize the agent message
        if (fullContent) {
          const agentMsg: CoxMessage = {
            id: `agent-${Date.now()}-${Math.random().toString(36).slice(2)}`,
            role: "agent",
            content: fullContent,
            agentSlug,
            timestamp: new Date(),
          };

          setMessagesByAgent((prev) => ({
            ...prev,
            [agentSlug]: [...(prev[agentSlug] || []), agentMsg],
          }));
        }
      } catch (error: any) {
        if (error.name !== "AbortError") {
          // Add error message
          const errorMsg: CoxMessage = {
            id: `error-${Date.now()}`,
            role: "agent",
            content: "Sorry, I couldn't process your message. Please try again.",
            agentSlug,
            timestamp: new Date(),
          };
          setMessagesByAgent((prev) => ({
            ...prev,
            [agentSlug]: [...(prev[agentSlug] || []), errorMsg],
          }));
        }
      } finally {
        setIsStreaming(false);
        setStreamingContent("");
        abortControllerRef.current = null;
      }
    },
    [isStreaming]
  );

  // Send Priya's welcome message on first mount (if not onboarded and no messages yet)
  useEffect(() => {
    if (!isOnboarded && !messagesByAgent["priya"]?.length) {
      const welcomeMsg: CoxMessage = {
        id: "priya-welcome",
        role: "agent",
        content:
          "Welcome to CyberTech Enterprise! I am Priya Sharma, your HR Manager. Before I can give you access to the team, I need to get you onboarded. What is your name and what brings you to cybersecurity?",
        agentSlug: "priya",
        timestamp: new Date(),
      };
      setMessagesByAgent((prev) => ({
        ...prev,
        priya: [welcomeMsg],
      }));
    }
  }, []); // Only run on mount

  // Cleanup abort controller on unmount
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  return {
    isOnboarded,
    activeAgent,
    isStreaming,
    streamingContent,
    priyaUserMessageCount,
    canCompleteOnboarding,
    completeOnboarding,
    selectAgent,
    getAgentMessages,
    sendMessage,
  };
}
