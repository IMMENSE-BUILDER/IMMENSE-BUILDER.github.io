import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Activity,
  AlarmClock,
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  ChevronsUpDown,
  Code2,
  Crosshair,
  Dices,
  Eye,
  FolderOpen,
  Gamepad2,
  GitFork,
  Layers,
  Lock,
  Map as MapIcon,
  Palette,
  Palmtree,
  Radio,
  Star,
  Terminal,
} from "lucide-react";
import type { Project, ProjectCategory } from "../data/portfolio";
import type { ProfileState } from "../lib/use-github-sync";
import { cn } from "../lib/utils";
import { GitHubIcon } from "./icons";
import {
  IconTile,
  Panel,
  PanelHeader,
  PanelTitle,
  PanelTitleSup,
  Tag,
} from "./primitives";

const CATEGORY_TABS: { id: ProjectCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "apps", label: "Apps & UI" },
  { id: "games", label: "3D & Games" },
  { id: "systems", label: "Tools & Mobile" },
];

const INITIAL_VISIBLE = 5;

function getProjectIcon(icon: Project["icon"]) {
  switch (icon) {
    case "palette":
      return <Palette />;
    case "layers":
      return <Layers />;
    case "lock":
      return <Lock />;
    case "alarm":
      return <AlarmClock />;
    case "activity":
      return <Activity />;
    case "crosshair":
      return <Crosshair />;
    case "map":
      return <MapIcon />;
    case "palmtree":
      return <Palmtree />;
    case "radio":
      return <Radio />;
    case "dices":
      return <Dices />;
    case "eye":
      return <Eye />;
    case "book":
      return <BookOpen />;
    case "gamepad":
      return <Gamepad2 />;
    case "terminal":
      return <Terminal />;
    case "code":
      return <Code2 />;
  }
}

interface ProjectsProps {
  profile: ProfileState;
  projects: Project[];
}

