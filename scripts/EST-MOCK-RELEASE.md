# EST timed past-paper mocks: release checklist

The website change and the database migration are one review. Merging the branch alone does **not** enable the mocks or student activity. The feature starts off. Do not apply the migration, import a paper or enable tracking on the live project without approval for that step.

## Included

- Three EST I HS Literacy mock slots, original question/choice order, and 30 minutes per module (Writing 35, Reading 25 and Mixed 25). No Math or essay.
- Server-timed modules, explicit pause/resume, a device draft and synced account answers. Reading ahead or reviewing a closed module is not part of timed mode.
- Raw section scores and lesson/practice suggestions linked to the existing EST course. The `#52` frequency tags are not used to grade an answer and this change does not update the published frequency counts.
- Individual original paper links in the gated catalog; the original key in submitted results and a separate paper self-check. The URLs are not in the public site code. A student can still forward a URL after seeing it; the existing Drive sharing on those PDFs is separate from the site's access code.
- A teacher activity view for the account explicitly selected at rollout. It only lists students whose current or historical attempt/practice event belongs to an EST access code that this teacher issued. It does not show student answers, emails or other teachers' records.

## Release order

1. Confirm permission to reproduce the full papers online for the planned audience. Verify the three source versions and official keys. Check that all six individual Drive viewer and download links still work signed out; keep the parent folders and their sharing untouched. Do not paste source or key links in public issues, branches or PRs.
2. Agree what to tell students, who owns the teacher view, how long the attempt and practice records are kept, and how a removal request will be handled. Check the intended teacher account and a real code-issuer mapping with metadata or an isolated fixture, not by browsing student results. Unknown/legacy issuers do not fall back to a global teacher view.
3. In a scratch database with fake students, apply `supabase/002_est_mocks.sql` and `supabase/003_est_mock_pilot_gate.sql` and run the role/timer tests and integrated browser pilot. Check the migration against current project structure and back it up before a separate, approved production migration. This migration adds tables and functions; it does not change existing course-access policies or import real data.
4. Stage paper data privately with `python3 scripts/prepare-est-mock-import.py /private/approved-paper-manifest.json --output /private/staged-mocks.sql`. Keep both files out of git. The script requires exactly three distinct version IDs, 85 fully linked and scored items per paper, a known lesson for each and six distinct single-file Drive links. Import only the reviewed copy; all imported versions remain unlisted. Use new version IDs for any replacements rather than rewriting a version students have started.
5. Install and verify the approved retention job as a database owner before enabling mocks. The helper `public.est_purge_expired_activity()` deletes records older than the configured number of calendar months; there is no client grant. Schedule it daily using the project’s supported job service, record the schedule and a successful run, and only then set `retention_job_ready = true`. The migration creates no scheduled job and rejects `enabled = true` while that guard is false.
6. After Ahmed merges the one PR, verify the published site still works with both launch flags off. Once approved to publish, check the registered rights/links, mark the reviewed private versions ready and enable mocks with the pilot limited to an identified test-code account and a short expiration. Verify the test on mobile-width and desktop, and verify access is denied to another user before removing the pilot restriction. If the pilot expires, access stays blocked until an operator explicitly ends it. Enable and test the teacher activity switch separately only after approval for real activity collection and the named teacher confirmed. Disabling either switch blocks the affected APIs; it does not erase records on its own. Turn off the affected switch for rollback; preserve data pending the agreed handling plan.

## Data handling

Server attempt records contain the account ID, linked issuer when known, version, start/end and module-clock state, selected answers needed for resume/scoring, and an update counter. Scores are computed from the released version and its answer key, not a client-supplied score. A device keeps unsynced answers plus question flags and position; the browser is not a source of verified deadlines. Only answers received by the server within the current module's time are graded. Students should reconnect before the clock reaches zero; the UI distinguishes local drafts from account saves. Other devices can recover only synced choices.

The activity view receives the displayed student name from the existing profile, task, status and duration for that issuer. Completed EST practice estimates time in the active tab with a recent interaction, without sending those input events, screen data or a practice answer log. A short duration is not proof of cheating. No National IDs, contact data, keystroke logs, or retroactive tracking are added. Attempts started before teacher activity is enabled remain unattributed to the teacher. The account owner can delete their own EST mock attempts and completed-practice records in My access, including after their code expires. This does not affect other students, course access, regular lesson progress or unrelated account data. The six-month value in the migration is a proposed setting until the owner confirms the rollout. Verify the project’s backup retention separately; deletion from the working database does not necessarily erase retained backups immediately.

## Local checks

Install `@electric-sql/pglite` and `puppeteer-core` for the test directory. Use a locally available Chrome or set `CHROME_BIN`.

```sh
node tests/est-mock-db.mjs
node tests/est-mock-browser.mjs
node tests/est-mock-pilot.mjs
```

The SQL test uses real PostgreSQL semantics in a local fixture. The browser test uses the actual site and a synthetic access service, not production accounts. Before release, use a non-student test code account to verify the published site's approved flags, links, sync and role scope. No production test is implied by the local scripts.

The integrated pilot uses the real site code and real local database functions in one run with two synthetic code-holder identities. It tests from flags off, temporarily turns them on in the disposable database, and leaves the fixture off again. Set `EST_PRIVATE_IMPORT` to a locally staged reviewed import for a paper-content rehearsal; do not share the resulting logs or paper screenshots publicly.
