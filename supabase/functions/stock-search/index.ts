// Stock photo search for the editor. Talks to Pexels and Pixabay with API keys stored as
// Edge Function secrets (PEXELS_API_KEY, PIXABAY_API_KEY). The keys never reach the browser.
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });

type Item = { id: string; thumb: string; full: string; w: number; h: number; by: string; link: string; source: string };

async function pexels(q: string, page: number, key: string) {
  const u = new URL(q ? "https://api.pexels.com/v1/search" : "https://api.pexels.com/v1/curated");
  if (q) u.searchParams.set("query", q);
  u.searchParams.set("per_page", "24");
  u.searchParams.set("page", String(page));
  const r = await fetch(u, { headers: { Authorization: key } });
  if (!r.ok) throw new Error("Pexels " + r.status);
  const d = await r.json();
  const items: Item[] = (d.photos ?? []).map((p: any) => ({
    id: "px" + p.id, thumb: p.src.medium, full: p.src.large, w: p.width, h: p.height,
    by: p.photographer, link: p.url, source: "Pexels",
  }));
  return { items, total: d.total_results ?? items.length };
}

async function pixabay(q: string, page: number, key: string) {
  const u = new URL("https://pixabay.com/api/");
  u.searchParams.set("key", key);
  if (q) u.searchParams.set("q", q);
  u.searchParams.set("image_type", "photo");
  u.searchParams.set("safesearch", "true");
  u.searchParams.set("per_page", "24");
  u.searchParams.set("page", String(page));
  const r = await fetch(u);
  if (!r.ok) throw new Error("Pixabay " + r.status);
  const d = await r.json();
  const items: Item[] = (d.hits ?? []).map((p: any) => ({
    id: "pb" + p.id, thumb: p.webformatURL, full: p.largeImageURL, w: p.imageWidth, h: p.imageHeight,
    by: p.user, link: p.pageURL, source: "Pixabay",
  }));
  return { items, total: d.totalHits ?? items.length };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  let b: { q?: string; source?: string; page?: number } = {};
  try { b = await req.json(); } catch (_) { /* empty */ }
  const q = String(b.q ?? "").trim().slice(0, 80);
  const page = Math.min(20, Math.max(1, Math.floor(Number(b.page) || 1)));
  const source = b.source === "pixabay" ? "pixabay" : "pexels";
  const key = Deno.env.get(source === "pexels" ? "PEXELS_API_KEY" : "PIXABAY_API_KEY");
  if (!key) return json({ error: "not_configured", source }, 200);
  try {
    const out = source === "pexels" ? await pexels(q, page, key) : await pixabay(q, page, key);
    return json(out);
  } catch (e) {
    return json({ error: "upstream", message: String((e as Error).message ?? e) }, 502);
  }
});
