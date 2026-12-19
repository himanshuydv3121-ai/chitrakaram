// Admin-only user management. The service-role key is read from the server environment here and is never sent to the browser.
// Every call first checks that the caller is signed in AND is an admin in public.profiles.
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const url = Deno.env.get("SUPABASE_URL")!;
  const asUser = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  });
  const { data: u, error: ue } = await asUser.auth.getUser();
  if (ue || !u?.user) return json({ error: "Please log in again." }, 401);
  const me = u.user.id;

  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: mp } = await admin.from("profiles").select("is_admin,email").eq("id", me).maybeSingle();
  if (!mp?.is_admin) return json({ error: "Administrators only." }, 403);

  // body
  let b: { action?: string; id?: string; value?: boolean } = {};
  try { b = await req.json(); } catch (_) { /* empty */ }
  const id = String(b.id ?? "");
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const log = (action: string, target: string, detail = "") =>
    admin.from("admin_audit").insert({ admin_id: me, admin_email: mp.email, action, target, detail });

  if (b.action === "list") {
    const out: any[] = [];
    for (let page = 1; page <= 20; page++) {
      const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
      if (error) return json({ error: error.message }, 500);
      for (const x of data.users) {
        out.push({
          id: x.id, email: x.email, created_at: x.created_at, last_sign_in_at: x.last_sign_in_at ?? null,
          confirmed: !!x.email_confirmed_at, banned_until: (x as any).banned_until ?? null,
          provider: x.app_metadata?.provider ?? "email",
        });
      }
      if (data.users.length < 200) break;
    }
    return json({ users: out });
  }

  if (!uuid.test(id)) return json({ error: "Bad user id." }, 400);
  if (id === me && b.action !== "setAdmin") return json({ error: "You cannot do that to your own account here." }, 400);

  if (b.action === "setAdmin") {
    const on = b.value === true;
    if (!on) {
      const { count } = await admin.from("profiles").select("id", { count: "exact", head: true }).eq("is_admin", true);
      if ((count ?? 0) <= 1) return json({ error: "There must always be at least one admin." }, 400);
    }
    const { error } = await admin.from("profiles").update({ is_admin: on }).eq("id", id);
    if (error) return json({ error: error.message }, 500);
    await log(on ? "make_admin" : "remove_admin", id);
    return json({ ok: true });
  }

  if (b.action === "suspend") {
    const on = b.value === true;
    const { error } = await admin.auth.admin.updateUserById(id, { ban_duration: on ? "876000h" : "none" });
    if (error) return json({ error: error.message }, 500);
    await log(on ? "suspend_user" : "activate_user", id);
    return json({ ok: true });
  }

  if (b.action === "delete") {
    const { data: p } = await admin.from("profiles").select("is_admin,email").eq("id", id).maybeSingle();
    if (p?.is_admin) return json({ error: "Remove admin rights first, then delete." }, 400);
    const { data: tpls } = await admin.from("templates").select("id").eq("created_by", id);
    const tids = (tpls ?? []).map((t) => "c:" + t.id);
    if (tids.length) await admin.from("template_likes").delete().in("template_id", tids);
    await admin.from("template_likes").delete().eq("user_id", id);
    await admin.from("templates").delete().eq("created_by", id);
    await admin.from("designs").delete().eq("owner", id);
    await admin.from("messages").delete().eq("user_id", id);
    await admin.from("profiles").delete().eq("id", id);
    const { error } = await admin.auth.admin.deleteUser(id);
    if (error) return json({ error: "Could not delete the login: " + error.message }, 500);
    await log("delete_user", id, p?.email ?? "");
    return json({ ok: true });
  }

  return json({ error: "Unknown action." }, 400);
});
