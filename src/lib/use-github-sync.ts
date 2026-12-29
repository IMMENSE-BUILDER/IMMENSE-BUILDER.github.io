import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import staticContrib from "../data/contributions.json";
import staticSnapshot from "../data/live-snapshot.json";
import {
  CURATED_BY_REPO,
  PROFILE,
  type Project,
  type ProjectCategory,
} from "../data/portfolio";
import { formatPeriodFromIso } from "./time";

export interface ContributionDay {
  date: string;
  count: number;
  level: number;
}

export interface ContributionsState {
  source: string;
  snapshotDate: string;
  syncedAt: string;
  totalContributions: number;
  commits: number;
  pullRequests: number;
  issues: number;
  repositories: number;
  days: ContributionDay[];
}

export interface SnapshotRepo {
  name: string;
  description: string;
  language: string;
  repoUrl: string;
  liveUrl: string;
  stars: number;
  forks: number;
  topics: string[];
  createdAt: string;
  pushedAt: string;
  topLevel: string[];
}

export interface ProfileState {
  name: string;
  handle: string;
  bio: string;
  location: string;
  avatarUrl: string;
  githubUrl: string;
  joined: string;
  stats: {
    publicRepos: number;
    originalPublicRepos: number;
    forks: number;
    stars: number;
    liveDeployments: number;
  };
}

export interface SyncData {
  profile: ProfileState;
  projects: Project[];
  contributions: ContributionsState;
  syncedAt: string;
  syncStatus: "snapshot" | "syncing" | "live" | "offline";
  refresh: (force?: boolean) => Promise<void>;
}

const USERNAME = "IMMENSE-BUILDER";
const IGNORED_REPOS = new Set([
  USERNAME.toLowerCase(),
  `${USERNAME.toLowerCase()}.github.io`,
]);
const CACHE_KEY = "immense-builder-live-sync-v1";
const CACHE_TTL_MS = 2 * 60 * 1000; // 2 min cache to respect unauth GitHub rate limits
const AUTO_POLL_MS = 5 * 60 * 1000; // refresh every 5 min while tab is visible

interface CachedPayload {
  savedAt: number;
  profile?: Partial<ProfileState>;
  repos?: SnapshotRepo[];
  contributions?: ContributionsState;
}

