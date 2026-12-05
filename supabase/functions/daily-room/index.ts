// Creates a private, expiring Daily room for one classroom session and returns two meeting tokens.
// Only a signed-in admin (public.is_admin()) can call it. The Daily API key stays in the secret DAILY_API_KEY.
// Secrets: DAILY_API_KEY. Optional DAILY_ALLOW_PAID=true switches the minutes brake off (paid minutes allowed).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

// ---- free-minutes brake (plain JS, tested separately) ----
// Hard stop before Daily's free 10,000 participant-minutes/month run out. Daily has no spending cap.
const LIMIT_MINUTES = 9000;
function monthStartUnix(now) {
  const d = new Date(now);
  return Math.floor(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1) / 1000);
}
function sumMinutes(meetings, nowSec) {
  let secs = 0;
  for (const m of meetings) for (const p of (m.participants || [])) {
    let d = Number(p.duration) || 0;
    if (m.ongoing && !d && p.join_time) d = Math.max(0, nowSec - p.join_time); // still in the call
    secs += d;
  }
  return secs / 60;
}
// Returns {minutes, ok}. ok=false means usage could not be read (we then refuse, to be safe).
async function monthlyMinutes(fetchFn, headers, now) {
  const start = monthStartUnix(now), nowSec = Math.floor(now / 1000);
  let all = [], after = "";
  for (let i = 0; i < 20; i++) {
    const u = "https://api.daily.co/v1/meetings?limit=100&timeframe_start=" + start + (after ? "&starting_after=" + after : "");
    const r = await fetchFn(u, { headers });
    if (!r.ok) return { minutes: 0, ok: false };
    const j = await r.json();
    const data = j.data || [];
    all = all.concat(data);
    if (data.length < 100) return { minutes: sumMinutes(all, nowSec), ok: true };
    after = data[data.length - 1].id;
  }
  return { minutes: sumMinutes(all, nowSec), ok: false };
}
// Returns null to allow, or the response body to show when video must stop.
async function brake(fetchFn, headers, now, allowPaid) {
  if (allowPaid) return null;
  const u = await monthlyMinutes(fetchFn, headers, now);
  if (!u.ok || u.minutes >= LIMIT_MINUTES) {
    return { limit: true, message: "Free video minutes are used up for this month. The lessons still work without video." };
  }
  return null;
}
// ---- end brake ----

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);
  const auth = req.headers.get("Authorization") || "";
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: auth } },
  });
  const { data: ok, error } = await sb.rpc("is_admin");
  if (error || ok !== true) return json({ error: "Not allowed" }, 403);

  const key = Deno.env.get("DAILY_API_KEY");
  if (!key) return json({ error: "Video is not set up yet" }, 503);
  const H0 = { Authorization: "Bearer " + key };
  const stop = await brake(fetch, H0, Date.now(), Deno.env.get("DAILY_ALLOW_PAID") === "true");
  if (stop) return json(stop);
  let body: { room?: string } = {};
  try { body = await req.json(); } catch (_) { /* empty */ }
  const code = String(body.room || "").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 32);
  if (code.length < 6) return json({ error: "Bad room code" }, 400);

  const name = "class-" + code;
  const exp = Math.floor(Date.now() / 1000) + 3 * 3600; // room and tokens expire after 3 hours
  const H = { Authorization: "Bearer " + key, "Content-Type": "application/json" };
  const cfg = { max_participants: 2, enable_recording: "off", enable_chat: false, exp, eject_at_room_exp: true };
  let r = await fetch("https://api.daily.co/v1/rooms", {
    method: "POST", headers: H, body: JSON.stringify({ name, privacy: "private", properties: cfg }),
  });
  if (!r.ok && r.status !== 400) return json({ error: "Daily error " + r.status }, 502);
  // 400 usually means the room already exists (teacher reloaded): reuse it
  const room = r.ok ? await r.json() : await (await fetch("https://api.daily.co/v1/rooms/" + name, { headers: H })).json();
  if (!room || !room.url) return json({ error: "Could not create room" }, 502);

  const tok = async (isOwner: boolean, user: string) => {
    const t = await fetch("https://api.daily.co/v1/meeting-tokens", {
      method: "POST", headers: H,
      body: JSON.stringify({ properties: { room_name: name, is_owner: isOwner, user_name: user, exp, enable_recording: "off" } }),
    });
    if (!t.ok) throw new Error("token " + t.status);
    return (await t.json()).token as string;
  };
  try {
    return json({ url: room.url, teacher: await tok(true, "teacher"), student: await tok(false, "student"), exp });
  } catch (e) {
    return json({ error: String(e) }, 502);
  }
});
