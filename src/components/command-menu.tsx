import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  Copy,
  Hash,
  Moon,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import type { Project } from "../data/portfolio";
import type { ProfileState } from "../lib/use-github-sync";
import { GitHubIcon } from "./icons";

interface CommandMenuProps {
  open: boolean;
  profile: ProfileState;
  projects: Project[];
  onClose: () => void;
  onToggleTheme: () => void;
  onRefresh: () => void;
}

interface CommandItem {
  id: string;
  group: string;
  label: string;
  hint?: string;
  icon: React.ReactNode;
  action: () => void;
}

export function CommandMenu({
  open,
  profile,
  projects,
  onClose,
  onToggleTheme,
  onRefresh,
}: CommandMenuProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const items = useMemo<CommandItem[]>(() => {
    const base: CommandItem[] = [
      {
        id: "nav-top",
        group: "Sections",
        label: "Go to top",
        icon: <Hash className="size-3.5" />,
        action: () => {
          document.getElementById("top")?.scrollIntoView({ behavior: "smooth" });
          onClose();
        },
      },
      {
        id: "nav-projects",
        group: "Sections",
        label: "Go to Projects",
        icon: <Hash className="size-3.5" />,
        action: () => {
          document
            .getElementById("projects")
            ?.scrollIntoView({ behavior: "smooth" });
          onClose();
        },
      },
      {
        id: "nav-stack",
        group: "Sections",
        label: "Go to Stack",
        icon: <Hash className="size-3.5" />,
        action: () => {
          document
            .getElementById("stack")
            ?.scrollIntoView({ behavior: "smooth" });
          onClose();
        },
      },
      {
        id: "nav-activity",
        group: "Sections",
        label: "Go to Activity",
        icon: <Hash className="size-3.5" />,
        action: () => {
          document
            .getElementById("activity")
            ?.scrollIntoView({ behavior: "smooth" });
          onClose();
        },
      },
      {
        id: "act-sync",
        group: "Actions",
        label: "Sync live GitHub data now",
        hint: "API",
        icon: <RefreshCw className="size-3.5" />,
        action: () => {
          onRefresh();
          onClose();
        },
      },
      {
        id: "act-theme",
        group: "Actions",
        label: "Toggle light / dark theme",
        hint: "D",
        icon: <Moon className="size-3.5" />,
        action: () => {
          onToggleTheme();
          onClose();
        },
      },
      {
        id: "act-github",
        group: "Actions",
        label: "Open GitHub profile",
        hint: `@${profile.handle}`,
        icon: <GitHubIcon className="size-3.5" />,
        action: () => {
          window.open(profile.githubUrl, "_blank", "noopener,noreferrer");
          onClose();
        },
      },
      {
        id: "act-copy",
        group: "Actions",
        label: "Copy GitHub URL",
        icon: <Copy className="size-3.5" />,
        action: () => {
          void navigator.clipboard?.writeText(profile.githubUrl);
          onClose();
        },
      },
    ];

    const projectItems: CommandItem[] = projects.map((p) => ({
      id: `proj-${p.id}`,
      group: "Projects",
      label: p.title,
      hint: p.language,
      icon: <ArrowUpRight className="size-3.5" />,
      action: () => {
        window.open(p.liveUrl ?? p.repoUrl, "_blank", "noopener,noreferrer");
        onClose();
      },
    }));

    return [...base, ...projectItems];
  }, [onClose, onRefresh, onToggleTheme, profile, projects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        (item.hint?.toLowerCase().includes(q) ?? false)
    );
  }, [items, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, CommandItem[]>();
    for (const item of filtered) {
      const list = map.get(item.group) ?? [];
      list.push(item);
      map.set(item.group, list);
    }
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-100 flex items-start justify-center bg-black/45 px-4 pt-[12vh] backdrop-blur-[2px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Command menu"
        >
          <motion.div
            className="w-full max-w-lg border border-border bg-background shadow-2xl"
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 border-b border-line px-3.5 py-3">
              <Search className="size-4 shrink-0 text-muted-foreground" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to a section, project, or action..."
                className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close command menu"
                className="inline-flex size-6 items-center justify-center text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              {grouped.length === 0 ? (
                <p className="py-8 text-center font-mono text-xs text-muted-foreground">
                  No matches for &ldquo;{query}&rdquo;
                </p>
              ) : (
                grouped.map(([group, groupItems]) => (
                  <div key={group} className="mb-2 last:mb-0">
                    <div className="px-2.5 py-1.5 font-mono text-[10px] font-medium tracking-wider text-muted-foreground uppercase">
                      {group}
                    </div>
                    {groupItems.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={item.action}
                        className="flex w-full items-center gap-2.5 px-2.5 py-2 text-left text-sm text-foreground transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
                      >
                        <span className="text-muted-foreground">
                          {item.icon}
                        </span>
                        <span className="flex-1 truncate">{item.label}</span>
                        {item.hint && (
                          <span className="font-mono text-[11px] text-muted-foreground">
                            {item.hint}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center justify-between border-t border-line bg-surface/60 px-3.5 py-2 font-mono text-[10px] text-muted-foreground">
              <span>Press Esc to close</span>
              <span>{profile.handle}</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
