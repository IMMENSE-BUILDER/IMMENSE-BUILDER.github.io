import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PROFILE } from "../data/portfolio";
import type { ProfileState } from "../lib/use-github-sync";
import {
  DiameterDimension,
  HandwrittenArrow,
  HandwrittenNote,
} from "./cad-chrome";
import { SKMarkIsometric } from "./sk-mark-isometric";

export function ProfileHeader({ profile }: { profile: ProfileState }) {
  const taglines = [
    profile.bio || PROFILE.taglines[0],
    ...PROFILE.taglines.slice(1),
  ];

  return (
    <section
      id="top"
      className="screen-line-bottom grid grid-cols-[auto_1fr] grid-rows-[1fr_auto] overflow-y-clip border-x border-x-line after:z-1"
    >
      <figure className="relative col-span-2 p-2 sm:col-span-1 sm:col-start-2 sm:p-4">
        <SKMarkIsometric />

        <HandwrittenNote
          className="bottom-14 left-full ml-3 hidden w-36 flex-col items-start pointer-fine:xl:flex"
          aria-hidden
        >
          <HandwrittenArrow className="-scale-y-100 -rotate-6" />
          <span className="ml-2 -rotate-6 leading-tight">
            follows your cursor
            <br />
            click to press
          </span>
        </HandwrittenNote>
      </figure>

      <div className="flex flex-col sm:row-span-2 sm:row-start-1">
        <div className="screen-line-top mt-auto shrink-0 border-r border-line p-2 sm:p-3">
          <div className="relative z-10 size-28 rounded-full min-[24rem]:size-32 sm:size-40">
            <img
              className="block size-full rounded-[inherit] object-cover select-none"
              src={profile.avatarUrl}
              alt={`${profile.name} avatar`}
              width={160}
              height={160}
              onError={(e) => {
                e.currentTarget.src = PROFILE.avatarUrl;
              }}
            />
            <div
              className="pointer-events-none absolute inset-0 rounded-[inherit] inset-ring-1 inset-ring-foreground/80 dark:inset-ring-foreground/25"
              aria-hidden
            />

            <DiameterDimension
              className="-z-1 hidden lg:block"
              diameter={160}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col">
        <div className="z-1 mt-auto border-t border-line">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 px-4 py-2">
            <h1 className="text-2xl/none font-medium tracking-tight sm:text-3xl/none">
              {profile.name}
            </h1>
            <span className="font-mono text-xs text-muted-foreground">
              @{profile.handle}
            </span>
          </div>

          <div className="flex min-h-10 items-center border-t border-line px-4 py-1.5 sm:min-h-9">
            <RotatingTaglines items={taglines} />
          </div>
        </div>
      </div>
    </section>
  );
}

function RotatingTaglines({ items }: { items: string[] }) {
  const [index, setIndex] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (shouldReduceMotion || items.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % items.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [items.length, shouldReduceMotion]);

  if (shouldReduceMotion) {
    return (
      <p className="font-mono text-xs text-muted-foreground sm:text-sm">
        {items[0]}
      </p>
    );
  }

  return (
    <div className="relative overflow-hidden py-0.5">
      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={`${index}-${items[index % items.length]}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="font-mono text-xs text-muted-foreground sm:text-sm"
        >
          {items[index % items.length]}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
