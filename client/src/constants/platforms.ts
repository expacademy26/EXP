// Centralized platform metadata and icon management
// To change icons: replace the SVG files in client/src/assets/icons/
// No code changes needed - just swap the icon files!

import lxpIcon from "@/assets/icons/lxp.svg";
import txpIcon from "@/assets/icons/txp.svg";
import kxpIcon from "@/assets/icons/kxp.svg";
import expIcon from "@/assets/icons/exp.svg";

export interface Platform {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  iconPath: string;
  bgColor: string;
  textColor: string;
  link: string;
}

export const PLATFORMS: Platform[] = [
  {
    id: "lxp",
    title: "LXP",
    subtitle: "Learning Experience Platform",
    description: "Explore courses, build AI-powered career roadmaps, and complete missions",
    iconPath: lxpIcon,
    bgColor: "bg-chart-1/10",
    textColor: "text-chart-1",
    link: "/lxp",
  },
  {
    id: "txp",
    title: "TXP",
    subtitle: "Tweet Exchange Platform",
    description: "Connect with peers, share insights, and join discussions",
    iconPath: txpIcon,
    bgColor: "bg-chart-2/10",
    textColor: "text-chart-2",
    link: "/txp",
  },
  {
    id: "kxp",
    title: "KXP",
    subtitle: "Knowledge Exchange Platform",
    description: "Ask questions, share knowledge, and learn from the community",
    iconPath: kxpIcon,
    bgColor: "bg-chart-3/10",
    textColor: "text-chart-3",
    link: "/kxp",
  },
  {
    id: "exp",
    title: "EXP",
    subtitle: "Experiential Portfolio",
    description: "Showcase achievements, skills, and blockchain-verified certificates (NFTs)",
    iconPath: expIcon,
    bgColor: "bg-chart-4/10",
    textColor: "text-chart-4",
    link: "/exp",
  },
];

// Helper to get platform by ID
export function getPlatformById(id: string): Platform | undefined {
  return PLATFORMS.find((p) => p.id === id);
}
