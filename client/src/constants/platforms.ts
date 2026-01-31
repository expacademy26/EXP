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
    bgColor: "bg-blue-500/20",
    textColor: "text-blue-600 dark:text-blue-400",
    link: "/lxp",
  },
  {
    id: "txp",
    title: "TXP",
    subtitle: "Thread Exchange Platform",
    description: "Role-aware discussions across Students, Educators, Mentors, Partners & Institutions",
    iconPath: txpIcon,
    bgColor: "bg-green-500/20",
    textColor: "text-green-600 dark:text-green-400",
    link: "/txp",
  },
  {
    id: "kxp",
    title: "KXP",
    subtitle: "Knowledge Exchange Platform",
    description: "Ask questions, share knowledge, and learn from the community",
    iconPath: kxpIcon,
    bgColor: "bg-amber-500/20",
    textColor: "text-amber-600 dark:text-amber-400",
    link: "/kxp",
  },
  {
    id: "exp",
    title: "EXP",
    subtitle: "Experiential Portfolio",
    description: "Showcase achievements, skills, and blockchain-verified certificates (NFTs)",
    iconPath: expIcon,
    bgColor: "bg-red-500/20",
    textColor: "text-red-600 dark:text-red-400",
    link: "/exp",
  },
];

// Helper to get platform by ID
export function getPlatformById(id: string): Platform | undefined {
  return PLATFORMS.find((p) => p.id === id);
}
