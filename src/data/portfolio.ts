export type ProjectCategory = "all" | "apps" | "games" | "systems";

export interface Project {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<ProjectCategory, "all">;
  period: string;
  language: string;
  description: string;
  tags: string[];
  repoUrl: string;
  liveUrl?: string;
  stars?: number;
  forks?: number;
  pushedAt?: string;
  topLevel: string[];
  icon:
    | "palette"
    | "layers"
    | "lock"
    | "alarm"
    | "activity"
    | "crosshair"
    | "map"
    | "palmtree"
    | "radio"
    | "dices"
    | "eye"
    | "book"
    | "gamepad"
    | "terminal"
    | "code";
  featured?: boolean;
  defaultOpen?: boolean;
  isAutoSynced?: boolean;
}

export interface CuratedProjectMeta extends Project {
  repoName: string;
}

export interface StackCategory {
  id: string;
  label: string;
  items: { name: string; href: string }[];
}

export const PROFILE = {
  name: "Satyam Kumar",
  handle: "IMMENSE-BUILDER",
  role: "Independent Builder",
  location: "Delhi, India",
  locationUrl: "https://www.google.com/maps/search/?api=1&query=Delhi%2C+India",
  timeZone: "Asia/Kolkata",
  githubUrl: "https://github.com/IMMENSE-BUILDER",
  reposUrl: "https://github.com/IMMENSE-BUILDER?tab=repositories",
  joined: "Jan 2026",
  bio: "Dedicated to the cause of my projects!",
  taglines: [
    "Dedicated to the cause of my projects!",
    "Web apps, UI libraries & 3D browser games.",
    "TypeScript · Three.js · Rust · Kotlin.",
    "Building from Delhi.",
  ],
  about: [
    "I’m an independent builder in Delhi working across full-stack web apps, reusable React UI systems, 3D browser games, native Android utilities, and Rust desktop tools.",
    "This page is a trimmed-down index of my public GitHub builds — focused on shipped tools, live deployments, and interactive experiments.",
  ],
  avatarUrl: "./avatar.png",
  stats: {
    publicRepos: 27,
    originalPublicRepos: 16,
    forks: 11,
    stars: 5,
    liveDeployments: 6,
  },
};

