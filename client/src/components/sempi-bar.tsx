// SEMPI Bar - Role Exchange Signal indicator
// S=Students, E=Educators, M=Mentors, P=Partners, I=Institutions
import { useQuery } from "@tanstack/react-query";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { SempiData } from "@shared/schema";

interface SempiBarProps {
  sempi?: SempiData;
  postId?: string;
  threadId?: string;
  size?: "sm" | "md";
}

const SEMPI_CONFIG = [
  {
    key: "S" as const,
    label: "Students",
    activeClass: "bg-blue-500 text-white border-blue-500",
    dimClass: "bg-muted text-muted-foreground border-border",
    glowClass: "shadow-blue-500/30",
  },
  {
    key: "E" as const,
    label: "Educators",
    activeClass: "bg-purple-500 text-white border-purple-500",
    dimClass: "bg-muted text-muted-foreground border-border",
    glowClass: "shadow-purple-500/30",
  },
  {
    key: "M" as const,
    label: "Mentors",
    activeClass: "bg-green-500 text-white border-green-500",
    dimClass: "bg-muted text-muted-foreground border-border",
    glowClass: "shadow-green-500/30",
  },
  {
    key: "P" as const,
    label: "Partners",
    activeClass: "bg-orange-500 text-white border-orange-500",
    dimClass: "bg-muted text-muted-foreground border-border",
    glowClass: "shadow-orange-500/30",
  },
  {
    key: "I" as const,
    label: "Institutions",
    activeClass: "bg-teal-500 text-white border-teal-500",
    dimClass: "bg-muted text-muted-foreground border-border",
    glowClass: "shadow-teal-500/30",
  },
] as const;

function SempiDisplay({ sempi, size = "sm" }: { sempi: SempiData; size?: "sm" | "md" }) {
  const isCompact = size === "sm";
  const totalEngaged = sempi.S + sempi.E + sempi.M + sempi.P + sempi.I;

  return (
    <div className="flex items-center gap-2" data-testid="sempi-bar">
      <span className={`font-semibold tracking-widest text-muted-foreground uppercase shrink-0 ${isCompact ? "text-[9px]" : "text-[10px]"}`}>
        SEMPI
      </span>
      <div className="flex items-center gap-1">
        {SEMPI_CONFIG.map(({ key, label, activeClass, dimClass, glowClass }) => {
          const count = sempi[key];
          const isActive = count > 0;
          return (
            <Tooltip key={key}>
              <TooltipTrigger asChild>
                <div
                  data-testid={`sempi-${key.toLowerCase()}`}
                  className={`
                    flex flex-col items-center justify-center border rounded-md cursor-default transition-all
                    ${isCompact ? "w-7 h-7 min-w-[28px]" : "w-9 h-9 min-w-[36px]"}
                    ${isActive ? `${activeClass} shadow-md ${glowClass}` : dimClass}
                  `}
                >
                  <span className={`font-bold leading-none ${isCompact ? "text-[11px]" : "text-sm"}`}>
                    {key}
                  </span>
                  {isActive && (
                    <span className={`leading-none font-medium ${isCompact ? "text-[8px]" : "text-[9px]"}`}>
                      {count}
                    </span>
                  )}
                </div>
              </TooltipTrigger>
              <TooltipContent side="top" className="text-xs">
                {isActive
                  ? `${count} ${label} ${count === 1 ? "has" : "have"} engaged`
                  : `No ${label} engaged yet`}
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
      {!isCompact && totalEngaged > 0 && (
        <span className="text-xs text-muted-foreground ml-1">
          {totalEngaged} role{totalEngaged !== 1 ? "s" : ""} engaged
        </span>
      )}
    </div>
  );
}

export function SempiBar({ sempi: sempiProp, postId, threadId, size = "sm" }: SempiBarProps) {
  const apiPath = postId
    ? `/api/posts/${postId}/sempi`
    : threadId
    ? `/api/threads/${threadId}/sempi`
    : null;

  const { data: fetchedSempi } = useQuery<SempiData>({
    queryKey: [apiPath],
    enabled: !sempiProp && !!apiPath,
  });

  const sempi = sempiProp ?? fetchedSempi ?? { S: 0, E: 0, M: 0, P: 0, I: 0 };

  return <SempiDisplay sempi={sempi} size={size} />;
}
