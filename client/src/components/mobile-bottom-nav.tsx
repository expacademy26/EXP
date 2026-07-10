// Mobile-only bottom navigation for switching between the main platforms
// (Home hub + LXP/TXP/KXP/EXP). Rendered by each platform layout; hidden on md+.
import { Link, useLocation } from "wouter";
import { Home } from "lucide-react";
import { PLATFORMS } from "@/constants/platforms";

export function MobileBottomNav() {
  const [location] = useLocation();

  const isHome = location === "/" || location === "/dashboard";

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background/95 backdrop-blur pb-[env(safe-area-inset-bottom)] md:hidden"
      data-testid="mobile-bottom-nav"
    >
      <div className="flex items-stretch justify-around">
        <Link href="/dashboard">
          <div
            className={`flex flex-col items-center gap-0.5 px-3 py-2 cursor-pointer ${
              isHome ? "text-primary" : "text-muted-foreground"
            }`}
            data-testid="mobile-nav-home"
          >
            <Home className="w-5 h-5" />
            <span className="text-[10px] font-medium">Home</span>
          </div>
        </Link>
        {PLATFORMS.map((platform) => {
          const active = location.startsWith(platform.link);
          return (
            <Link key={platform.id} href={platform.link}>
              <div
                className={`flex flex-col items-center gap-0.5 px-3 py-2 cursor-pointer ${
                  active ? "" : "opacity-60 grayscale"
                }`}
                data-testid={`mobile-nav-${platform.id}`}
              >
                <img
                  src={platform.iconPath}
                  alt={platform.title}
                  className="w-5 h-5"
                />
                <span
                  className={`text-[10px] font-medium ${
                    active ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  {platform.title}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
