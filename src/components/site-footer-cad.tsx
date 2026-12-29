import { useCallback, useId, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { formatSyncTimeIST, getCanonicalClock } from "../lib/time";
import type { ProfileState, SyncData } from "../lib/use-github-sync";
import { Dimension, DimensionExtensionLine, DimensionLine } from "./cad-chrome";

const VIEWBOX_W = 1026;
const VIEWBOX_H = 162;

// Clean geometric CAD block glyphs for "SATYAM" on a 32x5 grid (32px uniform stroke)
const GLYPH_PATH = [
  "M1 1 H129 V33 H33 V65 H129 V161 H1 V129 H97 V97 H1 Z",
  "M161 1 H289 V161 H257 V97 H193 V161 H161 Z M193 33 V65 H257 V33 Z",
  "M321 1 H481 V33 H417 V161 H385 V33 H321 Z",
  "M513 1 H545 V65 H641 V1 H673 V97 H609 V161 H577 V97 H513 Z",
  "M705 1 H833 V161 H801 V97 H737 V161 H705 Z M737 33 V65 H801 V33 Z",
  "M865 1 H1025 V161 H993 V33 H961 V113 H929 V33 H897 V161 H865 Z",
].join(" ");

interface SiteFooterCadProps {
  profile: ProfileState;
  projectCount: number;
  syncedAt: string;
  syncStatus: SyncData["syncStatus"];
}

export function SiteFooterCad({
  profile,
  projectCount,
  syncedAt,
  syncStatus,
}: SiteFooterCadProps) {
  const istDate = getCanonicalClock(new Date(syncedAt)).dateLabel;
  const syncLabel = formatSyncTimeIST(syncedAt);

  return (
    <footer className="max-w-screen overflow-x-clip px-2">
      <div className="mx-auto border-x border-x-line md:max-w-3xl">
        <div className="screen-line-top screen-line-bottom before:z-1">
          <div className="stripe-divider h-10" />
        </div>

        <div className="relative">
          <div className="screen-line-bottom flex flex-wrap items-baseline gap-x-4 gap-y-1 px-4 py-3 text-sm">
            <span className="font-medium">
              {profile.handle.toLowerCase()}.github.io
            </span>
            <span className="text-muted-foreground">
              Live-synced GitHub portfolio built with a compact CAD layout.
            </span>
          </div>

          <dl className="grid grid-cols-2 gap-px bg-line font-mono md:grid-cols-4">
            <Field label="Built for">
              <FooterLink href={profile.githubUrl}>
                @{profile.handle}
              </FooterLink>
            </Field>

            <Field label="Design ref">
              <FooterLink href="https://chanhdai.com">chanhdai.com</FooterLink>
            </Field>

            <Field label="Last sync">
              <time dateTime={syncedAt}>
                {istDate} · {syncLabel}
              </time>
            </Field>

            <Field label="Projects">{projectCount} public</Field>

            <Field label="Host">GitHub Pages</Field>

            <Field label="Sync mode">
              {syncStatus === "live" ? "Live + Actions" : "Actions (30m)"}
            </Field>

            <Field label="Clock">IST · UTC+5:30</Field>

            <Field label="Location">{profile.location}</Field>

            <Field className="col-span-2" label="Built with">
              <ul className="grid grid-cols-2 gap-x-4 gap-y-1">
                <li>React 19</li>
                <li>Vite 8</li>
                <li>Tailwind CSS v4</li>
                <li>Motion 15</li>
              </ul>
            </Field>

            <Field label="Theme">Light / Dark (D)</Field>

            <Field label="Command">⌘K / Ctrl+K</Field>

            <Field className="col-span-2" label="Focus areas">
              <ul className="grid grid-cols-2 gap-x-4 gap-y-1">
                <li>Web Apps</li>
                <li>UI Systems</li>
                <li>3D Browser Games</li>
                <li>Android &amp; Rust</li>
              </ul>
            </Field>

            <Field label="Links">
              <ul className="flex flex-col gap-1">
                <li>
                  <FooterLink href={profile.githubUrl}>GitHub</FooterLink>
                </li>
                <li>
                  <FooterLink href={`${profile.githubUrl}?tab=repositories`}>
                    Repositories
                  </FooterLink>
                </li>
                <li>
                  <a href="#top" className="link-underline">
                    Back to top
                  </a>
                </li>
              </ul>
            </Field>

            <Field label="Builder">
              <div className="flex h-full flex-col justify-end gap-2">
                <SignatureMark className="h-7 w-auto self-start text-blue-900 dark:text-foreground" />
                <span className="border-t border-line pt-2 font-sans text-xs/none font-medium tracking-wider uppercase">
                  {profile.name}
                </span>
              </div>
            </Field>
          </dl>
        </div>
      </div>

      <InteractiveWordmark />

      <div className="h-(--fade-bottom-height)" />
      <div className="pb-[env(safe-area-inset-bottom,0)]" />
    </footer>
  );
}

function FooterLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <a
      className="link-underline"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  );
}

