import { profile } from "@/content/site";
import { shareCard } from "@/share";

export const alt = `${profile.name}, ${profile.title}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";

export default function OpengraphImage() {
  return shareCard("home");
}
