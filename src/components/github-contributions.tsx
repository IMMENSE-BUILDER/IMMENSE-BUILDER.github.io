import { useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { formatSyncTimeIST } from "../lib/time";
import type {
  ContributionDay,
  ContributionsState,
  ProfileState,
  SyncData,
} from "../lib/use-github-sync";
import { Panel } from "./primitives";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const BLOCK = 11.5;
const GAP = 2;
const LABEL_H = 18;

const LEVEL_CLASS = [
  "fill-muted-foreground/8 dark:fill-muted-foreground/10",
  "fill-muted-foreground/25 dark:fill-muted-foreground/28",
  "fill-muted-foreground/45 dark:fill-muted-foreground/48",
  "fill-muted-foreground/68 dark:fill-muted-foreground/70",
  "fill-foreground/90 dark:fill-foreground/92",
];

function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

interface GitHubContributionsProps {
  profile: ProfileState;
  contributions: ContributionsState;
  syncedAt: string;
  syncStatus: SyncData["syncStatus"];
  onRefresh: (force?: boolean) => Promise<void>;
}

export function GitHubContributions({
  profile,
  contributions,
  syncedAt,
  syncStatus,
  onRefresh,
}: GitHubContributionsProps) {
  const [hovered, setHovered] = useState<{
    day: ContributionDay;
    x: number;
    y: number;
  } | null>(null);

  const days = contributions.days;

  const { weeks, monthLabels, width, height } = useMemo(() => {
    const padded: (ContributionDay | null)[] = [];
    if (days.length > 0) {
      const first = new Date(`${days[0].date}T00:00:00Z`);
      const lead = first.getUTCDay();
      for (let i = 0; i < lead; i++) padded.push(null);
      for (const d of days) padded.push(d);
    }

    const w: (ContributionDay | null)[][] = [];
    for (let i = 0; i < padded.length; i += 7) {
      w.push(padded.slice(i, i + 7));
    }

    const labels: { weekIndex: number; label: string }[] = [];
    w.forEach((week, wi) => {
      const firstReal = week.find((x): x is ContributionDay => x !== null);
      if (!firstReal) return;
      const monthIdx = Number(firstReal.date.slice(5, 7)) - 1;
      const label = MONTHS[monthIdx];
      const prev = labels[labels.length - 1];
      if (!prev || prev.label !== label) {
        labels.push({ weekIndex: wi, label });
      }
    });

    const filteredLabels = labels.filter((item, idx, arr) => {
      if (idx === 0) return arr[1] && arr[1].weekIndex - item.weekIndex >= 3;
      if (idx === arr.length - 1) return w.length - item.weekIndex >= 3;
      return true;
    });

    return {
      weeks: w,
      monthLabels: filteredLabels,
      width: w.length * (BLOCK + GAP) - GAP,
      height: LABEL_H + 7 * (BLOCK + GAP) - GAP,
    };
  }, [days]);

  const firstDate = days[0]?.date;
  const lastDate = days[days.length - 1]?.date;
  const syncLabel = formatSyncTimeIST(syncedAt);

  return (
    <Panel id="activity">
      <h2 className="sr-only">GitHub contributions</h2>

      <figure className="flex flex-col gap-3 py-4">
        <div className="no-scrollbar relative overflow-x-auto px-4">
          <div className="relative mx-auto w-max">
            <svg
              width={width}
              height={height}
              viewBox={`0 0 ${width} ${height}`}
              className="block overflow-visible"
              role="img"
              aria-label={`GitHub contribution graph: ${contributions.totalContributions} contributions`}
            >
              <g className="fill-muted-foreground font-mono text-[10px]">
                {monthLabels.map(({ label, weekIndex }) => (
                  <text
                    key={`${label}-${weekIndex}`}
                    x={weekIndex * (BLOCK + GAP)}
                    y={11}
                  >
                    {label}
                  </text>
                ))}
              </g>

              {weeks.map((week, wi) =>
                week.map((day, di) => {
                  if (!day) return null;
                  const x = wi * (BLOCK + GAP);
                  const y = LABEL_H + di * (BLOCK + GAP);
                  return (
                    <rect
                      key={day.date}
                      x={x}
                      y={y}
                      width={BLOCK}
                      height={BLOCK}
                      rx={0}
                      ry={0}
                      className={`${LEVEL_CLASS[Math.min(4, Math.max(0, day.level))]} cursor-crosshair transition-opacity hover:opacity-75`}
                      onMouseEnter={() =>
                        setHovered({ day, x: x + BLOCK / 2, y })
                      }
                      onMouseLeave={() => setHovered(null)}
                    >
                      <title>
                        {day.count} contribution{day.count === 1 ? "" : "s"} on{" "}
                        {formatDate(day.date)}
                      </title>
                    </rect>
                  );
                })
              )}
            </svg>

            {hovered && (
              <div
                className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full border border-border bg-popover px-2 py-1 font-mono text-[11px] whitespace-nowrap text-popover-foreground shadow-sm"
                style={{
                  left: Math.min(Math.max(hovered.x, 76), width - 76),
                  top: hovered.y - 6,
                }}
              >
                <span className="font-medium tabular-nums">
                  {hovered.day.count}
                </span>{" "}
                contribution{hovered.day.count === 1 ? "" : "s"} ·{" "}
                <span className="text-muted-foreground">
                  {formatDate(hovered.day.date)}
                </span>
              </div>
            )}
          </div>
        </div>

        <figcaption className="flex flex-wrap items-center justify-between gap-2 px-4 text-xs text-muted-foreground sm:text-[13px]">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1 tabular-nums">
            <span>
              <strong className="font-medium text-foreground">
                {contributions.totalContributions.toLocaleString("en-US")}
              </strong>{" "}
              contributions, {firstDate ? formatDate(firstDate) : ""} –{" "}
              {lastDate ? formatDate(lastDate) : ""}.{" "}
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline text-foreground"
              >
                GitHub
              </a>
            </span>

            <span className="inline-flex items-center gap-1.5 border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px]/none">
              <span
                className={`size-1.5 rounded-full ${
                  syncStatus === "live"
                    ? "bg-success"
                    : syncStatus === "syncing"
                      ? "animate-pulse bg-amber-500"
                      : "bg-muted-foreground/60"
                }`}
                aria-hidden
              />
              <span>
                {syncStatus === "syncing"
                  ? "syncing"
                  : syncStatus === "live"
                    ? `live · ${syncLabel}`
                    : `snapshot · ${syncLabel}`}
              </span>
              <button
                type="button"
                onClick={() => void onRefresh(true)}
                disabled={syncStatus === "syncing"}
                aria-label="Sync GitHub data now"
                title="Refresh live GitHub data"
                className="ml-0.5 inline-flex items-center text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
              >
                <RefreshCw
                  className={`size-2.5 ${syncStatus === "syncing" ? "animate-spin" : ""}`}
                />
              </button>
            </span>
          </span>

          <span
            className="flex items-center gap-1 font-mono text-[11px]"
            aria-hidden
          >
            <span className="mr-0.5">Less</span>
            {LEVEL_CLASS.map((cls, i) => (
              <svg key={i} width={10} height={10} viewBox="0 0 10 10">
                <rect width={10} height={10} className={cls} />
              </svg>
            ))}
            <span className="ml-0.5">More</span>
          </span>
        </figcaption>
      </figure>
    </Panel>
  );
}
