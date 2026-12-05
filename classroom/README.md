# Classroom (demo)
Static page, no build step. Open `classroom/index.html`.
Params: `?lesson=1..4&slide=N&view=student`.
Files: `index.html`, `classroom.css`, `classroom.js` (core, tools, annotations), `lessons.js` (activity builders and 4 demo lessons), `img/` (CC-BY / CC0 assets, see ../ASSET_CREDITS.md).
Live video and live sync between teacher and student are later steps.

## Live session (Step 2)
Teacher opens the page and taps "Go live", then sends the student link (`?room=CODE&role=student`).
Both screens stay in sync through Supabase Realtime Broadcast (no tables, nothing stored): slides, taps and drags in activities, drawing, stars, tools and the wheel.
Teacher link for reconnecting: `?room=CODE&role=teacher`.
