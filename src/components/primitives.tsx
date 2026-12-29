import type { ComponentProps } from "react";
import { cn } from "../lib/utils";

export function Panel({ className, ...props }: ComponentProps<"section">) {
  return (
    <section
      data-slot="panel"
      className={cn(
        "screen-line-top screen-line-bottom border-x border-x-line",
        className
      )}
      {...props}
    />
  );
}

export function PanelHeader({ className, ...props }: ComponentProps<"header">) {
  return (
    <header
      data-slot="panel-header"
      className={cn("screen-line-bottom px-4 py-2.5", className)}
      {...props}
    />
  );
}

export function PanelTitle({
  as: Comp = "h2",
  className,
  ...props
}: ComponentProps<"h2"> & { as?: "h2" | "div" }) {
  return (
    <Comp
      data-slot="panel-title"
      className={cn(
        "group/panel-title font-heading text-2xl font-medium tracking-tight text-balance sm:text-3xl",
        className
      )}
      {...props}
    />
  );
}

export function PanelTitleSup({ className, ...props }: ComponentProps<"sup">) {
  return (
    <sup
      className={cn(
        "top-[-0.65em] ml-1 text-sm font-medium tracking-normal text-muted-foreground tabular-nums",
        className
      )}
      {...props}
    />
  );
}

export function PanelContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <div data-slot="panel-body" className={cn("p-4", className)} {...props} />
  );
}

export function IconTile({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="icon-tile"
      className={cn(
        "flex size-6 shrink-0 items-center justify-center select-none",
        "border border-foreground bg-background text-foreground dark:border-muted-foreground",
        "[&_svg]:pointer-events-none [&_svg]:size-3.5 [&_svg]:shrink-0",
        className
      )}
      {...props}
    />
  );
}

export function Tag({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="tag"
      className={cn(
        "inline-flex items-center border border-border bg-zinc-50 px-1.5 py-0.5 font-mono text-xs text-muted-foreground dark:bg-zinc-900/90",
        className
      )}
      {...props}
    />
  );
}

export function StripeDivider({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "stripe-divider h-(--separator-height) w-full border-x border-x-line",
        className
      )}
      aria-hidden
    />
  );
}
