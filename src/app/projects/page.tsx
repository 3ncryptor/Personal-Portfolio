import type { Metadata } from "next";
import ProjectsPageContent from "@/components/ProjectsPageContent";

export const metadata: Metadata = {
  title: "All Projects",
  description: "Every project, tool, and experiment — open source and shipped, all in one place.",
};

export default function ProjectsPage() {
  return <ProjectsPageContent />;
}
