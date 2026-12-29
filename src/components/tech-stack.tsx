import { STACK } from "../data/portfolio";
import { Panel, PanelHeader, PanelTitle } from "./primitives";

export function TechStack() {
  return (
    <Panel id="stack">
      <PanelHeader>
        <PanelTitle>
          <a href="#stack" className="hover:opacity-80">
            Stack
          </a>
        </PanelTitle>
      </PanelHeader>

      <div className="relative [--badge-h:1.625rem] [--col-left:12rem]">
        <div
          className="pointer-events-none absolute inset-y-0 left-(--col-left) -z-1 w-px border-r border-dashed border-line max-sm:hidden"
          aria-hidden
        />

        {STACK.map((group, index) => (
          <div
            key={group.id}
            className="grid items-start gap-y-2 border-b border-line py-4 last:border-b-0 sm:grid-cols-[var(--col-left)_1fr]"
          >
            <div className="px-4 text-sm/(--badge-h) font-medium">
              <span
                className="mr-2 font-mono text-xs text-muted-foreground/80 select-none tabular-nums"
                aria-hidden
              >
                {(index + 1).toString().padStart(2, "0")}
              </span>
              {group.label}
            </div>

            <ul className="flex flex-wrap gap-1.5 px-4">
              {group.items.map((item) => (
                <li key={item.name} className="flex">
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-(--badge-h) items-center justify-center bg-zinc-50/80 px-2 font-mono text-xs text-foreground inset-ring-1 inset-ring-border transition-colors hover:bg-muted dark:bg-zinc-900/80"
                  >
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Panel>
  );
}
