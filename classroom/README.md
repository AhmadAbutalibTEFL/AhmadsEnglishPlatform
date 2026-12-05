# Classroom (demo)
Static page, no build step. Open `classroom/index.html`.
Params: `?lesson=1..4&slide=N&view=student`.
Files: `index.html`, `classroom.css`, `classroom.js` (core, tools, annotations), `lessons.js` (activity builders and 4 demo lessons), `img/` (CC-BY / CC0 assets, see ../ASSET_CREDITS.md).
Live video and live sync between teacher and student are later steps.

## Live session (Step 2)
Teacher opens the page and taps "Go live", then sends the student link (`?room=CODE&role=student`).
Both screens stay in sync through Supabase Realtime Broadcast (no tables, nothing stored): slides, taps and drags in activities, drawing, stars, tools and the wheel.
Teacher link for reconnecting: `?room=CODE&role=teacher`.

## Video (Step 3), needs setup before it works
1. Create a Daily account (daily.co). Daily's docs say a card on file is required; 10,000 free participant-minutes per month, then $0.004 per participant-minute.
2. Put the Daily API key in the Supabase secret `DAILY_API_KEY` (never in the page or the repo).
   Free-minutes brake: before making a room, the function adds up this month's participant-minutes from Daily. At 9,000 or more (or if usage can't be read) it refuses and the classroom shows "free video minutes are used up". The rest of the classroom keeps working. To allow paid minutes on purpose, set the secret `DAILY_ALLOW_PAID` to `true`.
3. Deploy `supabase/functions/daily-room` (admin only, creates a private room that expires after 3 hours, max 2 people, recording off).
4. Teacher signs in on the account page, opens the classroom, taps Go live. Both people tap "Turn on camera and mic".
Until then the camera tiles stay as placeholders and nothing else changes.
