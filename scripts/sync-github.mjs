import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DATA_DIR = path.join(ROOT, "src", "data");
const USERNAME = process.env.GITHUB_USERNAME || "IMMENSE-BUILDER";
const TOKEN = process.env.GH_SYNC_TOKEN || process.env.GITHUB_TOKEN || "";

const IGNORED_AUTO_REPOS = new Set([
  USERNAME.toLowerCase(),
  `${USERNAME.toLowerCase()}.github.io`,
]);

const CURATED_TOP_LEVEL_REPOS = [
  "editrim",
  "victory-ui",
  "vaultlock",
  "Timecure",
  "MedPulse",
  "rust-and-ruin",
  "key-lento",
  "beach-mafia",
  "gravelight",
  "neon-syndicate-casino",
  "thief-simulator-greenview",
  "Study-Forge",
  "call-of-zombies",
  "airfetch",
  "police-calculator",
  "cursor",
];

const LEVEL_MAP = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

function ghHeaders() {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": `${USERNAME}-portfolio-sync`,
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (TOKEN) {
    headers.Authorization = `Bearer ${TOKEN}`;
  }
  return headers;
}

async function readJsonIfExists(filePath) {
  try {
    return JSON.parse(await fs.readFile(filePath, "utf8"));
  } catch {
    return null;
  }
}

async function fetchJson(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`HTTP ${res.status} for ${url}: ${text.slice(0, 200)}`);
  }
  return res.json();
}

async function fetchContributions(existing) {
  // Primary: authoritative GitHub GraphQL (requires token)
  if (TOKEN) {
    try {
      const query = `
        query($login: String!) {
          user(login: $login) {
            contributionsCollection {
              totalCommitContributions
              totalPullRequestContributions
              totalIssueContributions
              totalRepositoryContributions
              contributionCalendar {
                totalContributions
                weeks {
                  contributionDays {
                    date
                    contributionCount
                    contributionLevel
                  }
                }
              }
            }
          }
        }
      `;
      const payload = await fetchJson("https://api.github.com/graphql", {
        method: "POST",
        headers: {
          ...ghHeaders(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query, variables: { login: USERNAME } }),
      });

      const cc = payload?.data?.user?.contributionsCollection;
      if (cc?.contributionCalendar?.weeks?.length) {
        const days = [];
        for (const week of cc.contributionCalendar.weeks) {
          for (const d of week.contributionDays) {
            days.push({
              date: d.date,
              count: Number(d.contributionCount) || 0,
              level: LEVEL_MAP[d.contributionLevel] ?? 0,
            });
          }
        }
        console.log(
          `[sync] GraphQL contributions ok: ${cc.contributionCalendar.totalContributions} across ${days.length} days`
        );
        return {
          source: "github-graphql",
          snapshotDate: days[days.length - 1]?.date ?? formatISTDate(new Date()),
          syncedAt: new Date().toISOString(),
          totalContributions: Number(cc.contributionCalendar.totalContributions) || 0,
          commits: Number(cc.totalCommitContributions) || 0,
          pullRequests: Number(cc.totalPullRequestContributions) || 0,
          issues: Number(cc.totalIssueContributions) || 0,
          repositories: Number(cc.totalRepositoryContributions) || 0,
          days,
        };
      }
      if (payload?.errors) {
        console.warn("[sync] GraphQL errors:", JSON.stringify(payload.errors));
      }
    } catch (err) {
      console.warn("[sync] GraphQL failed, falling back:", err.message);
    }
  }

  // Fallback: CORS-friendly public contributions mirror (verified exact match with GraphQL)
  try {
    const res = await fetchJson(
      `https://github-contributions-api.jogruber.de/v4/${USERNAME}?y=last`
    );
    if (Array.isArray(res?.contributions) && res.contributions.length > 0) {
      const days = res.contributions.map((d) => ({
        date: d.date,
        count: Number(d.count) || 0,
        level: Number(d.level) || 0,
      }));
      const total =
        Number(res?.total?.lastYear) ||
        days.reduce((sum, d) => sum + d.count, 0);
      console.log(
        `[sync] Public contributions API ok: ${total} across ${days.length} days`
      );
      return {
        source: "github-contributions-api",
        snapshotDate: days[days.length - 1]?.date ?? formatISTDate(new Date()),
        syncedAt: new Date().toISOString(),
        totalContributions: total,
        commits: existing?.commits ?? 0,
        pullRequests: existing?.pullRequests ?? 0,
        issues: existing?.issues ?? 0,
        repositories: existing?.repositories ?? 0,
        days,
      };
    }
  } catch (err) {
    console.warn("[sync] Fallback contributions API failed:", err.message);
  }

  if (existing) {
    console.warn("[sync] Preserving existing contributions.json");
    return existing;
  }
  throw new Error("Could not fetch contributions and no existing snapshot found");
}