export const PROJECTS: Project[] = [
  {
    id: "editrim",
    title: "editrim",
    subtitle: "AI-powered, local-first design studio",
    category: "apps",
    period: "Oct – Dec 2026",
    language: "TypeScript",
    description:
      "An AI-powered, local-first Canva alternative covering design, edit, write, illustration, and visual review workflows. Built with React, Vite, TypeScript, and Vercel AI Gateway.",
    tags: ["TypeScript", "React", "Vite", "AI", "Vercel AI Gateway"],
    repoUrl: "https://github.com/IMMENSE-BUILDER/editrim",
    liveUrl: "https://editrim.vercel.app",
    forks: 1,
    topLevel: ["api/", "server/", "src/", "docs/", "plans/", "scripts/", "vite.config.ts", "vercel.json"],
    icon: "palette",
    featured: true,
    defaultOpen: true,
  },
  {
    id: "victory-ui",
    title: "Victory UI",
    subtitle: "500 live React components in 49 families",
    category: "apps",
    period: "Nov – Dec 2026",
    language: "TypeScript",
    description:
      "Curated React component library and design system showcasing 500 live components organized into 49 families, built with Next.js, TypeScript, and Tailwind CSS.",
    tags: ["TypeScript", "Next.js", "React", "Tailwind CSS", "Design System"],
    repoUrl: "https://github.com/IMMENSE-BUILDER/victory-ui",
    liveUrl: "https://victoryui.vercel.app",
    stars: 1,
    topLevel: ["app/", "components/", "hooks/", "styles/", "utils/", "next.config.ts"],
    icon: "layers",
    featured: true,
  },
  {
    id: "vaultlock",
    title: "VaultLock",
    subtitle: "Standalone Windows file & folder locker",
    category: "systems",
    period: "Dec 2026",
    language: "Rust",
    description:
      "Lightweight, secure standalone Windows file and folder locker written in Rust using Argon2id key derivation, XChaCha20-Poly1305 encryption, and an egui desktop interface.",
    tags: ["Rust", "egui", "Argon2id", "XChaCha20-Poly1305", "Windows"],
    repoUrl: "https://github.com/IMMENSE-BUILDER/vaultlock",
    topLevel: ["Cargo.toml", "Cargo.lock", "src/", "tests/", "docs/", "LICENSE-MIT"],
    icon: "lock",
    featured: true,
  },
  {
    id: "timecure",
    title: "Timecure",
    subtitle: "Material 3 cognitive alarm & focus app",
    category: "systems",
    period: "Nov 2026",
    language: "Kotlin",
    description:
      "Unstoppable Material 3 cognitive wake-up alarm, Pomodoro chronometer, MP3 trimmer, and Vercel AI Gateway assistant for Android — accompanied by a dedicated companion website.",
    tags: ["Kotlin", "Android", "Material 3", "Gradle", "Vercel AI Gateway"],
    repoUrl: "https://github.com/IMMENSE-BUILDER/Timecure",
    liveUrl: "https://timecure.vercel.app",
    topLevel: ["app/", "website/", "gradle/", "build.gradle.kts", "settings.gradle.kts"],
    icon: "alarm",
    featured: true,
  },
  {
    id: "medpulse",
    title: "MedPulse",
    subtitle: "Next.js web application",
    category: "apps",
    period: "Oct 2026",
    language: "TypeScript",
    description:
      "Full-stack TypeScript web application structured with Next.js, Tailwind CSS, design documentation, and automated Vitest test coverage, deployed live on Vercel.",
    tags: ["TypeScript", "Next.js", "Vitest", "Vercel"],
    repoUrl: "https://github.com/IMMENSE-BUILDER/MedPulse",
    liveUrl: "https://medpulse-ai-snowy.vercel.app",
    stars: 1,
    topLevel: ["src/", "tests/", "docs/", "DESIGN.md", "next.config.mjs", "vitest.config.mts"],
    icon: "activity",
    featured: true,
  },
  {
    id: "rust-and-ruin",
    title: "Rust and Ruin",
    subtitle: "3D comic-noir survival wave shooter",
    category: "games",
    period: "Dec 2026",
    language: "GDScript",
    description:
      "3D top-down post-apocalyptic survival wave shooter built in Godot 4.6 (WebGL 2.0) with Pulp Comic-Noir styling, custom Tripo 3D assets, spring-physics micro-animations, and direct Scrap armory.",
    tags: ["Godot 4.6", "GDScript", "WebGL 2.0", "Shaders", "3D"],
    repoUrl: "https://github.com/IMMENSE-BUILDER/rust-and-ruin",
    topLevel: ["project.godot", "scenes/", "scripts/", "shaders/", "assets/", "tests/", "tools/"],
    icon: "crosshair",
  },
  {
    id: "key-lento",
    title: "Key Lento",
    subtitle: "Retro 2.5D open-world browser game",
    category: "games",
    period: "Dec 2026",
    language: "TypeScript",
    description:
      "Retro 2.5D open-world crime game running in the browser, powered by TypeScript, Three.js rendering, and Rapier physics.",
    tags: ["TypeScript", "Three.js", "Rapier", "Browser Game"],
    repoUrl: "https://github.com/IMMENSE-BUILDER/key-lento",
    topLevel: ["index.html", "package.json", "src/", "tsconfig.json"],
    icon: "map",
  },
  {
    id: "beach-mafia",
    title: "Beach Mafia",
    subtitle: "Procedural 3D isometric syndicate sim",
    category: "games",
    period: "Dec 2026",
    language: "TypeScript",
    description:
      "3D isometric beachfront business and crime-syndicate simulator built with TypeScript, Vite, and Three.js — with all models, textures, shaders, and sounds generated in code.",
    tags: ["TypeScript", "Vite", "Three.js", "Procedural Audio"],
    repoUrl: "https://github.com/IMMENSE-BUILDER/beach-mafia",
    topLevel: ["index.html", "package.json", "src/", "vite.config.ts", "tsconfig.json"],
    icon: "palmtree",
  },
  {
    id: "gravelight",
    title: "Gravelight",
    subtitle: "First-person coastal horde survival",
    category: "games",
    period: "Dec 2026",
    language: "TypeScript",
    description:
      "Original first-person horde survival game set in a storm-bound coastal relay station, built with TypeScript, Vite, and Three.js.",
    tags: ["TypeScript", "Vite", "Three.js", "FPS"],
    repoUrl: "https://github.com/IMMENSE-BUILDER/gravelight",
    topLevel: ["index.html", "src/", "tests/", "tools/", "vite.config.ts"],
    icon: "radio",
  },
  {
    id: "neon-syndicate-casino",
    title: "Neon Syndicate Casino",
    subtitle: "Isometric 3D casino & security tycoon",
    category: "games",
    period: "Dec 2026",
    language: "TypeScript",
    description:
      "Isometric 3D casino management and security tycoon game built with TypeScript, Vite, and Three.js.",
    tags: ["TypeScript", "Vite", "Three.js", "Simulation"],
    repoUrl: "https://github.com/IMMENSE-BUILDER/neon-syndicate-casino",
    topLevel: ["index.html", "docs/", "src/", "tests/", "vite.config.ts"],
    icon: "dices",
  },
  {
    id: "thief-simulator-greenview",
    title: "Greenview Terrace",
    subtitle: "Isometric 3D stealth heist game",
    category: "games",
    period: "Dec 2026",
    language: "TypeScript",
    description:
      "Isometric 3D stealth heist game set in Greenview Terrace, built with TypeScript, Vite, and Three.js.",
    tags: ["TypeScript", "Vite", "Three.js", "Stealth"],
    repoUrl: "https://github.com/IMMENSE-BUILDER/thief-simulator-greenview",
    topLevel: ["ARCHITECTURE.md", "index.html", "scripts/", "src/", "tests/", "vite.config.ts"],
    icon: "eye",
  },
  {
    id: "study-forge",
    title: "Study-Forge",
    subtitle: "Installable study PWA & cheatsheet hub",
    category: "apps",
    period: "Sep – Dec 2026",
    language: "JavaScript",
    description:
      "Progressive web application structured with a service worker, offline manifest, cheatsheets, syllabus module, liquid-glass navigation script, and mobile Cordova scaffolding.",
    tags: ["JavaScript", "PWA", "Service Worker", "Cordova", "Vercel"],
    repoUrl: "https://github.com/IMMENSE-BUILDER/Study-Forge",
    topLevel: ["api/", "cheatsheets/", "icons/", "manifest.json", "sw.js", "syllabus.js", "vercel.json"],
    icon: "book",
  },
];

