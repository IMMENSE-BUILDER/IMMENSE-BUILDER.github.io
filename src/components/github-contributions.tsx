import { useMemo, useState } from "react";
import { RefreshCw, X } from "lucide-react";
import { formatSyncTimeIST } from "../lib/time";
import type {
  ContributionsState,
  ProfileState,
  SyncData,
} from "../lib/use-github-sync";
import { cn } from "../lib/utils";
import { ActivityHeatmap } from "./activity-heatmap";
import { Panel } from "./primitives";

type RangeKey = "1y" | "6m" | "3m";

const RANGES: { id: RangeKey; label: string; days: number; period: string }[] = [
  { id: "1y", label: "1Y", days: 367, period: "the last year" },
  { id: "6m", label: "6M", days: 183, period: "the last 6 months" },
  { id: "3m", label: "3M", days: 91, period: "the last 3 months" },
];

interface GitHubContributionsProps {
  profile: ProfileState;
  contributions: ContributionsState;
  syncedAt: string;
  syncStatus: SyncData["syncStatus"];
  onRefresh: (force?: boolean) => Promise<void>;
}

const fullDateFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function GitHubContributions({
  profile,
  contributions,
  syncedAt,
  syncStatus,
  onRefresh,
}: GitHubContributionsProps) {
  const [range, setRange] = useState<RangeKey>("1y");
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const activeRange = RANGES.find((r) => r.id === range) ?? RANGES[0];

  const slicedDays = useMemo(() => {
    const all = contributions.days;
    const subset =
      activeRange.id === "1y" ? all : all.slice(Math.max(0, all.length - activeRange.days));
    return subset.map((d) => ({ date: d.date, count: d.count }));
  }, [activeRange, contributions.days]);

  const selectedEntry = useMemo(() => {
    if (!selectedDate) return null;
    return contributions.days.find((d) => d.date === selectedDate) ?? null;
  }, [contributions.days, selectedDate]);

  const syncLabel = formatSyncTimeIST(syncedAt);

  return (
    <Panel id="activity">
      <h2 className="sr-only">GitHub contributions</h2>

      <ActivityHeatmap
        days={slicedDays}
        label={`GitHub contributions in ${activeRange.period}`}
        period={activeRange.period}
        thresholds={[2, 6, 15]}
        selectedDate={selectedDate}
        onSelectDate={(date) =>
          setSelectedDate((current) => (current === date ? null : date))
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div
              className="inline-flex border border-border bg-background"
              role="group"
              aria-label="Contribution range"
            >
              {RANGES.map((item) => {
                const active = item.id === range;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setRange(item.id)}
                    className={cn(
                      "h-6 px-2 font-mono text-[10px]/none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      active
                        ? "bg-foreground text-background"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <span className="inline-flex h-6 items-center gap-1.5 border border-border bg-surface px-1.5 font-mono text-[10px]/none text-muted-foreground">
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  syncStatus === "live"
                    ? "bg-success"
                    : syncStatus === "syncing"
                      ? "animate-pulse bg-amber-500"
                      : "bg-muted-foreground/60"
                )}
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
                  className={cn(
                    "size-2.5",
                    syncStatus === "syncing" && "animate-spin"
                  )}
                />
              </button>
            </span>
          </div>
        }
      />

      {selectedEntry && (
        <div className="flex items-center justify-between gap-2 border-t border-line bg-surface/50 px-4 py-2 font-mono text-[11px]">
          <span className="text-muted-foreground">
            Selected:{" "}
            <strong className="font-medium text-foreground tabular-nums">
              {selectedEntry.count}{" "}
              {selectedEntry.count === 1 ? "contribution" : "contributions"}
            </strong>{" "}
            on{" "}
            <span className="text-foreground">
              {fullDateFormatter.format(
                new Date(`${selectedEntry.date}T00:00:00Z`)
              )}
            </span>
            {" · "}
            <a
              href={`${profile.githubUrl}?tab=overview&from=${selectedEntry.date}&to=${selectedEntry.date}`}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline text-foreground"
            >
              view on GitHub
            </a>
          </span>
          <button
            type="button"
            onClick={() => setSelectedDate(null)}
            aria-label="Clear selected date"
            className="inline-flex size-5 items-center justify-center text-muted-foreground hover:text-foreground"
          >
            <X className="size-3" />
          </button>
        </div>
      )}
    </Panel>
  );
}
