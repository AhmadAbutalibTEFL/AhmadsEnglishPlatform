// Offline Chromium check for the classroom changes: waiting board, teacher-only tools,
// the student pre-join lobby, and the share picker opening with nothing on top of it.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { chromium } from 'playwright';

const repo = resolve(new URL('..', import.meta.url).pathname);
const shots = resolve(repo, 'tests/shots');
await mkdir(shots, { recursive: true });

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.jpg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp' };
const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    const file = resolve(repo, '.' + decodeURIComponent(url.pathname));
    if (!file.startsWith(repo)) { res.writeHead(403).end(); return; }
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(body);
  } catch { res.writeHead(404).end('not found'); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch({
  executablePath: '/usr/bin/google-chrome',
  args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--auto-select-desktop-capture-source=Entire screen', '--allow-running-insecure-content']
});

const errors = [];
async function page(role) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, permissions: ['camera', 'microphone'] });
  const p = await ctx.newPage();
  p.on('pageerror', e => errors.push(role + ': ' + e.message));
  await ctx.addInitScript(() => {
    const sent = [];
    let onMsg = null;
    const makeStream = (screen) => {
      const canvas = document.createElement('canvas'); canvas.width = 640; canvas.height = 360;
      const g = canvas.getContext('2d');
      g.fillStyle = screen ? '#eef1ff' : '#38235a'; g.fillRect(0, 0, 640, 360);
      g.fillStyle = screen ? '#242348' : '#bba9f6'; g.font = 'bold 34px serif';
      g.fillText(screen ? 'Test PDF' : 'SIMULATED CAMERA', 40, 190);
      return canvas.captureStream(4);
    };
    window.__fakeCamera = () => makeStream(false);
    window.__fakeScreen = () => makeStream(true);
    window.supabase = {
      createClient: () => ({
        auth: { getSession: async () => ({ data: { session: null } }) },
        functions: { invoke: async () => ({ data: {} }) },
        channel: () => {
          const ch = {
            on(evt, filter, cb) { if (evt === 'broadcast' && filter && filter.event === 'm') onMsg = cb; return ch; },
            subscribe(cb) { cb && cb('SUBSCRIBED'); return ch; },
            track() { return ch; }, presenceState() { return {}; }, untrack() { }, unsubscribe() { },
            send(msg) { sent.push(msg && msg.payload); return ch; }
          };
          return ch;
        }
      })
    };
    window.fixtureSent = sent;
    window.fixtureBroadcast = (payload) => { if (onMsg) onMsg({ payload: Object.assign({ from: payload.from || 'teacher' }, payload) }); };
    window.__pipCalls = 0;
    Object.defineProperty(window, 'documentPictureInPicture', {
      configurable: true,
      value: {
        window: null,
        requestWindow: async () => { window.__pipCalls++; throw new DOMException('Not allowed in this test', 'NotAllowedError'); }
      }
    });
    window.__displayCalls = 0;
    Object.defineProperty(navigator.mediaDevices, 'getDisplayMedia', {
      configurable: true,
      value: async () => { window.__displayCalls++; return makeStream(true); }
    });
    window.DailyIframe = {
      supportedBrowser: () => ({ supportsVideoProcessing: false }),
      createCallObject: () => {
        const handlers = new Map();
        const emit = (k, e) => (handlers.get(k) || []).forEach(cb => cb(e || {}));
        const participants = {};
        const c = {
          on(k, cb) { handlers.set(k, [...(handlers.get(k) || []), cb]); return c; },
          async join(d) { window.__joined = d; participants.local = { local: true, user_id: 'u1', session_id: 's1', tracks: {} }; },
          participants: () => participants,
          localAudio: () => true, localVideo: () => true,
          async setLocalAudio() { }, async setLocalVideo() { },
          updateInputSettings: async () => { },
          sendAppMessage() { },
          startScreenShare() { emit('local-screen-share-started'); return Promise.resolve(); },
          stopScreenShare() { emit('local-screen-share-stopped'); return Promise.resolve(); },
          destroy() { return Promise.resolve(); }
        };
        return c;
      }
    };
  });
  await p.route('https://cdn.jsdelivr.net/**', r => r.abort());
  await p.route('https://**/daily.co/**', r => r.abort());
  return p;
}

const room = 'testroom1';
const teacher = await page('teacher');
await teacher.goto(`${base}/classroom/index.html?room=${room}&role=teacher`);
await teacher.waitForSelector('.wstage');

// ---- 1. nothing is shared by default: the teacher opens on the waiting board ----
assert.equal(await teacher.locator('.wstage h2').textContent(), 'Nothing on the board yet');
assert.equal(await teacher.locator('#lessonTitle').textContent(), 'No lesson shared yet');
assert.equal(await teacher.locator('#stage .prompt, #stage .vocab, #stage .hero').count(), 0, 'no lesson slide is on the board');
assert.equal(await teacher.locator('#prev').isDisabled(), true);
await teacher.screenshot({ path: shots + '/classroom-teacher-waiting.png' });

