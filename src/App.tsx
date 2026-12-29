import { useCallback, useEffect, useState } from "react";
import { AboutAndNumbers } from "./components/about-and-numbers";
import { FrameWidthDimension } from "./components/cad-chrome";
import { CommandMenu } from "./components/command-menu";
import { GitHubContributions } from "./components/github-contributions";
import { Overview, QuickLinks } from "./components/overview";
import { StripeDivider } from "./components/primitives";
import { ProfileHeader } from "./components/profile-header";
import { Projects } from "./components/projects";
import { SiteFooterCad } from "./components/site-footer-cad";
import { SiteHeader } from "./components/site-header";
import { TechStack } from "./components/tech-stack";
import { useGitHubSync } from "./lib/use-github-sync";

function applyTheme(nextDark: boolean) {
  const root = document.documentElement;
  root.classList.toggle("dark", nextDark);
  try {
    localStorage.setItem("theme", nextDark ? "dark" : "light");
  } catch {
    // Ignore storage errors
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", nextDark ? "#09090b" : "#ffffff");
}

export function App() {
  const [commandOpen, setCommandOpen] = useState(false);
  const { profile, projects, contributions, syncedAt, syncStatus, refresh } =
    useGitHubSync();

  const toggleTheme = useCallback(() => {
    const isDark = document.documentElement.classList.contains("dark");
    applyTheme(!isDark);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
        return;
      }

      if (!isTyping && !e.metaKey && !e.ctrlKey && !e.altKey) {
        if (e.key.toLowerCase() === "d") {
          toggleTheme();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggleTheme]);

  return (
    <div className="min-h-screen overflow-x-clip text-foreground">
      <SiteHeader
        profile={profile}
        onOpenCommand={() => setCommandOpen(true)}
        onToggleTheme={toggleTheme}
      />

      <main className="max-w-screen overflow-x-clip px-2">
        <div className="mx-auto md:max-w-3xl">
          <FrameWidthDimension />
          <ProfileHeader profile={profile} />
          <StripeDivider />

          <Overview profile={profile} />
          <QuickLinks profile={profile} />
          <GitHubContributions
            profile={profile}
            contributions={contributions}
            syncedAt={syncedAt}
            syncStatus={syncStatus}
            onRefresh={refresh}
          />
          <StripeDivider />

          <AboutAndNumbers profile={profile} contributions={contributions} />
          <StripeDivider />

          <Projects profile={profile} projects={projects} />
          <StripeDivider />

          <TechStack />
        </div>
      </main>

      <SiteFooterCad
        profile={profile}
        projectCount={projects.length}
        syncedAt={syncedAt}
        syncStatus={syncStatus}
      />

      <CommandMenu
        open={commandOpen}
        profile={profile}
        projects={projects}
        onClose={() => setCommandOpen(false)}
        onToggleTheme={toggleTheme}
        onRefresh={() => void refresh(true)}
      />
    </div>
  );
}

export default App;
