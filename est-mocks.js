/* Timed EST Literacy mocks. Private files, scores and entitlement come from Supabase. */
(function () {
    'use strict';
    const names = ['Writing', 'Reading', 'Reading and Writing'];
    const counts = [35, 25, 25];
    let root, who, home, catalog, attempt, pending, flags, pos, tick, retry, banner, privacyInfo, navToken = 0;
    let jumpOpen=null;
    let sampled = 0, saving = false, locked = false, sending = false, lastFocusRead = 0;
    const byId = id => document.getElementById(id);
    const $ = q => root && root.querySelector(q);
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const rpc = async (name, args) => {
        const r = await window.PMEAccess.sb.rpc(name, args);
        if (r.error) throw r.error;
        return r.data;
    };
    const drive = v => /^https:\/\/drive\.google\.com\/file\/d\/[a-zA-Z0-9_-]+\/view$/.test(v || '') ? v : '';
    const link = (url, label) => drive(url) ? `<a class="em-button em-secondary" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>` : '';
    const cls = (id, text, extra='') => `<button type="button" class="em-button ${extra}" id="${id}">${text}</button>`;
    const courseLink = (slug,step,label) => `<a class="em-button em-secondary" href="#/est/path/lesson/${encodeURIComponent(slug)}/${step}" data-course-lesson="${esc(slug)}" data-step="${step}">${esc(label)}</a>`;
    const clock = ms => { const total = Math.max(0,Math.ceil(ms/1000)); return String(Math.floor(total/60)).padStart(2,'0') + ':' + String(total%60).padStart(2,'0'); };
    const duration = ms => {const sec=Math.max(0,Math.floor(ms/1000)); return `${Math.floor(sec/60)} min ${sec%60} sec`;};
    const lesson = slug => window.estPath?.lessons?.[slug]?.title || '';
    const storage = key => 'pme-est-mock-v1:' + who + ':' + key;
    function saved(id) { try {return JSON.parse(localStorage.getItem(storage(id)))||{};} catch (_) {return {};} }
    function stage() {try {localStorage.setItem(storage(attempt.id),JSON.stringify({pending,flags,pos,module:attempt.module,revision:attempt.revision}));return true;} catch (_) {return false;} }
    function show(html) {
        if (!root || !root.isConnected) return;
        root.innerHTML = `<main class="em" aria-label="EST mock test">${html}</main>`;
    }
    function status(text) { banner = text; const n=$('#em-status'); if(n && n.textContent!==text) n.textContent=text; }
    const live = () => `<p id="em-status" class="em-status" role="status">${esc(banner || '')}</p>`;
    const header = (over, title, copy='') => `<header class="em-header"><p class="em-kicker">${esc(over)}</p><h2 tabindex="-1">${esc(title)}</h2>${copy ? `<p>${esc(copy)}</p>` : ''}</header>`;
    const focusHead = () => { window.scrollTo({top:0,left:0,behavior:'instant'}); $('h2')?.focus({preventScroll:true}); };
    const isActive = token => token === navToken && !!root?.isConnected;
    function changedScreen() { clearInterval(tick); clearTimeout(retry); navToken++; root=null; attempt=null; pending=null; flags=null; jumpOpen=null; saving=false; locked=false; sending=false; banner=''; }
    function route(kind, restore) {
        if (!restore) window.estNavCommit?.('est/path/'+kind,false);
    }
    function back() { changedScreen(); window.showESTPath(); }
    function bind(id, f) { const n=byId(id); if(n) n.onclick=f; }
    async function auth() {
        if (!window.PMEAccess) return null;
        const s = await window.PMEAccess.session(); return s?.user?.id || null;
    }
    async function attach(button) {
        if (!window.PMEAccess || !button) return;
        try { if (await rpc('est_mock_available') && button.isConnected) button.hidden=false; }
        catch (_) { /* Missing or disabled migration must not affect the course. */ }
    }
    async function enter(container, mode, restoring) {
        changedScreen(); root=container; route(mode, restoring); home=mode;
        const token=navToken;
        show(header('EST course',mode==='mock-activity'?'Student activity':'Timed past-paper mocks','Opening the course…'));
        try {
            who=await auth(); if(!isActive(token)) return;
            if(!who) return denied();
            if(mode==='mock-privacy') {
                const data=await rpc('est_my_data_notice');if(isActive(token))privacy(data);return;
            }
            if(mode==='mock-activity') {
                const rows=await rpc('est_teacher_activity'); if (!isActive(token)) return;
                if(rows===null) return denied('The teacher activity page is not available for this account.');
                teacher(rows); return;
            }
            catalog=await rpc('est_mock_catalog'); if(!isActive(token))return;
            if(catalog===null) return denied('Sign in and redeem an EST code to get access when the mocks are available.');
            await drawCatalog(token);
        } catch (_) { if(isActive(token)) denied('Could not open the mocks. Check your connection and try again.'); }
    }
    function denied(message) {
        show(header('EST course','Timed past-paper mocks',message || 'Use your existing EST access code to open the mocks.') +
            '<div class="em-actions"><a href="account.html" class="em-button">Sign in and check access</a>'+cls('em-back','Back to EST course','em-secondary')+'</div>');
        bind('em-back',back); focusHead();
    }
    async function drawCatalog(token=navToken) {
        attempt=null; clearInterval(tick); clearTimeout(retry); banner='';
        show(header('EST I HS Literacy','Timed past-paper mocks','Original question and answer order. Practising the same papers can make repeat scores higher.')+
            (catalog.length?`<div class="em-papers">${catalog.map(p=>`<article class="em-card"><h3>${esc(p.label)}</h3><p>85 questions · 90 min · 3 modules</p><div class="em-actions">${cls('em-start-'+p.id,p.inProgress?'Resume timed mock':'Open timed mock')}${p.lastResult?cls('em-results-'+p.id,'Last result','em-secondary'):''}${link(p.paperLink,'Print original paper')}</div><details><summary>Paper self-check</summary><p>Open the answer key after you finish the paper version. Don’t use it during a timed attempt.</p>${cls('em-print-key-'+p.id,'Get answer key','em-secondary')}<div id="em-key-link-${esc(p.id)}" aria-live="polite"></div></details></article>`).join('')}</div>`:'<p>No mock is available yet.</p>')+
            live()+cls('em-back','Back to EST course','em-secondary'));
        bind('em-back',back);
        for(const p of catalog) {
            bind('em-start-'+p.id,()=>p.inProgress?loadAttempt(p.inProgress):instructions(p));
            bind('em-results-'+p.id,()=>loadAttempt(p.lastResult));
            bind('em-print-key-'+p.id,async()=>{
                try { const url=await rpc('est_mock_print_key',{p_paper:p.id}); if(!isActive(token))return;
                    const el=byId('em-key-link-'+p.id); if(el)el.innerHTML=link(url,'Open original answer key') || 'Answer key unavailable.';
                } catch (_) { if(isActive(token))status('Could not get the key. Try again when connected.'); }
            });
        }
        focusHead();
    }
    async function refreshCatalog() {
        const token=navToken;
        try{const list=await rpc('est_mock_catalog');if(isActive(token)&&Array.isArray(list)){catalog=list;await drawCatalog(token);}}
        catch(_){if(isActive(token))status('Could not refresh the mock list. Try again when connected.');}
    }
    async function instructions(p) {
        const token=navToken;
        try {privacyInfo=await rpc('est_my_data_notice');} catch (_) {privacyInfo=null;}
        if(!isActive(token))return;
        if(!privacyInfo?.enabled){status('Could not verify the data notice. Try again when connected.');return;}
        show(header('Before you start',p.label,'You will see one module at a time. Select one answer per question.')+
            `<ol class="em-card em-instructions">${names.map((n,i)=>`<li><strong>${esc(n)}</strong> ${counts[i]} questions · 30 minutes</li>`).join('')}</ol>`+
            '<p>Move between questions and mark anything you want to revisit before the module ends. At zero, the site closes that module. You cannot go back to a closed module.</p><p>Pausing hides the questions and stops the module clock. Closing the tab without pausing does not stop it. Results show test time and total time including pauses. Start online; if the connection drops, reconnect before time runs out to sync your answers.</p>'+noticeHtml(privacyInfo,false)+live()+
            '<div class="em-actions">'+cls('em-begin','Start Module 1')+cls('em-catalog','Back to mocks','em-secondary')+'</div>');
        bind('em-catalog',drawCatalog.bind(null,navToken)); bind('em-begin',async()=>{
            const token=navToken, button=byId('em-begin'); button.disabled=true;
            try {const a=await rpc('est_mock_start',{p_paper:p.id});if(isActive(token))openAttempt(a);} catch (_) {if(isActive(token)){button.disabled=false;status('Could not start. Check your connection and EST access, then try again.');}}
        }); focusHead();
    }
    async function loadAttempt(id) {
        const token=navToken;
        try { const a=await rpc('est_mock_step',{p_attempt:id}); if(isActive(token))openAttempt(a); }
        catch (_) { if(isActive(token))status('Could not open that attempt. Check your connection and EST access.'); }
    }
    function apply(a) { if (attempt?.id===a.id && attempt?.module===a.module && a.phase==='running') a={...attempt,...a}; attempt=a; sampled=performance.now(); }
    function openAttempt(a) {
        const prev=saved(a.id);
        apply(a); locked=false; saving=false; sending=false;
        pos=prev.module===a.module ? Math.max(0,Math.min((a.items?.length||1)-1,Number(prev.pos)||0)) : 0;
        flags=prev.module===a.module ? prev.flags || {} : {};
        pending=prev.module===a.module && a.phase==='running' && prev.revision===a.revision ? prev.pending || {} : {};
        banner=Object.keys(pending).length?'Saved on this device. Syncing…':(Object.keys(prev.pending || {}).length?'Some local changes could not be synced. The account copy is shown.':'');
        stage(); drawAttempt();focusHead(); if(Object.keys(pending).length) queue(100);
    }
    function passageHtml(p) {
        if (!p) return '';
        const format=part=>typeof part==='string'?esc(part):part?.u ? '<u>'+esc(part.u)+'</u>':part?.strong?'<strong>'+esc(part.strong)+'</strong>':'';
        const picture=p.figure?.src;
        const diagram=typeof picture==='string' && /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(picture) ? `<figure><img src="${picture}" alt="${esc(p.figure.alt || 'Diagram from the original paper')}"></figure>`:'', paragraphs=Array.isArray(p.paragraphs)?p.paragraphs:[];
        return '<article class="em-passage"><h3>'+esc(p.title || 'Passage')+'</h3>'+paragraphs.map(row=>'<p>'+(Array.isArray(row)?row.map(format).join(''):format(row))+'</p>').join('')+diagram+'</article>';
    }
    function drawAttempt() {
        clearInterval(tick);
        if (!attempt || !root?.isConnected) return;
        if (attempt.phase==='submitted') return results();
        if (attempt.phase==='paused'||attempt.phase==='between') {
            const paused=attempt.phase==='paused';
            show(header(attempt.label,paused?'Mock paused':'Module '+attempt.module+' finished',paused?'The module clock is stopped. Your total elapsed time still includes this break.':'Your answers for this module are locked. Start the next module when ready.')+
                (paused?`<p>Module time left: <strong>${clock(attempt.remainingMs)}</strong></p>`:'')+live()+'<div class="em-actions">'+cls('em-forward',paused?'Resume':'Start Module '+(attempt.module+1))+cls('em-catalog','Back to mocks','em-secondary')+'</div>');
            bind('em-forward',()=>send(paused?'resume':'next')); bind('em-catalog',refreshCatalog); focusHead(); return;
        }
        const q=attempt.items?.[pos]; if (!q) {show(header('EST course','Could not load this module','Back to the mock list and try again.')); return;}
        const ans=displayAnswer(q.n); const pill=`<span class="em-timer" aria-label="Time left in module" id="em-timer">${clock(left())}</span>`;
        const jump=`<details class="em-jump-control" ${(jumpOpen??matchMedia('(min-width:760px)').matches)?'open':''}><summary>Jump to a question</summary><nav class="em-map" aria-label="Questions">${attempt.items.map((v,i)=>`<button type="button" data-jump="${i}" ${pos===i?'aria-current="step"':''} ${displayAnswer(v.n)?'class="em-answered"':''} aria-label="Question ${v.n}${displayAnswer(v.n)?', answered':''}${flags[v.n]?', flagged':''}">${v.n}${flags[v.n]?' ⚑':''}</button>`).join('')}</nav></details>`;
        show(`<div class="em-exam-heading">${header(attempt.label,`Module ${attempt.module}: ${names[attempt.module-1]}`,`Question ${pos+1} of ${attempt.items.length}`)}<div>${pill}${cls('em-pause','Pause','em-secondary')}</div></div>`+live()+
            `<div class="em-exam-layout">${passageHtml(attempt.passages?.[q.passageId])}<article class="em-card em-question"><fieldset><legend>${esc(q.stem)}</legend>${q.choices.map((text,i)=>{const k='ABCD'[i];return `<label class="em-choice${ans===k?' em-selected':''}"><input type="radio" name="mock-answer" value="${k}" ${ans===k?'checked':''}><b>${k}</b><span>${esc(text)}</span></label>`;}).join('')}</fieldset><div class="em-actions">${cls('em-flag',flags[q.n]?'Remove flag':'Flag this question','em-secondary')}${cls('em-clear','Clear answer','em-secondary')}</div></article></div>`+
            `<div class="em-actions em-exam-footer">${pos>0?cls('em-prev','Previous','em-secondary'):''}${pos+1<attempt.items.length?cls('em-next','Next question'):''}${cls('em-review','Finish this module','em-secondary')}</div>`+jump);
        for(const el of root.querySelectorAll('input[name="mock-answer"]')) el.onchange=()=>record(q.n,el.value);
        const map=$('.em-jump-control'); if(map)map.ontoggle=()=>{jumpOpen=map.open;};
        for(const el of root.querySelectorAll('[data-jump]')) el.onclick=()=>jumpTo(Number(el.dataset.jump));
        bind('em-prev',()=>jumpTo(pos-1));bind('em-next',()=>jumpTo(pos+1));
        bind('em-flag',()=>{flags[q.n]=!flags[q.n];stage();drawAttempt();$('#em-flag')?.focus();});
        bind('em-clear',()=>{record(q.n,null);drawAttempt();$('#em-clear')?.focus();});
        bind('em-review',review);bind('em-pause',()=>send('pause'));
        tick=setInterval(updateClock,250);updateClock();
    }
    function review() {
        if (locked || left()<=0) return;
        const blank=attempt.items.filter(q=>!displayAnswer(q.n)).length;
        show(`<div class="em-exam-heading">${header(attempt.label,'Finish Module '+attempt.module+'?',blank?`${blank} unanswered. You can go back before confirming.`:'You answered every question in this module.')}<span class="em-timer" id="em-timer">${clock(left())}</span></div>`+live()+
            '<p>Once you finish, you cannot return to this module.</p><div class="em-actions">'+cls('em-continue','Keep working','em-secondary')+cls('em-confirm','Finish module')+'</div>');
        bind('em-continue',drawAttempt);bind('em-confirm',()=>send('finish'));focusHead();
    }
    function jumpTo(next) { if(locked||left()<=0)return;pos=next;stage();drawAttempt();focusHead(); }
    const displayAnswer = n => Object.prototype.hasOwnProperty.call(pending,n)?pending[n]:attempt.answers?.[n];
    const left=()=>Math.max(0,attempt.remainingMs-(performance.now()-sampled));
    function updateClock() {
        if(!root?.isConnected||!attempt||attempt.phase!=='running'){clearInterval(tick);return;}
        const ms=left(), el=$('#em-timer'); if(el) {const s=clock(ms);if(el.textContent!==s)el.textContent=s;}
        if(ms<=0&&!locked){locked=true;for(const n of root.querySelectorAll('button,input'))n.disabled=true;status('Time is up. Reconnecting to close the module…');send('read');}
    }
    function record(n, pick) {
        if(locked||sending||left()<=0)return;
        pending[n]=pick;
        const marker=$(`[data-jump="${pos}"]`);
        if(marker){marker.classList.toggle('em-answered',!!pick);marker.setAttribute('aria-label','Question '+n+(pick?', answered':'')+(flags[n]?', flagged':''));}
        for(const el of root.querySelectorAll('.em-choice'))el.classList.toggle('em-selected',el.querySelector('input')?.checked);
        status(stage()?'Saved on this device. Syncing…':'Could not save on this device. Stay on this page until synced.');queue(320);
    }
    function queue(delay=1500) {clearTimeout(retry);retry=setTimeout(()=>send('save'),delay);}
    async function send(action) {
        if(!attempt||!root?.isConnected)return;
        if (saving) { if(action!=='save'){const t=navToken,id=attempt.id;setTimeout(()=>{if(isActive(t)&&attempt?.id===id)send(action);},120);} return; }
        if (action==='save'&&(!Object.keys(pending).length||attempt.phase!=='running'))return;
        const token=navToken, id=attempt.id, mod=attempt.module, oldPhase=attempt.phase, sent={...pending};
        saving=true;
        const include=['save','pause','finish'].includes(action);
        const mutation=action!=='save'&&action!=='read';
        if(mutation){sending=true;for(const n of root.querySelectorAll('button,input'))n.disabled=true;}
        try {
            const a=await rpc('est_mock_step',{p_attempt:id,p_action:action,p_revision:attempt.revision,p_answers:include?sent:{}});
            if(!isActive(token)||attempt?.id!==id)return;
            const expired=a.deadline || (a.phase!=='running'&&oldPhase==='running'&&action!=='pause'&&action!=='finish');
            if(a.conflict||expired){ flags=a.module===mod?flags:{}; pending={}; }
            else if(include){for(const n in sent) if(pending[n]===sent[n]) delete pending[n];}
            const change=oldPhase!==a.phase||mod!==a.module;
            if(mod!==a.module){pos=0;flags={};pending={};}
            apply(a);locked=false;sending=false;stage();
            banner=a.conflict?'This attempt changed in another tab. Showing the saved account copy.':(expired&&Object.keys(sent).length?'The module closed before the last local changes could sync. Only answers received before the deadline count.':(Object.keys(pending).length?'Saved on this device. Syncing…':'Saved to your account.'));
            if(change||a.conflict||mutation) {drawAttempt();focusHead();}
            else status(banner);
        } catch (_) {
            if (!isActive(token))return;
            if(mutation){sending=false;drawAttempt();}
            status(action==='pause'?'Could not confirm a pause. The clock may still be running; reconnect and check.':action==='read'&&locked?'Time is up. Reconnect to close the module.':'Not synced yet. Reconnect before time runs out.');
            if(action==='read'&&locked){clearTimeout(retry);retry=setTimeout(()=>send('read'),3500);}else if(Object.keys(pending).length)queue(3500);
        } finally {
            if(isActive(token)&&attempt?.id===id){saving=false;if(Object.keys(pending).length&&action!=='read'&&navigator.onLine)queue(1200);}
        }
    }
    function results() {
        const sec=attempt.sections||[], skills=(attempt.skills||[]).filter(s=>lesson(s.lesson));
        const strong=skills.filter(s=>s.total>=2&&s.correct/s.total>=0.7).sort((a,b)=>b.correct/b.total-a.correct/a.total||b.total-a.total).slice(0,3);
        const work=skills.filter(s=>s.total>=2&&s.total-s.correct>=2&&s.correct/s.total<0.7).sort((a,b)=>a.correct/a.total-b.correct/b.total||b.total-a.total).slice(0,3);
        function rows(title,list,empty,showPractice=false) {return `<section class="em-card"><h3>${title}</h3>${list.length?`<ul class="em-result-list">${list.map(s=>`<li><strong>${esc(lesson(s.lesson))}</strong> · ${s.correct} of ${s.total}<div class="em-actions">${courseLink(s.lesson,0,'Revise lesson')}${showPractice?courseLink(s.lesson,4,'Practise'):''}</div></li>`).join('')}</ul>`:`<p>${empty}</p>`}</section>`;}
        show(header(attempt.label,'Your mock results','Raw practice score, not an official scaled EST score.')+
            `<div class="em-results"><section class="em-card em-score"><h3>${sec.reduce((n,s)=>n+s.correct,0)} / ${sec.reduce((n,s)=>n+s.total,0)}</h3><p>Correct answers</p><dl><dt>Test time</dt><dd>${duration(attempt.testMs)}</dd><dt>Total elapsed <small>(including pauses)</small></dt><dd>${duration(attempt.totalMs)}</dd></dl></section><section class="em-card"><h3>By module</h3><ul class="em-result-list">${sec.map(s=>`<li><strong>${names[s.module-1]}</strong><br>${s.correct} / ${s.total} correct · ${s.blank} unanswered</li>`).join('')}</ul></section></div>`+
            `<div class="em-results">${rows('Strongest areas',strong,'No clear strength from this attempt alone.')}${rows('What to practise next',work,'Not enough repeated misses to recommend a specific lesson.',true)}</div>`+live()+
            `<div class="em-actions">${link(attempt.keyLink,'Open original answer key')}${cls('em-catalog','Back to mocks','em-secondary')}</div>`);
        bind('em-catalog',refreshCatalog); for(const el of root.querySelectorAll('[data-course-lesson]'))el.onclick=e=>{
            if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return; e.preventDefault();
            const screen='lesson/'+el.dataset.courseLesson+'/'+el.dataset.step;changedScreen();window.estPathRestore(screen);window.estNavCommit?.('est/path/'+screen,false);
        };focusHead();
    }
    function teacher(rows) {
        const date=x=>x ? new Date(x).toLocaleString() : '';
        show(header('Private teacher view','EST student activity','Shows attempts and completed EST practice for students whose access you issued.')+
            '<p>Mock test time excludes pauses; elapsed time includes them. Practice time is an estimate for activity in the open tab, not a measure of attention. A short result is a reason to ask, not proof of cheating.</p>'+
            (rows.length?`<div class="em-activity" role="region" aria-label="Student activity" tabindex="0"><table><thead><tr><th scope="col">Student</th><th scope="col">Work</th><th scope="col">Date and time</th><th scope="col">State</th><th scope="col">Recorded time</th></tr></thead><tbody>${rows.map(a=>`<tr><th scope="row">${esc(a.student_name)}</th><td data-label="Work">${esc(a.kind==='practice'?lesson(a.activity.split(':')[1])||a.activity:a.activity)}</td><td data-label="When">${esc(date(a.event_at))}</td><td data-label="State">${esc(a.status)}</td><td data-label="Recorded time">${a.kind==='practice'?'Estimated active: ':'Test time: '}${duration(a.active_seconds*1000)}${a.total_seconds==null?'':`<br>Elapsed: ${duration(a.total_seconds*1000)}`}</td></tr>`).join('')}</tbody></table></div>`:'<p>No activity yet.</p>')+cls('em-back','Back to EST course','em-secondary'));
        bind('em-back',back);focusHead();
    }
    async function attachTeacher(button) {
        if(!button||!window.PMEAccess)return;
        try{if(await auth()&&await rpc('est_teacher_available')&&button.isConnected)button.hidden=false;}catch(_){}
    }
    function clearDrafts(){
        if(!who)return;
        try {for(const k of Object.keys(localStorage))if(k.startsWith('pme-est-mock-v1:'+who+':'))localStorage.removeItem(k);}catch(_){}
    }
    function noticeHtml(data, practice) {
        const months=Number(data.retentionMonths);
        const keep=months>=1&&months<=12?`${months} ${months===1?'month':'months'}`:"the site's EST retention period";
        const what=practice?'If you finish this set, the site saves its name, finish time and estimated active time. It does not save your practice answers in this activity record.':'Your account keeps this mock attempt, the answers you need to resume or score it, and your test time and total time.';
        const see=practice||data.trackedPractice?' The teacher who gave you your code can see which activity you did and the recorded times, not your individual answers.':' Other students cannot see your activity. If teacher activity is enabled later, only new attempts are included.';
        return `<aside class="em-card em-notice"><h3>What is recorded</h3><p>${esc(what+see)} Records are kept for ${esc(keep)}. You can delete your records early in <a href="account.html#est-data">My access</a>.</p></aside>`;
    }
    function privacy(data, ask=false){
        show(header('My access','My EST mock and activity data','This does not change your EST access code or your regular lesson progress.')+
            (data?.enabled||data?.hasRecords?noticeHtml(data,false):'<p>There are no timed mock or activity records to show.</p>')+
            (ask?'<p><strong>Delete your EST mock attempts and activity records?</strong> Scores, drafts and times cannot be recovered from the site.</p>':'')+live()+'<div class="em-actions">'+
            (ask?cls('em-delete-confirm','Yes, delete my records')+cls('em-delete-cancel','Keep my records','em-secondary'):(data?.hasRecords?cls('em-delete','Delete my records','em-secondary'):''))+
            '<a class="em-button em-secondary" href="account.html">Back to My access</a></div>');
        bind('em-delete',()=>privacy(data,true));bind('em-delete-cancel',()=>privacy(data,false));
        bind('em-delete-confirm',async()=>{
            const t=navToken,button=byId('em-delete-confirm');button.disabled=true;
            try{await rpc('est_delete_my_activity');if(!isActive(t))return;clearDrafts();banner='Your EST mock and activity records were deleted.';privacy({...data,hasRecords:false});}
            catch(_){if(isActive(t)){button.disabled=false;status('Could not confirm deletion. Try again when connected.');}}
        });focusHead();
    }
    // Ask before measuring, and only when the account and its issuer are configured for it.
    function startPractice(activity, container, start){
        const noTrack=()=>{};
        if(!window.PMEAccess||!container){start(noTrack);return;}
        const route=location.hash;
        const stillHere=()=>container.isConnected&&container.offsetParent!==null&&location.hash===route;
        auth().then(id=>id?rpc('est_my_data_notice'):null).then(data=>{
            if(!stillHere())return;
            if(!data?.trackedPractice){start(noTrack);return;}
            container.innerHTML='<main class="em">'+noticeHtml(data,true)+'<div class="em-actions">'+cls('em-practice-start','Start practice')+'</div></main>';
            const button=container.querySelector('#em-practice-start');button.onclick=()=>{button.disabled=true;start(trackPractice(activity,container,route));};
        }).catch(()=>{if(stillHere())start(noTrack);});
    }
    function trackPractice(activity, container, route) {
        let total=0,last=performance.now(),input=last,timer,done=false;
        const events=['pointerdown','keydown','touchstart','scroll'];
        const active=()=>{input=performance.now();};
        const sample=()=>{const now=performance.now();if(!document.hidden&&document.hasFocus()&&now-input<90000) total+=Math.min(5000,now-last);last=now;};
        const stop=()=>{clearInterval(timer);for(const e of events)container.removeEventListener(e,active,true);};
        for(const e of events)container.addEventListener(e,active,{capture:true,passive:true});
        timer=setInterval(()=>{if(container.isConnected&&container.offsetParent!==null&&location.hash===route)sample();else stop();},3000);
        return ()=>{if(done)return;done=true;sample();stop();
            try{const id=crypto.randomUUID();rpc('est_record_practice_completion',{p_event:id,p_activity:activity,p_seconds:Math.min(7200,Math.floor(total/1000))}).catch(()=>{});}catch(_){}
        };
    }
    addEventListener('online',()=>{if(root?.isConnected&&attempt?.phase==='running')send(locked?'read':'save');});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden&&root?.isConnected&&attempt?.phase==='running'&&performance.now()-lastFocusRead>1600){lastFocusRead=performance.now();send(Object.keys(pending).length&&!locked?'save':'read');}});
    if(window.PMEAccess?.sb?.auth?.onAuthStateChange)window.PMEAccess.sb.auth.onAuthStateChange(evt=>{if(evt==='SIGNED_OUT'){
        clearDrafts();
        if(root){changedScreen();window.showESTPath();}who=null;
    }});
    window.ESTMocks={enter,attach,attachTeacher,unmount:changedScreen,startPractice};
})();