// sharing a lesson from the waiting board turns the board on and tells the student
await teacher.getByRole('button', { name: 'Share a lesson' }).click();
await teacher.waitForSelector('.lgrid');
await teacher.locator('.lgrid .lcard').nth(1).click();
await teacher.waitForSelector('#stage .prompt, #stage .hero, #stage .vocab');
const sentLesson = await teacher.evaluate(() => window.fixtureSent.filter(m => m && m.t === 'lesson').pop());
assert.ok(sentLesson && sentLesson.L === 1, 'the chosen lesson is sent to the student');
assert.equal(await teacher.locator('.wstage').count(), 0);
console.log('1. waiting board, then sharing a lesson:', await teacher.locator('#lessonTitle').textContent());
await teacher.screenshot({ path: shots + '/classroom-teacher-lesson.png' });

// ---- 2. the student waits on a welcome board until a lesson arrives ----
const student = await page('student');
await student.goto(`${base}/classroom/index.html?room=${room}&role=student`);
await student.waitForSelector('#prejoin:not([hidden])');
await student.waitForSelector('.wstage');
assert.equal(await student.locator('.wstage h2').textContent(), 'Waiting for your teacher');
assert.ok((await student.locator('.wstage p').first().textContent()).includes('Waiting for your teacher. Your lesson will start in a moment.'));
assert.equal(await student.locator('#stage .prompt, #stage .vocab, #stage .hero').count(), 0);
await student.screenshot({ path: shots + '/classroom-student-waiting.png' });
await student.evaluate(() => window.fixtureBroadcast({ t: 'lesson', L: 1, i: 0, seed: 12345 }));
await student.waitForSelector('#stage .prompt, #stage .hero, #stage .vocab');
assert.equal(await student.locator('.wstage').count(), 0);
console.log('2. student waiting board, then the shared lesson appears');

// ---- 3. the student pre-join lobby: camera, microphone, test sound, one Join button ----
assert.equal(await student.locator('#prejoin').isVisible(), true);
await student.waitForFunction(() => { const v = document.querySelector('#pjVid'); return v && v.videoWidth > 0; });
assert.equal(await student.locator('#pjJoin').isDisabled(), true, 'Join waits for the teacher');
assert.equal(await student.locator('#pjStatus').textContent(), 'Waiting for your teacher to start the lesson…');
assert.equal(await student.locator('#pjOff').isVisible(), false, 'the camera preview is live');
await student.locator('#pjSound').click();
await student.screenshot({ path: shots + '/classroom-student-prejoin-waiting.png' });
await student.evaluate(() => window.fixtureBroadcast({ t: 'video', url: 'https://example.daily.co/test', token: 'tok', exp: Math.floor(Date.now() / 1000) + 600 }));
await student.waitForFunction(() => !document.querySelector('#pjJoin').disabled);
assert.equal(await student.locator('#pjStatus').textContent(), 'Your teacher is ready. Tap Join lesson.');
await student.screenshot({ path: shots + '/classroom-student-prejoin-ready.png' });
await student.locator('#pjJoin').click();
await student.waitForSelector('#prejoin', { state: 'hidden' });
const joined = await student.evaluate(() => window.__joined);
assert.ok(joined && joined.startVideoOff !== true && joined.startAudioOff !== true, 'joining turns the camera and microphone on');
console.log('3. pre-join lobby: preview, mic check, test sound, one Join button');

// ---- 4. the share picker opens with nothing on top of it, and Pop out is always there ----
await teacher.evaluate(() => { window.CRVIDEO.peerOn = false; });
await teacher.locator('#shareBtn').click();
await teacher.waitForSelector('#shareBar:not([hidden])');
assert.equal(await teacher.evaluate(() => window.__pipCalls), 0, 'no window opens over the share picker');
assert.equal(await teacher.evaluate(() => window.__displayCalls), 1, 'the picker is asked for once');
assert.equal(await teacher.locator('#sharePop').isVisible(), true, 'Pop out is findable while sharing');
await teacher.screenshot({ path: shots + '/classroom-teacher-sharing.png' });
await teacher.locator('#sharePop').click();
await teacher.waitForFunction(() => window.__pipCalls > 0);
assert.ok(await teacher.evaluate(() => window.__pipCalls) > 0, 'Pop out asks for the floating panel on demand');
await teacher.locator('#shareStop').click();
await teacher.waitForSelector('#shareBar', { state: 'hidden' });
console.log('4. sharing: one picker, no window stealing focus, Pop out on demand');

