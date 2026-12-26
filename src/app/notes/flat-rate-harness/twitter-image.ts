import { articles } from "@/content/site";
import { shareCard } from "@/share";

const note = articles["flat-rate-harness"];
export const alt = note.title;
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";

export default function Image() {
  return shareCard(note.slug);
}
