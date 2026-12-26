import type { ReactNode } from "react";
import localFont from "next/font/local";
import "../../globals.css";

// Look of the case studies and the note: fonts, colours and Tailwind, kept away from the front page.
const parkinsans = localFont({
  src: "../../fonts/Parkinsans[wght].ttf",
  variable: "--font-parkin-sans",
  weight: "100 900",
});

// Self-hosted (OFL, see fonts/JetBrainsMono-OFL.txt): next/font/google 14.2.x
// fails on Vercel when Google serves font URLs without a file extension.
const jetbrainsMono = localFont({
  src: [
    { path: "../../fonts/jetbrains-mono-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../fonts/jetbrains-mono-latin-500-normal.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-jetbrains-mono",
});

export default function Paper({ children }: { children: ReactNode }) {
  return <div className={`${parkinsans.variable} ${jetbrainsMono.variable} font-sans antialiased`}>{children}</div>;
}
