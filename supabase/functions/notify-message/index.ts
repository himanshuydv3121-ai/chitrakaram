// Optional: emails you whenever someone submits the contact form.
// Uses Resend (resend.com, free tier). Setup steps are in SETUP.md, section 6.
// Triggered by a Supabase Database Webhook on INSERT into public.messages.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

Deno.serve(async (req) => {
  // Only accept calls that carry our shared secret (set in the webhook's HTTP headers).
  if (req.headers.get("x-webhook-secret") !== Deno.env.get("WEBHOOK_SECRET")) {
    return new Response("Unauthorized", { status: 401 });
  }
  const payload = await req.json();
  const m = payload.record;
  if (!m) return new Response("No record", { status: 400 });

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${Deno.env.get("RESEND_API_KEY")}` },
    body: JSON.stringify({
      from: Deno.env.get("MAIL_FROM") ?? "Chitrakaram <onboarding@resend.dev>",
      to: [Deno.env.get("ADMIN_EMAIL")],
      reply_to: m.email,
      subject: `Chitrakaram ${m.topic}${m.rating ? ` · ${m.rating}★` : ""} from ${String(m.name).slice(0, 60)}`,
      html: `<p><b>${esc(m.name)}</b> (${esc(m.email)})<br>Topic: ${esc(m.topic)} · Rating: ${m.rating ? esc(m.rating) + "/5" : "none"}</p><p style="white-space:pre-wrap">${esc(m.message)}</p>`,
    }),
  });
  return new Response(res.ok ? "sent" : await res.text(), { status: res.ok ? 200 : 502 });
});
