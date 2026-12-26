import "@/farm/home.css";
import page from "@/farm/page.mjs";
import { STOPS, lengths } from "@/farm/layout.js";
import FarmLoader from "./components/FarmLoader";
import Loading from "./components/Loading";
import { profile, siteUrl } from "@/content/site";

// The front page. All words come from src/farm/words.mjs and are in this document as plain HTML.
// Without the script it is the plain page; the first line of script adds class="farm", and
// FarmLoader brings the 3D after the first paint.

// Person structured data: helps search engines tie the site, GitHub and LinkedIn to one person.
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  url: `${siteUrl}/`,
  jobTitle: profile.title,
  description:
    "Senior Backend Engineer with 9+ years in fintech, banking, healthcare and enterprise systems.",
  email: `mailto:${profile.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Bandung", addressCountry: "ID" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "Padjadjaran University" },
  hasCredential: [
    { "@type": "EducationalOccupationalCredential", name: "MongoDB Certified DBA Associate (C100DBA)" },
    { "@type": "EducationalOccupationalCredential", name: "MongoDB Certified Developer Associate (C100DEV)" },
  ],
  knowsAbout: ["Backend engineering", "Node.js", "TypeScript", "PostgreSQL", "Distributed systems", "Payments", "Idempotency", "Reconciliation"],
  sameAs: [profile.github, profile.linkedin],
};

// In the draft the case studies opened in a new tab, because the draft was a file. Here they are pages
// of this site and open in place, as before. The CV is a download, as before.
const html = page
  .replace(/href="(\/[^"]*)" target="_blank" rel="noopener noreferrer"/g, 'href="$1"')
  .replaceAll(`href="${profile.cv}"`, `href="${profile.cv}" download`);

// Who wants the plain page (?plain) gets it before anything is drawn. If the engine does not arrive
// at all (bad line, blocked file), the words must not stay hidden: after 12 s it is the plain page.
const FIRST = `(function(d,q){if(/[?&]plain(?![a-z])/.test(q))return;d.classList.add("farm");setTimeout(function(){if(!window.FARM_CODE)d.classList.remove("farm")},12000)})(document.documentElement,location.search)`;

// The same lengths the engine sets, so the page has its full height before the engine is there.
const T = (phone: boolean) => STOPS.map((s: string, i: number) => `#${s}{--T:${lengths(phone)[i]}}`).join("");
const LENGTHS = `${T(false)}@media(max-width:759.98px),(max-aspect-ratio:4/5){${T(true)}}`;

// Fetched together with the page instead of after the CSS. (ReactDOM.preload has no media query, so the picture is a plain tag.)
const parkinsans = new URL("./fonts/Parkinsans[wght].ttf", import.meta.url).toString();
const jetbrains = new URL("./fonts/jetbrains-mono-latin-400-normal.woff2", import.meta.url).toString();

export default function Home() {
  return (
    <>
      <link rel="preload" as="font" type="font/ttf" crossOrigin="anonymous" href={parkinsans} />
      <link rel="preload" as="font" type="font/woff2" crossOrigin="anonymous" href={jetbrains} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }}
      />
      <script dangerouslySetInnerHTML={{ __html: FIRST }} />
      <style dangerouslySetInnerHTML={{ __html: LENGTHS }} />
      <noscript>
        <style dangerouslySetInnerHTML={{ __html: ".run,.tofarm{display:none!important}" }} />
      </noscript>
      <div id="still" className="fx" />
      <div style={{ display: "contents" }} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: html }} />
      <Loading />
      <FarmLoader />
    </>
  );
}