export const CURATED_BY_REPO: Record<string, CuratedProjectMeta> = Object.fromEntries(
  PROJECTS.map((project) => [
    project.repoUrl.split("/").pop() || project.id,
    {
      ...project,
      repoName: project.repoUrl.split("/").pop() || project.id,
    },
  ])
);

export const STACK: StackCategory[] = [
  {
    id: "languages",
    label: "Languages",
    items: [
      { name: "TypeScript", href: "https://www.typescriptlang.org" },
      { name: "JavaScript", href: "https://developer.mozilla.org/en-US/docs/Web/JavaScript" },
      { name: "Rust", href: "https://www.rust-lang.org" },
      { name: "Kotlin", href: "https://kotlinlang.org" },
      { name: "GDScript", href: "https://godotengine.org" },
      { name: "HTML / CSS", href: "https://developer.mozilla.org" },
    ],
  },
  {
    id: "web-ui",
    label: "Web & UI",
    items: [
      { name: "React", href: "https://react.dev" },
      { name: "Next.js", href: "https://nextjs.org" },
      { name: "Tailwind CSS", href: "https://tailwindcss.com" },
      { name: "Vite", href: "https://vite.dev" },
      { name: "PWA", href: "https://web.dev/explore/progressive-web-apps" },
      { name: "Vercel AI Gateway", href: "https://vercel.com/ai-gateway" },
    ],
  },
  {
    id: "games-3d",
    label: "3D & Game Dev",
    items: [
      { name: "Three.js", href: "https://threejs.org" },
      { name: "Rapier", href: "https://rapier.rs" },
      { name: "Godot 4.6", href: "https://godotengine.org" },
      { name: "WebGL 2.0", href: "https://www.khronos.org/webgl/" },
      { name: "Shaders", href: "https://thebookofshaders.com" },
    ],
  },
  {
    id: "mobile-desktop",
    label: "Mobile & Desktop",
    items: [
      { name: "Android", href: "https://developer.android.com" },
      { name: "Material 3", href: "https://m3.material.io" },
      { name: "egui", href: "https://www.egui.rs" },
      { name: "Gradle", href: "https://gradle.org" },
      { name: "Cordova", href: "https://cordova.apache.org" },
    ],
  },
  {
    id: "security-tooling",
    label: "Security & Tooling",
    items: [
      { name: "Argon2id", href: "https://en.wikipedia.org/wiki/Argon2" },
      { name: "XChaCha20-Poly1305", href: "https://doc.libsodium.org" },
      { name: "Vitest", href: "https://vitest.dev" },
      { name: "GitHub Actions", href: "https://github.com/features/actions" },
      { name: "Vercel", href: "https://vercel.com" },
    ],
  },
];
