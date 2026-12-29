import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import type { ProfileState } from "../lib/use-github-sync";
import { GitHubIcon } from "./icons";

interface SiteHeaderProps {
  profile: ProfileState;
  onOpenCommand: () => void;
  onToggleTheme: () => void;
}

export function SiteHeader({
  profile,
  onOpenCommand,
  onToggleTheme,
}: SiteHeaderProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 h-(--header-height) max-w-screen overflow-x-clip bg-background/90 px-2 pt-1 backdrop-blur-md transition-colors ${
        scrolled ? "border-b border-line/60" : ""
      }`}
    >
      <div className="screen-line-top screen-line-bottom mx-auto flex h-full items-center gap-2 border-x border-x-line pr-2 pl-4 sm:gap-4 md:max-w-3xl">
        <a
          href="#top"
          aria-label={`${profile.name} home`}
          className="flex shrink-0 items-center gap-2 text-foreground transition-opacity hover:opacity-75"
        >
          <SKCompactMark className="h-5 w-auto" />
        </a>

        <div className="flex-1" />

        <nav className="hidden items-center gap-4 sm:flex" aria-label="Primary">
          <a
            href="#projects"
            className="text-sm font-medium tracking-wide text-muted-foreground transition-colors hover:text-foreground"
          >
            Projects
          </a>
          <a
            href="#stack"
            className="text-sm font-medium tracking-wide text-muted-foreground transition-colors hover:text-foreground"
          >
            Stack
          </a>
          <a
            href="#activity"
            className="text-sm font-medium tracking-wide text-muted-foreground transition-colors hover:text-foreground"
          >
            Activity
          </a>
        </nav>

        <div className="flex items-center">
          <span
            className="mx-2 hidden h-5 w-px bg-border sm:inline-block"
            aria-hidden
          />

          <button
            type="button"
            onClick={onOpenCommand}
            aria-label="Open command menu"
            className="inline-flex h-8 items-center gap-2 rounded-none border border-border bg-muted/40 px-2.5 font-mono text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Search className="size-3.5" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden border border-border bg-background px-1 py-px text-[10px]/none text-muted-foreground sm:inline">
              ⌘K
            </kbd>
          </button>

          <span className="mx-2 inline-block h-5 w-px bg-border" aria-hidden />

          <a
            href={profile.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open GitHub profile"
            title={`GitHub · ${profile.stats.publicRepos} public repos`}
            className="inline-flex h-8 items-center gap-1.5 rounded-none px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <GitHubIcon className="size-4" />
            <span className="hidden font-mono tabular-nums min-[26rem]:inline">
              {profile.stats.originalPublicRepos}
            </span>
          </a>

          <span className="mx-1.5 inline-block h-5 w-px bg-border" aria-hidden />

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle light and dark theme (D)"
            title="Toggle theme (D)"
            className="inline-flex size-8 items-center justify-center rounded-none text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <DarkSideIcon className="size-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
}

function SKCompactMark({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 46 20"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path d="M0 0h16v4H4v4h12v12H0v-4h12v-4H0V0Z" />
      <path d="M22 0h4v8l8-8h6l-9 9.5L40 20h-6l-8-8.5V20h-4V0Z" />
      <rect x="42" y="16" width="4" height="4" opacity="0.45" />
    </svg>
  );
}

function DarkSideIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 32 32"
      fill="currentColor"
      aria-hidden
    >
      <path
        d="M16 .5C7.4.5.5 7.4.5 16S7.4 31.5 16 31.5 31.5 24.6 31.5 16 24.6.5 16 .5zm0 28.1V3.4C23 3.4 28.6 9 28.6 16S23 28.6 16 28.6z"
        className="origin-center transition-transform duration-500 ease-[ease] dark:rotate-180"
      />
    </svg>
  );
}