function formatJoined(createdIso?: string): string {
  if (!createdIso) return PROFILE.joined;
  const d = new Date(createdIso);
  if (Number.isNaN(d.getTime())) return PROFILE.joined;
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

function inferCategory(repo: SnapshotRepo): Exclude<ProjectCategory, "all"> {
  const hay = `${repo.name} ${repo.description} ${repo.language} ${repo.topics.join(" ")}`.toLowerCase();
  if (
    hay.includes("game") ||
    hay.includes("three.js") ||
    hay.includes("threejs") ||
    hay.includes("godot") ||
    hay.includes("gdscript") ||
    hay.includes("zombie") ||
    hay.includes("shooter") ||
    hay.includes("survival") ||
    hay.includes("tycoon")
  ) {
    return "games";
  }
  if (
    hay.includes("rust") ||
    hay.includes("kotlin") ||
    hay.includes("android") ||
    hay.includes("encryption") ||
    hay.includes("windows") ||
    hay.includes("cli") ||
    hay.includes("calculator")
  ) {
    return "systems";
  }
  return "apps";
}

function mergeProjects(repos: SnapshotRepo[]): Project[] {
  const liveMap = new Map<string, SnapshotRepo>();
  for (const r of repos) liveMap.set(r.name.toLowerCase(), r);

  const curatedList: Project[] = [];
  const usedKeys = new Set<string>();

  for (const meta of Object.values(CURATED_BY_REPO)) {
    const key = meta.repoName.toLowerCase();
    usedKeys.add(key);
    const live = liveMap.get(key);
    const mergedTags = live?.topics?.length
      ? Array.from(new Set([...meta.tags, ...live.topics.slice(0, 3)]))
      : meta.tags;

    curatedList.push({
      id: meta.id,
      title: meta.title,
      subtitle: meta.subtitle,
      category: meta.category,
      period: live
        ? formatPeriodFromIso(live.createdAt, live.pushedAt) || meta.period
        : meta.period,
      language: live?.language || meta.language,
      description: live?.description || meta.description,
      tags: mergedTags.slice(0, 6),
      repoUrl: live?.repoUrl || meta.repoUrl,
      liveUrl: live?.liveUrl || meta.liveUrl,
      stars: live?.stars ?? meta.stars ?? 0,
      forks: live?.forks ?? meta.forks ?? 0,
      pushedAt: live?.pushedAt,
      topLevel: live?.topLevel?.length ? live.topLevel : meta.topLevel,
      icon: meta.icon,
      featured: meta.featured,
      defaultOpen: meta.defaultOpen,
    });
  }

  // Sort curated projects: featured first (in curated order), then by latest push
  curatedList.sort((a, b) => {
    const fa = a.featured ? 0 : 1;
    const fb = b.featured ? 0 : 1;
    if (fa !== fb) return fa - fb;
    if (fa === 0 && fb === 0) return 0; // preserve flagship order
    return (b.pushedAt || "").localeCompare(a.pushedAt || "");
  });

  // Automatically surface ANY newly created or remaining public original repos
  const extraRepos = repos
    .filter(
      (r) =>
        !usedKeys.has(r.name.toLowerCase()) &&
        !IGNORED_REPOS.has(r.name.toLowerCase())
    )
    .sort((a, b) => (b.pushedAt || "").localeCompare(a.pushedAt || ""))
    .map<Project>((r) => {
      const cat = inferCategory(r);
      return {
        id: r.name.toLowerCase(),
        title: r.name,
        subtitle: r.description
          ? r.description.slice(0, 64) + (r.description.length > 64 ? "…" : "")
          : `${r.language || "Public"} repository`,
        category: cat,
        period: formatPeriodFromIso(r.createdAt, r.pushedAt),
        language: r.language || "Code",
        description:
          r.description ||
          `Public ${r.language || "source"} repository synced automatically from GitHub.`,
        tags: Array.from(
          new Set([r.language, ...r.topics].filter(Boolean) as string[])
        ).slice(0, 5),
        repoUrl: r.repoUrl,
        liveUrl: r.liveUrl || undefined,
        stars: r.stars,
        forks: r.forks,
        pushedAt: r.pushedAt,
        topLevel: r.topLevel ?? [],
        icon: cat === "games" ? "gamepad" : cat === "systems" ? "terminal" : "code",
        isAutoSynced: true,
      };
    });

  return [...curatedList, ...extraRepos];
}

function buildInitialProfile(): ProfileState {
  const s = staticSnapshot;
  return {
    name: s.profile?.name || PROFILE.name,
    handle: s.profile?.handle || PROFILE.handle,
    bio: s.profile?.bio || PROFILE.bio,
    location: s.profile?.location || PROFILE.location,
    avatarUrl: PROFILE.avatarUrl,
    githubUrl: s.profile?.githubUrl || PROFILE.githubUrl,
    joined: formatJoined(s.profile?.createdAt),
    stats: {
      publicRepos: s.stats?.publicRepos ?? PROFILE.stats.publicRepos,
      originalPublicRepos:
        s.stats?.originalPublicRepos ?? PROFILE.stats.originalPublicRepos,
      forks: s.stats?.forks ?? PROFILE.stats.forks,
      stars: s.stats?.stars ?? PROFILE.stats.stars,
      liveDeployments: s.stats?.liveDeployments ?? PROFILE.stats.liveDeployments,
    },
  };
}

export function useGitHubSync(): SyncData {
  const [profile, setProfile] = useState<ProfileState>(buildInitialProfile);
  const [repos, setRepos] = useState<SnapshotRepo[]>(
    () => (staticSnapshot.repos ?? []) as SnapshotRepo[]
  );
  const [contributions, setContributions] = useState<ContributionsState>(
    () => staticContrib as ContributionsState
  );
  const [syncedAt, setSyncedAt] = useState<string>(
    () => staticSnapshot.syncedAt || staticContrib.syncedAt
  );
  const [syncStatus, setSyncStatus] = useState<SyncData["syncStatus"]>("snapshot");
  const inflightRef = useRef(false);

  const applyPayload = useCallback(
    (payload: CachedPayload, status: SyncData["syncStatus"]) => {
      if (payload.profile) {
        setProfile((prev) => ({
          ...prev,
          ...payload.profile,
          stats: payload.profile?.stats ?? prev.stats,
        }));
      }
      if (payload.repos && payload.repos.length > 0) {
        setRepos((prev) => {
          const prevMap = new Map<string, string[]>();
          for (const item of prev) prevMap.set(item.name.toLowerCase(), item.topLevel);
          return payload.repos!.map((r) => ({
            ...r,
            topLevel: r.topLevel?.length
              ? r.topLevel
              : prevMap.get(r.name.toLowerCase()) ?? [],
          }));
        });
      }
      if (payload.contributions?.days?.length) {
        setContributions((prev) => {
          const next = payload.contributions!;
          return {
            ...next,
            commits: next.commits || prev.commits,
            pullRequests: next.pullRequests || prev.pullRequests,
            issues: next.issues || prev.issues,
            repositories: next.repositories || prev.repositories,
          };
        });
      }
      setSyncedAt(new Date(payload.savedAt).toISOString());
      setSyncStatus(status);
    },
    []
  );

  const refresh = useCallback(
    async (force = false) => {
      if (inflightRef.current) return;

      if (!force) {
        try {
          const raw = sessionStorage.getItem(CACHE_KEY);
          if (raw) {
            const cached = JSON.parse(raw) as CachedPayload;
            if (Date.now() - cached.savedAt < CACHE_TTL_MS) {
              applyPayload(cached, "live");
              return;
            }
          }
        } catch {
          // Ignore storage errors
        }
      }

      inflightRef.current = true;
      setSyncStatus("syncing");

      try {
        const [userRes, reposRes, contribRes] = await Promise.allSettled([
          fetch(`https://api.github.com/users/${USERNAME}`, {
            headers: { Accept: "application/vnd.github+json" },
            cache: "no-store",
            signal: AbortSignal.timeout(10000),
          }).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`user ${r.status}`)))),
          fetch(
            `https://api.github.com/users/${USERNAME}/repos?per_page=100&type=owner&sort=pushed`,
            {
              headers: { Accept: "application/vnd.github+json" },
              cache: "no-store",
              signal: AbortSignal.timeout(10000),
            }
          ).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`repos ${r.status}`)))),
          fetch(
            `https://github-contributions-api.jogruber.de/v4/${USERNAME}?y=last`,
            {
              cache: "no-store",
              signal: AbortSignal.timeout(10000),
            }
          ).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`contrib ${r.status}`)))),
        ]);

        let updatedAny = false;
        const payload: CachedPayload = { savedAt: Date.now() };

        if (reposRes.status === "fulfilled" && Array.isArray(reposRes.value)) {
          const publicRepos = reposRes.value.filter(
            (r: Record<string, unknown>) => !r.private
          );
          const ownOriginal = publicRepos.filter(
            (r: Record<string, unknown>) =>
              !r.fork && !IGNORED_REPOS.has(String(r.name || "").toLowerCase())
          );
          const forks = publicRepos.filter((r: Record<string, unknown>) => Boolean(r.fork));
          const stars = publicRepos.reduce(
            (s: number, r: Record<string, unknown>) =>
              s + (Number(r.stargazers_count) || 0),
            0
          );
          const liveDeployments = ownOriginal.filter(
            (r: Record<string, unknown>) =>
              typeof r.homepage === "string" && r.homepage.trim().length > 0
          ).length;

          payload.repos = ownOriginal.map((r: Record<string, unknown>) => ({
            name: String(r.name || ""),
            description: String(r.description || ""),
            language: String(r.language || ""),
            repoUrl: String(r.html_url || ""),
            liveUrl: String(r.homepage || ""),
            stars: Number(r.stargazers_count) || 0,
            forks: Number(r.forks_count) || 0,
            topics: Array.isArray(r.topics) ? (r.topics as string[]) : [],
            createdAt: String(r.created_at || ""),
            pushedAt: String(r.pushed_at || ""),
            topLevel: [],
          }));

          payload.profile = {
            ...(payload.profile ?? {}),
            stats: {
              publicRepos: publicRepos.length,
              originalPublicRepos: ownOriginal.length,
              forks: forks.length,
              stars,
              liveDeployments,
            },
          };
          updatedAny = true;
        }

        if (userRes.status === "fulfilled" && userRes.value?.login) {
          const u = userRes.value;
          payload.profile = {
            ...(payload.profile ?? {}),
            name: u.name || PROFILE.name,
            handle: u.login || PROFILE.handle,
            bio: u.bio || PROFILE.bio,
            location: u.location || PROFILE.location,
            githubUrl: u.html_url || PROFILE.githubUrl,
            joined: formatJoined(u.created_at),
            avatarUrl: u.avatar_url || PROFILE.avatarUrl,
          };
          updatedAny = true;
        }

        if (
          contribRes.status === "fulfilled" &&
          Array.isArray(contribRes.value?.contributions) &&
          contribRes.value.contributions.length > 0
        ) {
          const days: ContributionDay[] = contribRes.value.contributions.map(
            (d: Record<string, unknown>) => ({
              date: String(d.date),
              count: Number(d.count) || 0,
              level: Number(d.level) || 0,
            })
          );
          const total =
            Number(contribRes.value?.total?.lastYear) ||
            days.reduce((sum, d) => sum + d.count, 0);
          payload.contributions = {
            source: "github-contributions-api",
            snapshotDate: days[days.length - 1].date,
            syncedAt: new Date(payload.savedAt).toISOString(),
            totalContributions: total,
            commits: 0,
            pullRequests: 0,
            issues: 0,
            repositories: 0,
            days,
          };
          updatedAny = true;
        }

        if (updatedAny) {
          try {
            sessionStorage.setItem(CACHE_KEY, JSON.stringify(payload));
          } catch {
            // Ignore storage errors
          }
          applyPayload(payload, "live");
        } else {
          setSyncStatus("offline");
        }
      } catch {
        setSyncStatus("offline");
      } finally {
        inflightRef.current = false;
      }
    },
    [applyPayload]
  );

  useEffect(() => {
    void refresh(false);

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void refresh(true);
      }
    }, AUTO_POLL_MS);

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void refresh(false);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [refresh]);

  const projects = useMemo(() => mergeProjects(repos), [repos]);

  return {
    profile,
    projects,
    contributions,
    syncedAt,
    syncStatus,
    refresh,
  };
}
