// Permanently deletes the signed-in member: their designs, templates, likes, profile and login.
// The service-role key is read from the server environment here. It is never sent to the browser.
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

  const auth = req.headers.get("Authorization") ?? "";
  const url = Deno.env.get("SUPABASE_URL")!;
  const asUser = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
  const { data: u, error: ue } = await asUser.auth.getUser();
  if (ue || !u?.user) return json({ error: "Please log in again and retry." }, 401);
  const uid = u.user.id;

  let body: { confirm?: string } = {};
  try { body = await req.json(); } catch (_) { /* empty */ }
  if (body.confirm !== "DELETE") return json({ error: "Type DELETE to confirm." }, 400);

  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: p } = await admin.from("profiles").select("is_admin").eq("id", uid).maybeSingle();
  if (p?.is_admin) return json({ error: "The owner account cannot be deleted from here." }, 403);

  // delete everything the member owns, then the login itself
  const { data: tpls } = await admin.from("templates").select("id").eq("created_by", uid);
  const tids = (tpls ?? []).map((t) => "c:" + t.id);
  if (tids.length) await admin.from("template_likes").delete().in("template_id", tids);
  await admin.from("template_likes").delete().eq("user_id", uid);
  await admin.from("templates").delete().eq("created_by", uid);
  await admin.from("designs").delete().eq("owner", uid);
  await admin.from("messages").delete().eq("user_id", uid);
  await admin.from("profiles").delete().eq("id", uid);
  const { error } = await admin.auth.admin.deleteUser(uid);
  if (error) return json({ error: "Could not delete the login: " + error.message }, 500);
  return json({ ok: true });
});
