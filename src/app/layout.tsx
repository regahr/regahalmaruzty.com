import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { RefTracker } from "./components/Track";
import PageWait from "./components/Loading/PageWait";
import { siteUrl } from "@/content/site";

const description =
  "Senior Backend Engineer, 9+ years in fintech and banking. Node.js, TypeScript, PostgreSQL, distributed systems, and payments that are never wrong.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  alternates: { canonical: "/" },
  title: "Rega Halma Ruzty · Senior Backend Engineer",
  description,
  openGraph: {
    title: "Rega Halma Ruzty · Senior Backend Engineer",
    description,
    url: "/",
    siteName: "Rega Halma Ruzty",
    type: "profile",
    locale: "en_US",
    // image comes from app/opengraph-image.ts
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#0D2A22" };

// No CSS and no fonts here: the front page has its own (src/farm/home.css), the case studies and the
// note have components/Paper.
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        {children}
        {/* Vercel Web Analytics: cookieless page views. Starts counting once Analytics is enabled for the project.
            Always the production script: the development one is loaded from another site. */}
        <Analytics mode="production" />
        <RefTracker />
        <PageWait />
      </body>
    </html>
  );
}
