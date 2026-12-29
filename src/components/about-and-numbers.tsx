import { useEffect, useState } from "react";
import { PROFILE } from "../data/portfolio";
import { getCanonicalGreeting } from "../lib/time";
import type { ContributionsState, ProfileState } from "../lib/use-github-sync";
import { formatCompactNumber } from "../lib/utils";
import { Panel, PanelContent, PanelHeader, PanelTitle } from "./primitives";

interface AboutAndNumbersProps {
  profile: ProfileState;
  contributions: ContributionsState;
}

export function AboutAndNumbers({
  profile,
  contributions,
}: AboutAndNumbersProps) {
  // Greeting tracks Delhi IST hour so every visitor worldwide sees the same text.
  const [greeting, setGreeting] = useState(() => getCanonicalGreeting());

  useEffect(() => {
    const id = window.setInterval(() => {
      setGreeting(getCanonicalGreeting());
    }, 60_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <Panel id="about">
      <PanelHeader>
        <PanelTitle as="h2">{greeting}</PanelTitle>
      </PanelHeader>

      <PanelContent className="space-y-3 text-[15px]/relaxed text-foreground sm:text-base/relaxed">
        {PROFILE.about.map((para, i) => (
          <p key={i} className="text-pretty">
            {para}
          </p>
        ))}
      </PanelContent>

      <div className="screen-line-top h-px" />
      <div className="stripe-divider" />
      <div className="screen-line-bottom h-px" />

      <div className="flex items-center justify-center py-3.5">
        <h3 className="text-center text-xs/none font-medium tracking-wider text-muted-foreground uppercase">
          GitHub snapshot
        </h3>
      </div>

      <div className="screen-line-bottom h-px" />

      <dl className="grid gap-3.5 p-4 sm:grid-cols-2 sm:gap-x-8">
        <StatRow
          label="Contributions (year)"
          value={contributions.totalContributions}
        />
        <StatRow label="Commits" value={contributions.commits} />
        <StatRow
          label="Public repositories"
          value={profile.stats.publicRepos}
          title={`${profile.stats.originalPublicRepos} original · ${profile.stats.forks} forks`}
        />
        <StatRow
          label="Original public builds"
          value={profile.stats.originalPublicRepos}
        />
        <StatRow
          label="Live deployments"
          value={profile.stats.liveDeployments}
        />
        <StatRow label="Pull requests" value={contributions.pullRequests} />
      </dl>
    </Panel>
  );
}

function StatRow({
  label,
  value,
  title,
}: {
  label: string;
  value: number;
  title?: string;
}) {
  return (
    <div className="flex items-baseline gap-2" title={title}>
      <dt className="flex flex-1 items-baseline gap-2 text-sm/4 text-muted-foreground after:flex-1 after:translate-y-0.5 after:border-b after:border-dashed after:border-line">
        <span className="text-foreground">{label}</span>
      </dt>
      <dd className="font-mono text-sm/4 font-medium tabular-nums">
        {formatCompactNumber(value)}
      </dd>
    </div>
  );
}
