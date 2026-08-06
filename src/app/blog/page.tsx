import type { Metadata } from "next";
import BlogComingSoon from "@/components/BlogComingSoon";

export const metadata: Metadata = {
  title: "Blog — Aryan Vibhuti",
  description: "Notes on design, code, and process — coming soon.",
};

export default function BlogPage() {
  return <BlogComingSoon />;
}