function formatISTDate(date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

async function fetchTopLevel(repoName, branch, fallback) {
  try {
    const entries = await fetchJson(
      `https://api.github.com/repos/${USERNAME}/${encodeURIComponent(repoName)}/contents?ref=${encodeURIComponent(branch)}`,
      { headers: ghHeaders() }
    );
    if (!Array.isArray(entries)) return fallback ?? [];
    // Keep clean top-level summary: dirs first (with trailing /), then key files, capped to 10
    const dirs = entries
      .filter((e) => e.type === "dir" && !e.name.startsWith("."))
      .map((e) => `${e.name}/`);
    const files = entries
      .filter(
        (e) =>
          e.type === "file" &&
          !e.name.startsWith(".") &&
          e.name.toLowerCase() !== "package-lock.json" &&
          e.name.toLowerCase() !== "readme.md"
      )
      .map((e) => e.name);
    return [...dirs.slice(0, 6), ...files.slice(0, 4)];
  } catch (err) {
    console.warn(`[sync] top-level skip for ${repoName}: ${err.message}`);
    return fallback ?? [];
  }
}

async function fetchAllPublicRepos() {
  const all = [];
  for (let page = 1; page <= 5; page++) {
    const batch = await fetchJson(
      `https://api.github.com/users/${USERNAME}/repos?per_page=100&type=owner&sort=pushed&page=${page}`,
      { headers: ghHeaders() }
    );
    if (!Array.isArray(batch) || batch.length === 0) break;
    all.push(...batch.filter((r) => !r.private));
    if (batch.length < 100) break;
  }
  return all;
}

async function main() {
  await fs.mkdir(DATA_DIR, { recursive: true });

  const contribPath = path.join(DATA_DIR, "contributions.json");
  const snapshotPath = path.join(DATA_DIR, "live-snapshot.json");

  const existingContrib = await readJsonIfExists(contribPath);
  const existingSnapshot = await readJsonIfExists(snapshotPath);

  const [user, repos, contributions] = await Promise.all([
    fetchJson(`https://api.github.com/users/${USERNAME}`, {
      headers: ghHeaders(),
    }),
    fetchAllPublicRepos(),
    fetchContributions(existingContrib),
  ]);

  const ownOriginalRepos = repos.filter(
    (r) => !r.fork && !IGNORED_AUTO_REPOS.has(r.name.toLowerCase())
  );
  const forks = repos.filter((r) => r.fork);

  const existingTopLevelMap = new Map();
  if (Array.isArray(existingSnapshot?.repos)) {
    for (const r of existingSnapshot.repos) {
      existingTopLevelMap.set(r.name.toLowerCase(), r.topLevel ?? []);
    }
  }

  // Only inspect top-level directories/files of curated/original public repos
  const topLevelTargets = new Set(
    CURATED_TOP_LEVEL_REPOS.map((n) => n.toLowerCase())
  );
  const serializedRepos = [];
  for (const r of ownOriginalRepos) {
    const key = r.name.toLowerCase();
    const shouldFetchTopLevel =
      topLevelTargets.has(key) || !existingTopLevelMap.has(key);
    const topLevel = shouldFetchTopLevel
      ? await fetchTopLevel(
          r.name,
          r.default_branch || "main",
          existingTopLevelMap.get(key)
        )
      : existingTopLevelMap.get(key) ?? [];

    serializedRepos.push({
      name: r.name,
      description: r.description || "",
      language: r.language || "",
      repoUrl: r.html_url,
      liveUrl: r.homepage || "",
      stars: Number(r.stargazers_count) || 0,
      forks: Number(r.forks_count) || 0,
      topics: Array.isArray(r.topics) ? r.topics : [],
      createdAt: r.created_at,
      pushedAt: r.pushed_at,
      topLevel,
    });
  }

  const totalStars = repos.reduce(
    (sum, r) => sum + (Number(r.stargazers_count) || 0),
    0
  );
  const liveDeployments = ownOriginalRepos.filter(
    (r) => typeof r.homepage === "string" && r.homepage.trim().length > 0
  ).length;

  const snapshot = {
    syncedAt: new Date().toISOString(),
    snapshotDate: formatISTDate(new Date()),
    profile: {
      name: user.name || "Satyam Kumar",
      handle: user.login || USERNAME,
      bio: user.bio || "Dedicated to the cause of my projects!",
      location: user.location || "Delhi, India",
      avatarUrl: user.avatar_url || "https://avatars.githubusercontent.com/u/255174018?v=4",
      githubUrl: user.html_url || `https://github.com/${USERNAME}`,
      createdAt: user.created_at || "2026-01-15T17:22:24Z",
      followers: Number(user.followers) || 0,
      following: Number(user.following) || 0,
    },
    stats: {
      publicRepos: repos.length,
      originalPublicRepos: ownOriginalRepos.length,
      forks: forks.length,
      stars: totalStars,
      liveDeployments,
    },
    repos: serializedRepos,
  };

  await fs.writeFile(contribPath, JSON.stringify(contributions, null, 2) + "\n", "utf8");
  await fs.writeFile(snapshotPath, JSON.stringify(snapshot, null, 2) + "\n", "utf8");

  console.log(
    `[sync] Wrote snapshot (${snapshot.stats.publicRepos} public, ${snapshot.stats.originalPublicRepos} original, ${snapshot.stats.forks} forks, ${snapshot.stats.liveDeployments} live) and contributions (${contributions.totalContributions})`
  );
}

main().catch((err) => {
  console.error("[sync] Fatal error:", err);
  process.exit(1);
});