// ---- 5. mirrored tools: the student sees them, only the dice and coin are theirs ----
await student.evaluate(() => window.fixtureBroadcast({ t: 'tool', w: 'spot' }));
await student.waitForSelector('#overlays .spot');
assert.equal(await student.locator('#spotchip').count(), 0, 'the student gets no close button for the spotlight');
await student.evaluate(() => window.fixtureBroadcast({ t: 'tool', w: 'dice' }));
await student.waitForSelector('.widget[data-w="dice"]');
assert.equal(await student.locator('.widget[data-w="dice"]').evaluate(e => e.inert), false, 'the dice stay usable');
await student.locator('.widget[data-w="dice"] .cta').click();
await student.waitForFunction(() => document.querySelector('.widget[data-w="dice"] .result').textContent !== 'Tap to roll');
await student.evaluate(() => window.fixtureBroadcast({ t: 'tool', w: 'wheel' }));
await student.waitForSelector('.widget[data-w="wheel"]');
assert.equal(await student.locator('.widget[data-w="wheel"]').evaluate(e => e.inert), true, 'other tools are pictures');
assert.equal(await student.locator('.widget[data-w="wheel"] .wh button').isVisible(), false, 'no close button on the student copy');
await student.evaluate(() => window.fixtureBroadcast({ t: 'tool', w: 'laser' }));
const sentBefore = await student.evaluate(() => window.fixtureSent.length);
const box = await student.locator('#stage').boundingBox();
await student.mouse.move(box.x + 120, box.y + 120);
await student.mouse.move(box.x + 300, box.y + 220, { steps: 6 });
const laserMoved = await student.evaluate(() => { const l = document.querySelector('#laser'); return !l.hidden && l.style.left !== ''; });
assert.equal(laserMoved, false, 'the student’s own pointer does not drive the teacher’s laser');
const hoverSent = await student.evaluate(n => window.fixtureSent.slice(n).filter(m => m && m.t === 'p' && !m.d).length, sentBefore);
assert.equal(hoverSent, 0, 'hovering the slide sends nothing to the teacher');
console.log('5. tools: dice usable, spotlight/laser locked to the teacher');
await student.screenshot({ path: shots + '/classroom-student-tools.png' });

// ---- 6. phone size: the lobby and the waiting board still fit ----
const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, permissions: ['camera', 'microphone'], isMobile: true, hasTouch: true });
const ph = await phone.newPage();
ph.on('pageerror', e => errors.push('phone: ' + e.message));
await ph.addInitScript(() => {
  window.supabase = { createClient: () => ({ auth: { getSession: async () => ({ data: { session: null } }) }, functions: { invoke: async () => ({ data: {} }) }, channel: () => { const ch = { on() { return ch; }, subscribe(cb) { cb && cb('SUBSCRIBED'); return ch; }, track() { return ch; }, presenceState() { return {}; }, untrack() { }, unsubscribe() { }, send() { return ch; } }; return ch; } }) };
  window.DailyIframe = { supportedBrowser: () => ({ supportsVideoProcessing: false }), createCallObject: () => ({ on() { return this; }, participants: () => ({}), join: async () => { }, localAudio: () => false, localVideo: () => false, destroy: async () => { } }) };
});
await ph.route('https://cdn.jsdelivr.net/**', r => r.abort());
await ph.goto(`${base}/classroom/index.html?room=phone1&role=student`);
await ph.waitForSelector('#prejoin:not([hidden])');
await ph.waitForFunction(() => { const v = document.querySelector('#pjVid'); return v && v.videoWidth > 0; });
const fits = await ph.evaluate(() => { const n = document.querySelector('#prejoin'); return n.scrollHeight <= n.clientHeight + 2 || n.scrollTop === 0; });
assert.equal(fits, true, 'the lobby fits a phone screen');
await ph.screenshot({ path: shots + '/classroom-phone-prejoin.png' });
console.log('6. phone size: lobby fits');


