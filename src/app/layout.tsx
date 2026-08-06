import type { Metadata } from "next";
import { Geist, Geist_Mono, Poppins } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import Noise from "@/components/Noise";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["200", "300", "400", "500", "600", "700"],
});

const cabinetGrotesk = localFont({
  src: "../../public/CabinetGrotesk-Bold.otf",
  variable: "--font-serif",
  display: "swap",
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE_URL = "https://aryanvibhuti-dev.vercel.app";
const SITE_TITLE = "Aryan Vibhuti — Full-Stack Developer & AI Engineer";
const SITE_DESCRIPTION =
  "Full-stack developer and AI engineer building production systems, security-minded infrastructure, and automations — based in New Delhi, open to remote work.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s — Aryan Vibhuti",
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "Aryan Vibhuti",
    "full-stack developer",
    "AI engineer",
    "software engineer New Delhi",
    "3ncryptor",
    "BellCurve Studio",
  ],
  authors: [{ name: "Aryan Vibhuti", url: SITE_URL }],
  creator: "Aryan Vibhuti",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    siteName: "Aryan Vibhuti",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    creator: "@3ncryptor",
  },
  robots: {
    index: true,
    follow: true,
  },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Aryan Vibhuti",
  url: SITE_URL,
  jobTitle: "Full-Stack Developer & AI Engineer",
  description: SITE_DESCRIPTION,
  address: {
    "@type": "PostalAddress",
    addressLocality: "New Delhi",
    addressCountry: "IN",
  },
  sameAs: [
    "https://github.com/3ncryptor",
    "https://www.linkedin.com/in/aryan-vibhuti/",
    "https://x.com/3ncryptor",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${poppins.variable} ${cabinetGrotesk.variable} ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col relative">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <Noise patternAlpha={20} patternRefreshInterval={4} />
        {children}
      </body>
    </html>
  );
}
