import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Link preview cards (LinkedIn, Slack, X): the hill with the words of the page, 1200 x 630, drawn once.
// A changed title or result needs a new picture here.
export async function shareCard(name: string) {
  const jpg = await readFile(join(process.cwd(), "src/share", `${name}.jpg`));
  return new Response(new Uint8Array(jpg), { headers: { "content-type": "image/jpeg" } });
}