function Field({
  className,
  label,
  children,
}: {
  className?: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`flex min-w-0 flex-col gap-1 bg-background px-4 py-3 ${className ?? ""}`}
    >
      <dt className="text-[10px]/4 font-medium tracking-wider text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="flex-1 text-xs sm:text-[13px]">{children}</dd>
    </div>
  );
}

function SignatureMark({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 120 34"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M18 10 C8 4, 4 14, 14 18 C24 22, 18 30, 5 26" />
      <path d="M29 6 L29 27 M41 9 L30 19 L43 27" />
      <path d="M52 24 C64 20, 82 22, 108 17" strokeOpacity="0.65" />
    </svg>
  );
}

function InteractiveWordmark() {
  const uid = useId().replace(/:/g, "");
  const shouldReduceMotion = useReducedMotion();
  const rawX = useMotionValue(0.5);
  const gradX = useSpring(useTransform(rawX, [0, 1], [0, VIEWBOX_W]), {
    stiffness: 150,
    damping: 26,
  });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (shouldReduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    rawX.set((e.clientX - rect.left) / rect.width);
  };

  return (
    <>
      <div className="screen-line-top screen-line-bottom after:z-1 after:bg-foreground/15">
        <div
          className="overflow-hidden px-2"
          onMouseMove={handleMove}
          onMouseLeave={() => !shouldReduceMotion && rawX.set(0.5)}
        >
          <div className="mx-auto flex w-full max-w-5xl translate-y-[26%] items-center justify-center">
            <svg
              className="h-auto w-full select-none"
              viewBox={`0 0 ${VIEWBOX_W} ${VIEWBOX_H}`}
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden
            >
              <defs>
                <path id={`wm-glyphs-${uid}`} d={GLYPH_PATH} />
                <pattern
                  id={`wm-hatch-${uid}`}
                  width="8"
                  height="8"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    className="stroke-line"
                    d="M-1 1l2-2M0 8l8-8M7 9l2-2"
                    strokeWidth="1"
                  />
                </pattern>
                <motion.linearGradient
                  id={`wm-grad-${uid}`}
                  x1={gradX}
                  y1="0"
                  x2={VIEWBOX_W / 2}
                  y2={VIEWBOX_H}
                  gradientUnits="userSpaceOnUse"
                >
                  <stop
                    offset="0.55"
                    stopColor="var(--foreground)"
                    stopOpacity="0"
                  />
                  <stop
                    offset="1"
                    stopColor="var(--foreground)"
                    stopOpacity="0.38"
                  />
                </motion.linearGradient>
              </defs>

              <use
                href={`#wm-glyphs-${uid}`}
                fillRule="evenodd"
                clipRule="evenodd"
                fill={`url(#wm-hatch-${uid})`}
              />
              <use
                href={`#wm-glyphs-${uid}`}
                className="stroke-background"
                strokeWidth="2"
              />
              <use
                href={`#wm-glyphs-${uid}`}
                fillRule="evenodd"
                clipRule="evenodd"
                fill={`url(#wm-grad-${uid})`}
              />
              <use
                href={`#wm-glyphs-${uid}`}
                className="stroke-foreground/12"
                strokeWidth="1.5"
              />
            </svg>
          </div>
        </div>
      </div>

      <WordmarkWidthDimension />
    </>
  );
}

function WordmarkWidthDimension() {
  const [width, setWidth] = useState(VIEWBOX_W);

  const measureRef = useCallback((node: HTMLDivElement | null) => {
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => {
      setWidth(Math.round(entry.borderBoxSize[0].inlineSize));
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <Dimension
      ref={measureRef}
      className="relative mx-auto h-8 w-full max-w-5xl px-2"
    >
      <DimensionExtensionLine className="top-1 bottom-0 left-2" />
      <DimensionExtensionLine className="top-1 right-2 bottom-0" />
      <DimensionLine className="absolute inset-x-2 bottom-0">
        {width}
      </DimensionLine>
    </Dimension>
  );
}
