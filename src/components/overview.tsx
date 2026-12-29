import { useEffect, useState } from "react";
import {
  Calendar,
  Check,
  Code2,
  Copy,
  FolderGit2,
  Globe,
  Link2,
  MapPin,
} from "lucide-react";
import { PROFILE } from "../data/portfolio";
import {
  CANONICAL_TZ_LABEL,
  CANONICAL_UTC_OFFSET,
  getCanonicalClock,
} from "../lib/time";
import type { ProfileState } from "../lib/use-github-sync";
import { HandwrittenArrow, HandwrittenNote } from "./cad-chrome";
import { GitHubIcon } from "./icons";
import { IconTile, Panel, PanelContent } from "./primitives";

export function Overview({ profile }: { profile: ProfileState }) {
  const [copiedUrl, setCopiedUrl] = useState(false);

  const copyProfileUrl = async () => {
    try {
      await navigator.clipboard.writeText(profile.githubUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      // Clipboard blocked in some non-HTTPS contexts
    }
  };

  return (
    <Panel>
      <h2 className="sr-only">Overview</h2>

      <PanelContent className="relative grid gap-x-6 gap-y-3 sm:grid-cols-2">
        <div
          className="pointer-events-none absolute inset-y-0 left-1/2 -z-1 w-px border-r border-dashed border-line max-sm:hidden"
          aria-hidden
        />

        <IntroRow icon={<Code2 />}>
          <span>
            {PROFILE.role}{" "}
            <span className="text-muted-foreground">// {profile.handle}</span>
          </span>
        </IntroRow>

        <IntroRow icon={<MapPin />}>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(profile.location)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="link-underline"
          >
            {profile.location}
          </a>
        </IntroRow>

        <GlobalClockRow />

        <IntroRow icon={<Link2 />}>
          <span className="flex items-center gap-2">
            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline truncate"
            >
              github.com/{profile.handle}
            </a>
            <button
              type="button"
              onClick={copyProfileUrl}
              aria-label="Copy GitHub profile URL"
              title="Copy GitHub URL"
              className="inline-flex size-6 shrink-0 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
            >
              {copiedUrl ? (
                <Check className="size-3.5 text-success" />
              ) : (
                <Copy className="size-3.5" />
              )}
            </button>
          </span>
        </IntroRow>

        <IntroRow icon={<FolderGit2 />}>
          <span className="tabular-nums">
            {profile.stats.originalPublicRepos} original builds{" "}
            <span className="text-muted-foreground">
              · {profile.stats.forks} forks
            </span>
          </span>
        </IntroRow>

        <IntroRow icon={<Calendar />}>
          <span>
            On GitHub since{" "}
            <span className="text-muted-foreground">{profile.joined}</span>
          </span>
        </IntroRow>
      </PanelContent>
    </Panel>
  );
}

export function QuickLinks({ profile }: { profile: ProfileState }) {
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyPage = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // Ignore
    }
  };

  return (
    <Panel className="screen-line-top-none screen-line-bottom-none">
      <h2 className="sr-only">Quick links</h2>

      <PanelContent className="flex flex-wrap items-center gap-2 py-3">
        <a
          href={profile.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="eink-btn h-8 gap-2 px-3 font-mono text-xs"
        >
          <GitHubIcon className="size-3.5" />
          GitHub
        </a>
        <a
          href={`${profile.githubUrl}?tab=repositories`}
          target="_blank"
          rel="noopener noreferrer"
          className="eink-btn h-8 gap-2 px-3 font-mono text-xs tabular-nums"
        >
          <FolderGit2 className="size-3.5" />
          All repos ({profile.stats.publicRepos})
        </a>
        <a
          href="https://editrim.vercel.app"
          target="_blank"
          rel="noopener noreferrer"
          className="eink-btn h-8 gap-2 px-3 font-mono text-xs"
        >
          <Globe className="size-3.5" />
          editrim
        </a>
        <a
          href="https://victoryui.vercel.app"
          target="_blank"
          rel="noopener noreferrer"
          className="eink-btn h-8 gap-2 px-3 font-mono text-xs"
        >
          <Globe className="size-3.5" />
          Victory UI
        </a>
        <button
          type="button"
          onClick={handleCopyPage}
          className="eink-btn h-8 gap-2 px-3 font-mono text-xs"
        >
          {copiedLink ? (
            <>
              <Check className="size-3.5 text-success" />
              Copied
            </>
          ) : (
            <>
              <Copy className="size-3.5" />
              Copy link
            </>
          )}
        </button>
      </PanelContent>

      <HandwrittenNote
        className="-top-5 right-full mr-4 hidden w-24 flex-col items-end lg:flex"
        aria-hidden
      >
        <span className="-rotate-6">jump right in</span>
        <HandwrittenArrow className="size-7 translate-x-2 -scale-x-100 -rotate-6" />
      </HandwrittenNote>
    </Panel>
  );
}

function IntroRow({
  icon,
  children,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3 text-sm">
      <IconTile>{icon}</IconTile>
      <div className="min-w-0 truncate">{children}</div>
    </div>
  );
}

function clockHandsPath(hour: number, minute: number, second: number) {
  const h = hour % 12;
  const round = (n: number) => Math.round(n * 100) / 100;
  const sAngle = (second / 60) * 2 * Math.PI;
  const mAngle = ((minute + second / 60) / 60) * 2 * Math.PI;
  const hAngle = ((h + minute / 60) / 12) * 2 * Math.PI;
  return {
    hands: `M12 12 L${round(12 + 3.6 * Math.sin(hAngle))} ${round(
      12 - 3.6 * Math.cos(hAngle)
    )} M12 12 L${round(12 + 6 * Math.sin(mAngle))} ${round(
      12 - 6 * Math.cos(mAngle)
    )}`,
    secondHand: `M12 12 L${round(12 + 7.2 * Math.sin(sAngle))} ${round(
      12 - 7.2 * Math.cos(sAngle)
    )}`,
  };
}

/**
 * Global synchronized Delhi (IST / UTC+5:30) clock — displays the exact same
 * time, seconds, and timezone label for every visitor worldwide.
 */
function GlobalClockRow() {
  const [clock, setClock] = useState(() => getCanonicalClock());

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    const tick = () => {
      setClock(getCanonicalClock());
      // Align precisely to the global UTC second boundary
      timeout = setTimeout(tick, 1000 - (Date.now() % 1000));
    };
    timeout = setTimeout(tick, 1000 - (Date.now() % 1000));
    return () => clearTimeout(timeout);
  }, []);

  const { hands, secondHand } = clockHandsPath(
    clock.hour12,
    clock.minute,
    clock.second
  );

  return (
    <IntroRow
      icon={
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <circle cx="12" cy="12" r="9.5" />
          <path d={hands} />
          <path d={secondHand} strokeWidth="1" opacity="0.55" />
        </svg>
      }
    >
      <span
        className="font-mono text-[13px] tabular-nums"
        title={`Synchronized global clock (${CANONICAL_UTC_OFFSET})`}
      >
        {clock.hourStr}:{clock.minuteStr}:{clock.secondStr} {clock.period}{" "}
        <span className="text-muted-foreground">
          {CANONICAL_TZ_LABEL} · {CANONICAL_UTC_OFFSET}
        </span>
      </span>
    </IntroRow>
  );
}