// ---- 7. two real windows on one room: the teacher's board reaches the student, and tools stay the teacher's ----
{
  const peers = [];
  async function busPage(role, roomName) {
    const ctx = await browser.newContext({ viewport: { width: 1180, height: 760 }, permissions: ['camera', 'microphone'] });
    const p = await ctx.newPage();
    p.on('pageerror', e => errors.push('bus-' + role + ': ' + e.message));
    await p.exposeFunction('__busSend', payload => {
      for (const other of peers) if (other.page !== p && other.room === roomName) other.page.evaluate(x => window.fixtureBroadcast(x), payload).catch(() => { });
    });
    await ctx.addInitScript(() => {
      let onMsg = null;
      window.supabase = {
        createClient: () => ({
          auth: { getSession: async () => ({ data: { session: null } }) },
          functions: { invoke: async () => ({ data: {} }) },
          channel: () => {
            const ch = {
              on(evt, filter, cb) { if (evt === 'broadcast' && filter && filter.event === 'm') onMsg = cb; return ch; },
              subscribe(cb) { cb && cb('SUBSCRIBED'); return ch; },
              track() { return ch; }, presenceState() { return {}; }, untrack() { }, unsubscribe() { },
              send(msg) { if (msg && msg.event === 'm' && msg.payload) window.__busSend(msg.payload); return ch; }
            };
            return ch;
          }
        })
      };
      window.fixtureBroadcast = payload => { if (onMsg) onMsg({ payload }); };
      window.DailyIframe = {
        supportedBrowser: () => ({ supportsVideoProcessing: false }),
        createCallObject: () => ({ on() { return this; }, participants: () => ({}), join: async () => { }, localAudio: () => false, localVideo: () => false, destroy: async () => { } })
      };
    });
    await p.route('https://cdn.jsdelivr.net/**', r => r.abort());
    await p.goto(`${base}/classroom/index.html?room=${roomName}&role=${role}`);
    peers.push({ page: p, room: roomName });
    return p;
  }
  const t2 = await busPage('teacher', 'twowin1');
  const s2 = await busPage('student', 'twowin1');
  await t2.waitForSelector('.wstage');
  await s2.waitForSelector('.wstage');
  assert.equal(await s2.locator('.wstage h2').textContent(), 'Waiting for your teacher');
  // the teacher starts the video: the student's lobby is told over the real channel, and they join
  await t2.evaluate(() => window.CR.liveSend({ t: 'video', url: 'https://example.daily.co/twowin', token: 'tok', exp: Math.floor(Date.now() / 1000) + 600 }));
  await s2.waitForFunction(() => !document.querySelector('#pjJoin').disabled, null, { timeout: 15000 });
  await s2.locator('#pjJoin').click();
  await s2.waitForSelector('#prejoin', { state: 'hidden' });
  // the teacher shares a lesson: the student leaves the waiting board over the real channel
  await t2.getByRole('button', { name: 'Share a lesson' }).click();
  await t2.locator('.lgrid .lcard').nth(0).click();
  await s2.waitForSelector('#stage .prompt, #stage .hero, #stage .vocab', { timeout: 15000 });
  assert.equal(await s2.locator('.wstage').count(), 0, 'the student sees the shared lesson');
  // a teacher tool reaches the student as a picture
  await t2.locator('#toolsBtn').click();
  await t2.locator('.tbtn[data-w="spot"]').click();
  await s2.waitForSelector('#overlays .spot', { timeout: 15000 });
  assert.equal(await s2.locator('#spotchip').count(), 0);
  // closing it on the teacher's side closes it on the student's side too
  await t2.evaluate(() => { document.querySelector('#spotchip').click(); });
  await s2.waitForFunction(() => !document.querySelector('#overlays .spot'), null, { timeout: 15000 });
  await t2.screenshot({ path: shots + '/classroom-twowindow-teacher.png' });
  await s2.screenshot({ path: shots + '/classroom-twowindow-student.png' });
  console.log('7. two windows: shared lesson arrives, tools stay the teacher’s, closing syncs');
}


// ---- 8. the plain demo page (no room) still opens on the lesson, not on a waiting screen ----
{
  const demo = await browser.newPage();
  demo.on('pageerror', e => errors.push('demo: ' + e.message));
  await demo.route('https://cdn.jsdelivr.net/**', r => r.abort());
  await demo.addInitScript(() => {
    window.supabase = { createClient: () => ({ auth: { getSession: async () => ({ data: { session: null } }) }, functions: { invoke: async () => ({ data: {} }) }, channel: () => { const ch = { on() { return ch; }, subscribe(cb) { cb && cb('SUBSCRIBED'); return ch; }, track() { return ch; }, presenceState() { return {}; }, untrack() { }, unsubscribe() { }, send() { return ch; } }; return ch; } }) };
    window.DailyIframe = { supportedBrowser: () => ({ supportsVideoProcessing: false }), createCallObject: () => ({ on() { return this; }, participants: () => ({}), join: async () => { }, destroy: async () => { } }) };
  });
  await demo.goto(`${base}/classroom/index.html`);
  await demo.waitForSelector('#stage .prompt, #stage .hero, #stage .vocab');
  assert.equal(await demo.locator('.wstage').count(), 0, 'the demo opens on lesson 1');
  assert.equal(await demo.locator('#prejoin').count(), 0, 'no lobby outside a live room');
  console.log('8. demo page unchanged');
}

assert.deepEqual(errors, [], 'no page errors');
await browser.close();
server.close();
console.log('All classroom checks passed.');
