"use client";

import { useEffect } from "react";
import { record } from "../Track";
import { profile } from "@/content/site";

declare global {
  interface Window {
    A?: Record<string, string>;
    FARM_CODE?: boolean;
  }
}

let started = false;

// The plain page needs only the puzzle.
async function plain() {
  const [{ startPuzzle }, { fitCode }] = await Promise.all([import("@/farm/puzzle.js"), import("@/farm/layout.js")]);
  startPuzzle();
  await document.fonts.ready;
  fitCode();
  addEventListener("resize", fitCode);
}

async function start() {
  const root = document.documentElement;
  if (!root.classList.contains("farm")) return plain();
  const pic = (name: string) => `/farm/${name}.webp`;
  window.A = { hill: pic("hill"), hill2: pic("hill@2"), sky: pic("sky"), sky2: pic("sky@2"), tree: pic("tree"), tree2: pic("tree@2") };
  try {
    await import("@/farm/main.js"); // starts by itself, and does nothing but the puzzle if class="farm" is gone meanwhile
    window.FARM_CODE = true;
  } catch {
    root.classList.remove("farm");
    await plain();
  }
}

// Name, title, CV and Email never wait for the 3D. The browser says when it has drawn them; one that
// does not say so (or a tab in the background) goes on after half a second.
const firstPaint = () =>
  new Promise<void>((done) => {
    setTimeout(done, 500);
    try {
      new PerformanceObserver((list) => {
        if (list.getEntriesByName("first-contentful-paint").length) done();
      }).observe({ type: "paint", buffered: true });
    } catch {
      // the half second it is
    }
  });

// The names of the places stay the ones of the old front page; the bar is new.
function countClick(e: MouseEvent) {
  const a = (e.target as Element | null)?.closest?.("a");
  const href = a?.getAttribute("href");
  if (!a || !href) return;
  const kind = href.startsWith("mailto:") ? "email" : href === profile.cv ? "cv" : null;
  if (!kind) return;
  const from = a.closest(".bar") ? "home-bar" : a.closest(".hi") ? "home-hero" : a.closest(".end p") ? "home-footer" : "home-hire";
  record(kind, from);
}

export default function FarmLoader() {
  useEffect(() => {
    document.addEventListener("click", countClick);
    if (!started) {
      started = true;
      firstPaint().then(start).catch(console.error);
    }
    return () => document.removeEventListener("click", countClick);
  }, []);
  return null;
}
