export type MockupVariant = "vscode" | "extension" | "send" | "forecast";

export interface Project {
  id: string;
  title: string;
  description: string;
  tags: string[];
  status: string;
  repoUrl: string;
  liveUrl?: string;
  flagship?: boolean;
  featured: boolean;
  variant: MockupVariant;
}

// Single source of truth for every project — the homepage shows only the
// `featured` ones, `/projects` shows all of them. This is the seam where a
// future admin panel/DB fetch slots in without touching either consumer.
const projects: Project[] = [
  {
    id: "devstack",
    title: "DevStack",
    flagship: true,
    featured: true,
    description:
      "A modular, production-grade TypeScript CLI for scaffolding backend projects — a guided wizard, preset and advanced modes, module dependency resolution, and safe file merging.",
    tags: ["TypeScript", "Node.js", "CLI"],
    status: "Open Source · Backend Tooling",
    repoUrl: "https://github.com/3ncryptor/DevStack",
    variant: "vscode",
  },
  {
    id: "algoledger",
    title: "AlgoLedger",
    featured: true,
    description:
      "Auto-converts accepted competitive-programming submissions into a structured, version-controlled GitHub repo — GitHub itself is the database, no backend required.",
    tags: ["TypeScript", "Next.js", "Browser Extension"],
    status: "Live · Open Source",
    repoUrl: "https://github.com/3ncryptor/AlgoLedger",
    liveUrl: "https://algoledger-rouge.vercel.app",
    variant: "extension",
  },
  {
    id: "mailsender",
    title: "MailSender",
    featured: true,
    description:
      "Production-ready bulk email automation CLI — Gmail API, OAuth2 security, a template engine, and fault-tolerant retry logic with exponential backoff.",
    tags: ["Python", "Gmail API", "OAuth2"],
    status: "Open Source · Automation",
    repoUrl: "https://github.com/3ncryptor/MailSender",
    variant: "send",
  },
  {
    id: "aqi-forecast",
    title: "India AQI Forecasting",
    featured: true,
    description:
      "Exploratory analysis and multi-horizon PM2.5 forecasting per city — Random Forest regressors, a time-based train/test split, and a Rich-powered CLI.",
    tags: ["Python", "Pandas", "Rich CLI"],
    status: "Open Source · Data Science",
    repoUrl: "https://github.com/3ncryptor/DVA_Capstone_2",
    variant: "forecast",
  },
];

export function getAllProjects(): Project[] {
  return projects;
}

export function getFeaturedProjects(): Project[] {
  return projects.filter((p) => p.featured);
}
