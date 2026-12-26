import { caseStudies } from "@/content/site";
import { shareCard } from "@/share";

// Per case study preview card, same look as the homepage card.
export const alt = "Case study by Rega Halma Ruzty";
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";

export function generateStaticParams() {
  return caseStudies.map((c) => ({ slug: c.slug }));
}

export default function Image({ params }: { params: { slug: string } }) {
  return shareCard((caseStudies.find((c) => c.slug === params.slug) ?? caseStudies[0]).slug);
}