export function Projects({ profile, projects }: ProjectsProps) {
  const [category, setCategory] = useState<ProjectCategory>("all");
  const [showAll, setShowAll] = useState(false);

  const filtered = useMemo(() => {
    if (category === "all") return projects;
    return projects.filter((p) => p.category === category);
  }, [category, projects]);

  const visibleProjects =
    category === "all" && !showAll
      ? filtered.slice(0, INITIAL_VISIBLE)
      : filtered;

  const hasMore = category === "all" && filtered.length > INITIAL_VISIBLE;

  return (
    <Panel id="projects">
      <PanelHeader className="flex flex-wrap items-center justify-between gap-3">
        <PanelTitle>
          <a href="#projects" className="hover:opacity-80">
            Projects
          </a>
          <PanelTitleSup>({filtered.length})</PanelTitleSup>
        </PanelTitle>

        <div
          className="flex flex-wrap gap-1"
          role="tablist"
          aria-label="Filter projects by category"
        >
          {CATEGORY_TABS.map((tab) => {
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setCategory(tab.id);
                  if (tab.id !== "all") setShowAll(true);
                }}
                className={cn(
                  "h-7 border px-2.5 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </PanelHeader>

      <ul>
        {visibleProjects.map((project) => (
          <li key={project.id} className="border-b border-line last:border-b-0">
            <ProjectItem project={project} />
          </li>
        ))}
      </ul>

      {hasMore && (
        <div className="flex items-center justify-center border-t border-line py-3.5">
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="eink-btn h-8 gap-2 px-3 font-mono text-xs"
          >
            <span>
              {showAll
                ? "Show fewer"
                : `Show ${filtered.length - INITIAL_VISIBLE} more`}
            </span>
            <ChevronDown
              className={cn(
                "size-3.5 transition-transform duration-200",
                showAll && "rotate-180"
              )}
            />
          </button>
        </div>
      )}

      <div className="flex items-center justify-between gap-2 border-t border-line bg-surface/60 px-4 py-2.5 text-xs text-muted-foreground">
        <span className="font-mono">
          Auto-synced from public original repos
        </span>
        <a
          href={`${profile.githubUrl}?tab=repositories`}
          target="_blank"
          rel="noopener noreferrer"
          className="link-underline inline-flex items-center gap-1 font-mono text-foreground"
        >
          View all {profile.stats.publicRepos} on GitHub
          <ArrowUpRight className="size-3.5" />
        </a>
      </div>
    </Panel>
  );
}

function ProjectItem({ project }: { project: Project }) {
  const [open, setOpen] = useState(Boolean(project.defaultOpen));

  return (
    <div>
      <div className="relative flex items-center transition-colors hover:bg-accent-muted">
        <div className="mx-4 shrink-0">
          <IconTile>{getProjectIcon(project.icon)}</IconTile>
        </div>

        <div className="flex min-w-0 flex-1 items-center gap-2 border-l border-dashed border-line px-4 py-3.5">
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            className="min-w-0 flex-1 text-left focus-visible:outline-none"
          >
            <span className="absolute inset-0" aria-hidden />
            <div className="mb-0.5 flex flex-wrap items-center gap-2">
              <h3 className="leading-snug font-medium text-foreground">
                {project.title}
              </h3>
              {project.liveUrl && (
                <span
                  className="inline-flex items-center gap-1 border border-border bg-background px-1.5 py-px font-mono text-[10px]/tight text-muted-foreground"
                  title="Live deployment available"
                >
                  <span
                    className="size-1.5 rounded-full bg-success"
                    aria-hidden
                  />
                  live
                </span>
              )}
              {project.isAutoSynced && (
                <span className="inline-flex items-center border border-border bg-muted/50 px-1.5 py-px font-mono text-[10px]/tight text-muted-foreground">
                  synced
                </span>
              )}
              {project.stars ? (
                <span className="inline-flex items-center gap-0.5 font-mono text-[11px] text-muted-foreground tabular-nums">
                  <Star className="size-3" />
                  {project.stars}
                </span>
              ) : null}
              {project.forks ? (
                <span className="inline-flex items-center gap-0.5 font-mono text-[11px] text-muted-foreground tabular-nums">
                  <GitFork className="size-3" />
                  {project.forks}
                </span>
              ) : null}
            </div>

            <p className="truncate text-xs text-muted-foreground sm:text-sm">
              {project.subtitle}
              {project.period && (
                <span className="ml-2 font-mono text-xs text-muted-foreground/75 max-sm:hidden">
                  · {project.period}
                </span>
              )}
            </p>
          </button>

          <div className="relative z-10 flex shrink-0 items-center gap-1">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open live site for ${project.title}`}
                title="Open live site"
                className="inline-flex size-7 items-center justify-center text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <ArrowUpRight className="size-4" />
              </a>
            )}
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`View ${project.title} repository on GitHub`}
              title="View on GitHub"
              className="inline-flex size-7 items-center justify-center text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <GitHubIcon className="size-3.5" />
            </a>
            <span
              className="inline-flex size-7 items-center justify-center text-muted-foreground"
              aria-hidden
            >
              <ChevronsUpDown className="size-3.5" />
            </span>
          </div>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="space-y-3 border-t border-line bg-surface/40 px-4 py-4">
              <p className="text-sm/relaxed text-foreground/90 text-pretty">
                {project.description}
              </p>

              {project.topLevel.length > 0 && (
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1 text-foreground/80">
                    <FolderOpen className="size-3" />
                    root:
                  </span>
                  {project.topLevel.map((entry, idx) => (
                    <span key={entry}>
                      {entry}
                      {idx < project.topLevel.length - 1 ? " ·" : ""}
                    </span>
                  ))}
                </div>
              )}

              {project.tags.length > 0 && (
                <ul className="flex flex-wrap gap-1.5">
                  {project.tags.map((tag) => (
                    <li key={tag}>
                      <Tag>{tag}</Tag>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
