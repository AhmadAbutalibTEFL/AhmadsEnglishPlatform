// Creates a private, expiring Daily room for one classroom session and returns two meeting tokens.
// Allowed: a signed-in admin, or a teacher the admin switched on (teacher_classroom.enabled) who has minutes left.
// Gate order: teacher switched on -> personal minutes reserved (trial/monthly) -> global 9,000 brake. The Daily API key stays in the secret DAILY_API_KEY.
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
type MeterSession = { ongoing?: boolean; participants?: { duration?: number; join_time?: number }[]; id?: string };
function monthStartUnix(now: number) {
  const d = new Date(now);
  return Math.floor(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1) / 1000);
}
function sumMinutes(meetings: MeterSession[], nowSec: number) {
  let secs = 0;
  for (const m of meetings) for (const p of (m.participants || [])) {
    let d = Number(p.duration) || 0;
    if (m.ongoing && !d && p.join_time) d = Math.max(0, nowSec - p.join_time); // still in the call
    secs += d;
  }
  return secs / 60;
}
// Returns {minutes, ok}. ok=false means usage could not be read (we then refuse, to be safe).
async function monthlyMinutes(fetchFn: typeof fetch, headers: HeadersInit, now: number) {
  const start = monthStartUnix(now), nowSec = Math.floor(now / 1000);
  let all: MeterSession[] = [], after = "";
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
async function brake(fetchFn: typeof fetch, headers: HeadersInit, now: number, allowPaid: boolean) {
  if (allowPaid) return null;
  const u = await monthlyMinutes(fetchFn, headers, now);
  if (!u.ok || u.minutes >= LIMIT_MINUTES) {
    return { limit: true, message: "Free video minutes are used up for this month. The lessons still work without video." };
  }
  return null;
}
// ---- end brake ----

function serviceKey() {
  const one = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (one) return one;
  try { const k = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}"); return String(k.default || Object.values(k)[0] || ""); } catch (_) { return ""; }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);
  let body: { room?: string; minutes?: number; usage?: boolean; end?: boolean; lookup?: boolean; booking_id?: string; info?: string } = {};
  try { body = await req.json(); } catch (_) { /* empty */ }
  // Public, read-only: the booked time of one lesson, found by its room code (a booking id without dashes).
  // Returns times only, no names or contact details. Also returns the server clock so both screens agree.
  if (typeof body.info === "string") {
    const hex = body.info.toLowerCase();
    const out: { now: number; found: boolean; start?: string; end?: string; minutes?: number; status?: string } = { now: Date.now(), found: false };
    if (/^[0-9a-f]{32}$/.test(hex)) {
      const id = hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
      const svc = createClient(Deno.env.get("SUPABASE_URL")!, serviceKey());
      const { data } = await svc.from("bookings").select("starts_at,ends_at,status").eq("id", id).maybeSingle();
      if (data) {
        out.found = true; out.start = data.starts_at; out.end = data.ends_at; out.status = data.status;
        out.minutes = Math.round((Date.parse(data.ends_at) - Date.parse(data.starts_at)) / 60e3);
      }
    }
    return json(out);
  }
  const auth = req.headers.get("Authorization") || "";
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: auth } },
  });
  const { data: ok, error } = await sb.rpc("is_admin");
  if (error) return json({ error: "Not allowed" }, 403);
  const isAdmin = ok === true;
  if (!isAdmin) { // a teacher may only use the classroom if the admin switched it on for them
    const { data: me, error: e2 } = await sb.rpc("my_classroom");
    if (e2 || !me || me.enabled !== true) return json({ error: "Not allowed", reason: "not_enabled", message: "Classroom video is not switched on for your account yet." }, 403);
  }

  // Lessons around now from the BookMyClass schedule (same Supabase project). Uses the caller's own login,
  // so row-level security applies: the teacher only sees their own confirmed bookings.
  const { data: u } = await sb.auth.getUser();
  const uid = u && u.user ? u.user.id : "";
  const around = async (id?: string) => {
    const now = Date.now();
    let q = sb.from("bookings").select("id,student_name,starts_at,ends_at,status")
      .eq("teacher_id", uid).eq("status", "confirmed")
      .gte("starts_at", new Date(now - 15 * 60e3).toISOString()).lte("starts_at", new Date(now + 60 * 60e3).toISOString())
      .order("starts_at");
    if (id) q = q.eq("id", id);
    const { data } = await q;
    return (data || []).map((b: { id: string; student_name: string; starts_at: string; ends_at: string }) => ({
      id: b.id, student: b.student_name, startsAt: b.starts_at,
      minutes: Math.max(5, Math.min(120, Math.round((Date.parse(b.ends_at) - Date.parse(b.starts_at)) / 60e3))),
    }));
  };
  if (body.lookup === true) return json({ now: Date.now(), lessons: uid ? await around() : [] });

  const key = Deno.env.get("DAILY_API_KEY");
  if (!key) return json({ error: "Video is not set up yet" }, 503);
  const svc = createClient(Deno.env.get("SUPABASE_URL")!, serviceKey());
  const DH = { Authorization: "Bearer " + key };
  // Settle finished sessions: replace the reservation with the real participant-minutes Daily counted.
  const settleOne = async (room: string) => {
    const r = await fetch("https://api.daily.co/v1/meetings?room=" + encodeURIComponent(room) + "&limit=100", { headers: DH });
    if (!r.ok) return;
    const j = await r.json();
    // Daily keeps listing a room as ongoing for ~30s after it closes: settle only once every meeting is over.
    if ((j.data || []).some((m: { ongoing?: boolean }) => m.ongoing)) return;
    await svc.rpc("classroom_settle", { p_room: room, p_actual_pm: Math.ceil(sumMinutes(j.data || [], Math.floor(Date.now() / 1000))) });
  };
  const settleOld = async () => {
    try { const { data } = await svc.rpc("classroom_to_settle"); for (const x of (data || [])) await settleOne(x.room); } catch (_) { /* next call retries */ }
  };
  // Admin-only: this month's total against the free pool, for the dashboard meter.
  if (body.usage === true) {
    if (!isAdmin) return json({ error: "Not allowed" }, 403);
    await settleOld();
    const u = await monthlyMinutes(fetch, DH, Date.now());
    return json({ minutes: Math.round(u.minutes), ok: u.ok, pool: 10000, brake: LIMIT_MINUTES, paid_allowed: Deno.env.get("DAILY_ALLOW_PAID") === "true" });
  }
  const bid = body.booking_id ? String(body.booking_id).toLowerCase() : "";
  if (!isAdmin && !/^[0-9a-f-]{36}$/.test(bid)) return json({ error: "Pick a booked lesson to start video" }, 400);
  // the room code IS the booking id (no dashes) whenever a lesson is given, so one booking = one room
  const code = String(bid ? bid.replace(/-/g, "") : body.room || "").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 32);
  if (code.length < 6) return json({ error: "Bad room code" }, 400);
  const name = "class-" + code;
  // When the named teacher is cut over, legacy clients must not get a parallel pair of
  // Daily tokens through this endpoint. Other teachers and read-only dashboard paths stay as-is.
  if (body.end !== true && Deno.env.get("CLASSROOM_MEET_V2") === "true" && Deno.env.get("CLASSROOM_MEET_BOOKINGS") === "true" && uid && uid === Deno.env.get("GROUP_PILOT_TEACHER_ID")) {
    return json({ error: "Open your current BookMyClass meeting link in a refreshed classroom tab." }, 409);
  }
  const H = { Authorization: "Bearer " + key, "Content-Type": "application/json" };
  // Teacher ends the video for everyone: deleting the room ejects both people at once.
  if (body.end === true) {
    await fetch("https://api.daily.co/v1/rooms/" + name, { method: "DELETE", headers: H });
    // free the rest of the reservation: mark the session as over so the next sweep settles it with Daily's real minutes
    await svc.from("classroom_sessions").update({ expires_at: new Date().toISOString() }).eq("room", name).eq("status", "open");
    await settleOne(name);
    return json({ ended: true });
  }
  await settleOld();
  // Lesson length in minutes (from the schedule, or picked 30/45/60 if no lesson matches). The room closes 5 minutes later: a short goodbye grace.
  let minutes = Math.min(90, Math.max(15, Math.round(Number(body.minutes)) || 60));
  if (body.booking_id) { // length comes from the schedule, checked here, never trusted from the browser
    const [l] = await around(String(body.booking_id));
    if (!l) return json({ error: "That lesson is not in the schedule window" }, 400);
    minutes = l.minutes;
  }
  const GRACE = 5;
  // 2) personal minutes: reserve both people for the lesson plus grace. Refuse with what is left.
  const need = (minutes + GRACE) * 2;
  // Global pool, checked inside the same atomic reservation: our own ledger (open rooms count at their reservation)
  // against Daily's reported number, whichever is higher. No cap only when paid minutes are explicitly allowed.
  const allowPaid = Deno.env.get("DAILY_ALLOW_PAID") === "true";
  let dailyPm = 0;
  if (!allowPaid) {
    const um = await monthlyMinutes(fetch, DH, Date.now());
    if (!um.ok) return json({ limit: true, message: "Free video minutes could not be checked right now. The lessons still work without video." });
    dailyPm = um.minutes;
  }
  const { data: rv, error: rvErr } = await svc.rpc("classroom_reserve", {
    p_global_cap: allowPaid ? null : LIMIT_MINUTES, p_daily_pm: dailyPm,
    p_teacher: uid, p_booking: bid || null, p_room: name, p_planned_min: minutes,
    p_expires: new Date(Date.now() + (minutes + GRACE) * 60e3).toISOString(), p_need_pm: need,
  });
  if (rvErr || !rv) return json({ error: "Could not check your minutes" }, 502);
  if (rv.ok !== true) {
    if (rv.reason === "insufficient") {
      const left = Math.max(0, Math.floor(Number(rv.left) || 0)), lessons = Math.floor(left / need);
      return json({ limit: true, quota: true, left, need, message: "Your classroom video minutes are used up for now (about " + lessons + " more lesson" + (lessons === 1 ? "" : "s") + " left). Ask Ahmed for more from your dashboard. Lessons still work without video." });
    }
    if (rv.reason === "global_limit") return json({ limit: true, message: "Free video minutes are used up for this month. The lessons still work without video." });
    return json({ error: "Not allowed", reason: rv.reason, message: "Classroom video is not switched on for your account yet." }, 403);
  }
  const exp = Math.floor(Date.now() / 1000) + (minutes + GRACE) * 60; // room and tokens expire here
  const cfg = { max_participants: 2, enable_chat: false, exp, eject_at_room_exp: true };
  let r = await fetch("https://api.daily.co/v1/rooms", {
    method: "POST", headers: H, body: JSON.stringify({ name, privacy: "private", properties: cfg }),
  });
  if (!r.ok && r.status !== 400) return json({ error: "Daily error " + r.status }, 502);
  // 400 usually means the room already exists (teacher reloaded): reuse it
  let room = r.ok ? await r.json() : await (await fetch("https://api.daily.co/v1/rooms/" + name, { headers: H })).json();
  if (!room || !room.url) return json({ error: "Could not create room" }, 502);
  let roomExp = exp;
  if (!r.ok) {
    const old = room.config && room.config.exp;
    if (old && old > Date.now() / 1000) roomExp = old; // reload during a lesson: keep the original end time
    else { // an older, expired room with the same code: replace it
      await fetch("https://api.daily.co/v1/rooms/" + name, { method: "DELETE", headers: H });
      const r2 = await fetch("https://api.daily.co/v1/rooms", { method: "POST", headers: H, body: JSON.stringify({ name, privacy: "private", properties: cfg }) });
      if (!r2.ok) return json({ error: "Daily error " + r2.status }, 502);
      room = await r2.json();
    }
  }

  const tok = async (isOwner: boolean, user: string) => {
    const t = await fetch("https://api.daily.co/v1/meeting-tokens", {
      method: "POST", headers: H,
      body: JSON.stringify({ properties: { room_name: name, is_owner: isOwner, user_name: user, exp: roomExp } }),
    });
    if (!t.ok) throw new Error("token " + t.status);
    return (await t.json()).token as string;
  };
  try {
    return json({ url: room.url, teacher: await tok(true, "teacher"), student: await tok(false, "student"), exp: roomExp, endsAt: roomExp - GRACE * 60 });
  } catch (e) {
    return json({ error: String(e) }, 502);
  }
});
