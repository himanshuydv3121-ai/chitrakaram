// Stock photo search + image relay for the editor. Pexels / Pixabay keys live only here (Edge Function secrets).
// Image relay: the browser asks us to fetch a photo from an allow-listed host, because those hosts often block
// hotlinking from other websites or do not send CORS headers.
//
// Hardening (audit, December 2026):
//  - Only signed-in members may call it. The gateway (verify_jwt) has already checked the token's signature, so we
//    only read its claims here; the public anon key (role "anon") is refused.
//  - Per-member rate limit (best effort, per function instance).
//  - The relay follows redirects by hand and re-checks the allow-list on every hop, accepts only plain image
//    types, and stops streaming past 15 MB even when the upstream does not send a Content-Length.
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });

type Item = { id: string; thumb: string; full: string; w: number; h: number; by: string; link: string; source: string };

// ---- who is calling -------------------------------------------------------------------------------------------
function memberId(req: Request): string | null {
  const m = (req.headers.get("Authorization") ?? "").match(/^Bearer\s+[\w-]+\.([\w-]+)\.[\w-]+$/i);
  if (!m) return null;
  try {
    const b64 = m[1].replace(/-/g, "+").replace(/_/g, "/");
    const claims = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))));
    return claims.role === "authenticated" && typeof claims.sub === "string" ? claims.sub : null;
  } catch (_) {
    return null;
  }
}

// ---- rate limit (per member, per minute) ----------------------------------------------------------------------
const hits = new Map<string, { n: number; t: number }>();
function allow(key: string, max: number): boolean {
  const now = Date.now();
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v.t > 60_000) hits.delete(k);
  const h = hits.get(key);
  if (!h || now - h.t > 60_000) { hits.set(key, { n: 1, t: now }); return true; }
  h.n++;
  return h.n <= max;
}

// ---- search ---------------------------------------------------------------------------------------------------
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

// ---- image relay ----------------------------------------------------------------------------------------------
const HOSTS = ["pixabay.com", "cdn.pixabay.com", "images.pexels.com"];
const MAX_BYTES = 15 * 1024 * 1024;
const IMAGE_TYPE = /^image\/(jpeg|png|webp|gif|avif)\b/i; // no SVG: it can carry script

async function fetchAllowed(start: URL): Promise<Response> {
  let u = start;
  for (let hop = 0; hop < 4; hop++) {
    if (u.protocol !== "https:" || (u.port && u.port !== "443") || !HOSTS.includes(u.hostname)) {
      throw new Error("host_not_allowed");
    }
    const r = await fetch(u, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; ChitrakaramImageRelay/1.0)", Accept: "image/*" },
      redirect: "manual",
    });
    if (r.status >= 300 && r.status < 400) {
      const loc = r.headers.get("location");
      await r.body?.cancel();
      if (!loc) throw new Error("bad_redirect");
      u = new URL(loc, u);
      continue;
    }
    return r;
  }
  throw new Error("too_many_redirects");
}

function capped(body: ReadableStream<Uint8Array>, max: number) {
  let n = 0;
  return body.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, ctl) {
      n += chunk.byteLength;
      if (n > max) { ctl.error(new Error("too_large")); return; }
      ctl.enqueue(chunk);
    },
  }));
}

async function relay(raw: string) {
  if (raw.length > 2048) return json({ error: "bad_url" }, 400);
  let u: URL;
  try { u = new URL(raw); } catch (_) { return json({ error: "bad_url" }, 400); }
  let r: Response;
  try { r = await fetchAllowed(u); } catch (e) {
    const code = String((e as Error).message);
    return json({ error: code === "host_not_allowed" ? "host_not_allowed" : "upstream" }, code === "host_not_allowed" ? 400 : 502);
  }
  if (!r.ok || !r.body) return json({ error: "upstream", status: r.status }, 502);
  const ct = r.headers.get("content-type") ?? "";
  if (!IMAGE_TYPE.test(ct)) { await r.body.cancel(); return json({ error: "not_image" }, 502); }
  if (Number(r.headers.get("content-length") ?? 0) > MAX_BYTES) { await r.body.cancel(); return json({ error: "too_large" }, 413); }
  return new Response(capped(r.body, MAX_BYTES), {
    status: 200,
    headers: { ...cors, "Content-Type": ct, "X-Content-Type-Options": "nosniff", "Cache-Control": "private, max-age=3600" },
  });
}

// ---- entry point ----------------------------------------------------------------------------------------------
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const member = memberId(req);
  if (!member) return json({ error: "login_required" }, 401);

  let b: { q?: string; source?: string; page?: number; img?: string } = {};
  try { b = await req.json(); } catch (_) { /* empty */ }

  if (b.img) {
    if (!allow(member + ":img", 150)) return json({ error: "slow_down" }, 429);
    try { return await relay(String(b.img)); } catch (e) { return json({ error: "relay_failed", message: String((e as Error).message ?? e) }, 502); }
  }

  if (!allow(member + ":q", 30)) return json({ error: "slow_down" }, 429);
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
