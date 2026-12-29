import type { ComponentProps } from "react";
import { cn } from "../lib/utils";

type Orientation = "horizontal" | "vertical";

export function Dimension({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="dimension"
      className={cn(
        "pointer-events-none text-dimension select-none",
        className
      )}
      aria-hidden
      {...props}
    />
  );
}

export function DimensionLine({
  orientation = "horizontal",
  className,
  children,
  ...props
}: ComponentProps<"div"> & { orientation?: Orientation }) {
  const isVertical = orientation === "vertical";
  return (
    <div
      className={cn(
        "flex items-center",
        isVertical ? "flex-col py-px" : "px-px",
        className
      )}
      {...props}
    >
      <DimensionArrow orientation={orientation} />
      <div className={cn("flex-1 bg-current", isVertical ? "w-px" : "h-px")} />
      {children != null && (
        <span
          className={cn(
            "font-mono text-[11px]/none text-dimension-foreground tabular-nums",
            isVertical ? "py-1" : "px-1.5"
          )}
        >
          {children}
        </span>
      )}
      <div className={cn("flex-1 bg-current", isVertical ? "w-px" : "h-px")} />
      <DimensionArrow
        orientation={orientation}
        className={isVertical ? "-scale-y-100" : "-scale-x-100"}
      />
    </div>
  );
}

export function DimensionExtensionLine({
  orientation = "vertical",
  className,
  ...props
}: ComponentProps<"div"> & { orientation?: Orientation }) {
  return (
    <div
      className={cn(
        "absolute bg-current",
        orientation === "vertical" ? "w-px" : "h-px",
        className
      )}
      {...props}
    />
  );
}

function DimensionArrow({
  orientation,
  className,
}: {
  orientation: Orientation;
  className?: string;
}) {
  const isVertical = orientation === "vertical";
  return (
    <svg
      className={cn("shrink-0", className)}
      width={isVertical ? 7 : 9}
      height={isVertical ? 9 : 7}
      viewBox={isVertical ? "0 0 7 9" : "0 0 9 7"}
      fill="none"
      stroke="currentColor"
      strokeWidth={1}
      strokeLinejoin="round"
    >
      <path d={isVertical ? "M3.5.5 6.5 8.5h-6Z" : "M.5 3.5 8.5.5v6Z"} />
    </svg>
  );
}

export function FrameWidthDimension({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "hidden border-x border-x-line pt-2 min-[49rem]:block",
        className
      )}
    >
      <div className="relative h-4">
        <Dimension className="absolute -inset-x-px inset-y-0">
          <DimensionExtensionLine className="inset-y-0 left-0" />
          <DimensionExtensionLine className="inset-y-0 right-0" />
          <DimensionLine className="absolute inset-x-0 top-1/2 -translate-y-1/2">
            768
          </DimensionLine>
        </Dimension>
      </div>
    </div>
  );
}

export function DiameterDimension({
  diameter,
  className,
}: {
  diameter: number;
  className?: string;
}) {
  return (
    <Dimension className={cn("absolute inset-0", className)}>
      <DimensionExtensionLine
        orientation="horizontal"
        className="top-0 right-1/2 -left-8"
      />
      <DimensionExtensionLine
        orientation="horizontal"
        className="top-full right-1/2 -left-8 -translate-y-px"
      />
      <DimensionLine
        orientation="vertical"
        className="absolute inset-y-0 -left-6 -translate-x-1/2"
      >
        Ø{diameter}
      </DimensionLine>
    </Dimension>
  );
}

export function HandwrittenNote({
  className,
  ...props
}: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute font-handwritten text-[1.05rem]/none text-blue-900 select-none dark:text-muted-foreground",
        className
      )}
      {...props}
    />
  );
}

export function HandwrittenArrow({
  className,
  ...props
}: ComponentProps<"svg">) {
  return (
    <svg
      className={cn(
        "size-8 shrink-0 text-blue-900 dark:text-muted-foreground",
        className
      )}
      viewBox="0 0 40 40"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      <path d="M34 4c1 15-5 26-21 30" />
      <path d="m22 37-9-3 7.5-8" />
    </svg>
  );
}
