
  /* ---------------- account: email sign-in, saved state per email, real replies ----------------
     There is no password and no server account. The email only picks which saved state to open.
     State is kept in this browser (localStorage) and saved a moment after any change.
     Real replies: when the toggle in the chat header is on, a general question is written to agent/log.md by
     server.js and a terminal agent answers it from the notes. Scripted answers stay the default. */
  var AK = 'hifi-session', UK = 'hifi-users', RK = 'hifi-real', DEMO = 'demo@local.test';
  var REAL = false, realWait = null, lastSaved = '';
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) { } }
  function acctEmail() { return lsGet(AK); }
  function acctUsers() { try { return JSON.parse(lsGet(UK)) || {}; } catch (e) { return {}; } }

  function acctSave() {
    if (!S) return;
    if (S.test && S.test.email) {
      try {
        var tjs = JSON.stringify(S); if (tjs === lastSaved) return;
        var tests = testAll(); tests[S.test.email] = JSON.parse(tjs); lastSaved = tjs;
        lsSet(TK, JSON.stringify(tests));
      } catch (e) { }
      return;
    }
    var em = acctEmail(); if (!em) return;
    var js; try { js = JSON.stringify(S); } catch (e) { return; }
    if (js === lastSaved) return;
    var us = acctUsers(); us[em] = JSON.parse(js); lastSaved = js;
    lsSet(UK, JSON.stringify(us));
  }
  function acctClean(s) {
    delete s.dock; delete s.vh; s.focus = false; s.map = false; s.exOn = false; s.gOn = false; s.gNode = null; s.editing = false; delete s.snap;
    delete s.fileMenu; delete s.chatMenu; delete s.renameFile; delete s.renameChat;
    if (s.ex) { s.ex.t0 = null; s.ex.view = 'ex'; s.ex.busy = false; if (s.ex.res && s.ex.res.pending) { s.ex.res.pending = false; s.ex.res.more = s.ex.plan.length > s.ex.cur + 1; s.ex.res.note = 'Planning was interrupted by a reload.'; } }
    Object.keys(s.courses).forEach(function (k) {
      var c = s.courses[k]; c.loading = 0; c.timers = [];
      c.files.forEach(function (f) { if (f.status === 'uploading') { f.status = 'added'; f.pct = 100; } });
      c.chats.forEach(function (ch) { ch.msgs = ch.msgs.filter(function (m) { return !m.waiting; }); });
    });
    return s;
  }
  function acctOpen(email) {
    var saved = acctUsers()[email];
    if (saved && saved.courses) { S = acctClean(saved); C = S.courses[S.ctx] || S.courses[Object.keys(S.courses)[0]]; }
    else { fresh(); if (email === DEMO) demoSeed(); }
    dropHci(); refreshRealNotes(); lsSet(AK, email); lastSaved = '';
    if (email === DEMO && C.chats[0] && C.chats[0].msgs.length === 1 && /^Hi! You have already taken/.test(C.chats[0].msgs[0].text || '')) C.chats[0].msgs[0] = demoGreeting();   /* a demo saved by an earlier version gets the current greeting */
    $('#login').hidden = true; $('#login').removeAttribute('inert');
    renderAll(); setFocus(false); applyLayout();
    if (S.started) openStudyModule();
    extractSavedUploads();
    var who = $('#whoami'); if (who) who.textContent = email;
  }
  /* A saved state from a machine that had the course PDF: drop that context when the file is missing. */
  function dropHci() {
    if (HAS_PDF || !S.courses.hci) return;
    delete S.courses.hci; S.ctxs = S.ctxs.filter(function (c) { return c.key !== 'hci'; });
    if (S.ctx === 'hci') { S.ctx = 'calc'; C = S.courses.calc; }
  }
  /* A ready workspace for demos: Calculus I with both lectures added and a rating on every topic. */
  function demoSeed() {
    S.started = true;
    S.profile = { desc: 'I am a first year CS student. I struggle with maths.', courses: ['Calculus I', 'Linear Algebra', 'Statistics'], custom: [] };
    S.ctx = 'calc'; C = S.courses.calc;
    FILE_DEFS.calc.forEach(function (d) {
      C.files.push({ id: 'f' + C.nid++, defId: d.id, name: d.name, short: d.short, mb: d.mb, pages: d.pages, kind: d.kind, preview: d.preview, slides: d.slides, topics: d.topics, status: 'added', pct: 100 });
    });
    C.topics = ['basic', 'pq', 'chain', 'tangent', 'optim'].map(function (id) { return TOPIC_DEFS[id]; });
    C.ratings = { basic: 7, pq: 4, chain: 2, tangent: 3, optim: 2 };
    C.tabs = [C.files[1].id]; C.active = C.files[1].id;
    C.chats[0].msgs = [demoGreeting()];
  }
  /* The first chat of the demo workspace offers things to click, so nobody is left in an empty chat. */
  function demoGreeting() {
    return { r: 'ai', text: 'Hi! You have already taken Calculus I, Linear Algebra and Statistics, so I will not start from zero. Try one of these questions, or ask your own.', acts: starterActs() };
  }
  function acctOut() {
    try { sessionStorage.removeItem('hifi-test-live'); } catch (e) { }
    acctSave(); lsDel(AK); lastSaved = '';
    S.exOn = false; S.focus = false; setInert(false);
    showLoginBox(); $('#login-email').value = ''; $('#login-email').focus();
  }
  /* Pilot ratings live under the participant code, separate from chats and sessions. A round link in the same browser reads them. */
  var STUDY_RATE_KEY = 'hifi-study-ratings';
  function studyRatesAll() { try { return JSON.parse(lsGet(STUDY_RATE_KEY)) || {}; } catch (e) { return {}; } }
  function studyRatesLoad(pid) { var all = studyRatesAll()[pid]; return all && typeof all === 'object' ? all : null; }
  function studyRatesSave(pid, ratings) { var all = studyRatesAll(); all[pid] = ratings; lsSet(STUDY_RATE_KEY, JSON.stringify(all)); }
  function studyRatingsComplete(ratings) {
    return !!ratings && STUDY_TOPIC_IDS.every(function (id) { return typeof ratings[id] === 'number' && ratings[id] >= 0 && ratings[id] <= 10; });
  }
  function studySeedMaterial() {
    S.started = true;
    S.ctx = 'calc';
    C = S.courses.calc;
    FILE_DEFS.calc.forEach(function (d) {
      if (C.files.some(function (f) { return f.defId === d.id; })) return;
      C.files.push({ id: 'f' + C.nid++, defId: d.id, name: d.name, short: d.short, mb: d.mb, pages: d.pages, kind: d.kind, preview: d.preview, slides: d.slides.slice(), topics: d.topics.slice(), status: 'added', pct: 100 });
    });
    C.topics = STUDY_TOPIC_IDS.map(function (id) { return TOPIC_DEFS[id]; });
    C.tabs = [];
    C.active = null;
    var saved = studyRatesLoad(STUDY_PID);
    if (!saved) return;
    STUDY_TOPIC_IDS.forEach(function (id) {
      if (typeof saved[id] === 'number') { C.ratings[id] = saved[id]; C.start[id] = saved[id]; C.last[id] = 0; }
    });
  }
  function studyFail(msg) {
    var v = $('#exview'); if (!v) return;
    v.hidden = false;
    v.innerHTML = '<div class="exbody"><div class="excard narrow center"><h3 class="exbig">' + esc(msg) + '</h3></div></div>';
  }
  function studyRateHtml(thenRound) {
    var rows = STUDY_TOPIC_IDS.map(function (id) {
      var t = TOPIC_DEFS[id], r = C.ratings[id], set = typeof r === 'number';
      return '<div class="lrow"><div class="nm">' + esc(t.name) + '</div><div class="sl"><input type="range" min="0" max="10" step="0.5" value="' + (set ? r : 0) + '" data-rt="' + id + '" class="' + (set ? '' : 'untouched') + '" aria-label="' + esc(t.name) + '">' + ticksHtml() + '</div><div class="rd" id="rd-' + id + '">' + (set ? fmt(r) : '–') + '</div></div>';
    }).join('');
    var ready = studyRatingsComplete(C.ratings);
    return '<div class="exh"><div><h2 tabindex="-1">Rate your knowledge</h2><p class="soft small">0 means never seen it. 10 means you could explain it. Every topic needs a rating.</p></div></div>' +
      '<div class="exbody"><div class="excard"><div class="legend"><span>0 = never seen it</span><span>10 = could explain it</span></div><div class="list">' + rows + '</div>' +
      '<p class="exwarn" id="study-rate-note" role="alert" style="margin:12px 0 0"></p>' +
      '<div class="row" style="margin-top:18px"><button class="btn dark exbigbtn" id="study-rate-go" ' + (ready ? '' : 'disabled') + '>' + (thenRound ? 'Continue' : 'Save ratings') + '</button></div></div></div>';
  }
  function studyShowRate(thenRound) {
    S.studyRate = true;
    S.studyAfterRate = !!thenRound;
    S.exOn = false;
    var v = $('#exview'); if (!v) return;
    v.hidden = false;
    v.innerHTML = studyRateHtml(!!thenRound);
    $$('#exview input[type=range]').forEach(function (r) { r.style.setProperty('--p', (r.value * 10) + '%'); });
  }
  function studySaveRatings() {
    var note = $('#study-rate-note'), ratings = {}, missing = false;
    $$('#exview input[type=range][data-rt]').forEach(function (r) {
      if (r.classList.contains('untouched')) { missing = true; return; }
      ratings[r.getAttribute('data-rt')] = +r.value;
    });
    if (missing || !studyRatingsComplete(ratings)) { if (note) note.textContent = 'Move every slider, including the ones that stay at 0.'; return; }
    STUDY_TOPIC_IDS.forEach(function (id) { C.ratings[id] = ratings[id]; C.start[id] = ratings[id]; C.last[id] = 0; });
    studyRatesSave(STUDY_PID, ratings);
    S.studyRate = false;
    if (S.studyAfterRate) { S.studyAfterRate = false; studyStartRound(); return; }
    var v = $('#exview');
    if (v) v.innerHTML = '<div class="exh"><div><h2>Ratings saved</h2><p class="soft small">Saved for ' + esc(STUDY_PID) + '. Open the round link in this same browser.</p></div></div><div class="exbody"><div class="excard narrow center"><h3 class="exbig">Ratings saved</h3><p class="soft">The round uses these ratings. They stay as you set them.</p></div></div>';
  }
  function studyBoot() {
    fresh();
    document.body.classList.add('study');
    $('#login').hidden = true;
    $('#intro').hidden = true;
    if (!STUDY_PID) { renderAll(); studyFail('This study link needs a participant code (pid).'); return; }
    studySeedMaterial();
    renderAll();
    setFocus(false);
    applyLayout();
    if (STUDY_DEMO && !STUDY) { studyStartDemo(); return; }
    if (!STUDY) { studyShowRate(false); return; }
    if (!STUDY_SET || !STUDY_TOPICS.length) { studyFail('This study link needs set=1 or set=2.'); return; }
    if (!STUDY_ROUND) { studyFail('This study link needs a round number (round).'); return; }
    if (!studyRatingsComplete(C.ratings)) { studyShowRate(true); return; }
    studyStartRound();
  }
  function acctBoot() {
    if (STUDY_ON) { studyBoot(); return; }
    REAL = lsGet(RK) === '1'; syncReal();
    var resumed = false;
    try { var live = sessionStorage.getItem('hifi-test-live'); resumed = !!(live && live !== '1' && testResume(live)); } catch (e) { resumed = false; }
    if (!resumed) {
      var em = acctEmail(); if (em) acctOpen(em); else { $('#intro').hidden = true; $('#login').hidden = false; }
    }
    setInterval(acctSave, 1500);
    window.addEventListener('beforeunload', acctSave);
  }

  /* Participant test: identified by email. A known email resumes that session.
     A new email starts a workspace whose topic ratings are all 0.
     Activity (score changes, uploads, chat questions, exercises) is kept on S.test and exported as JSON. */
  var TK = 'hifi-tests';
  function testAll() { try { return JSON.parse(lsGet(TK)) || {}; } catch (e) { return {}; } }
  function testByEmail(email) {
    var saved = testAll()[email];
    return saved && saved.test && saved.courses ? saved : null;
  }
  function testSeedLevels() {
    var ids = Object.keys(TOPIC_DEFS);
    C.topics = ids.map(function (id) { return TOPIC_DEFS[id]; });
    ids.forEach(function (id) { C.ratings[id] = 0; C.start[id] = 0; C.last[id] = 0; });
  }
  function testEnter() {
    lastSaved = '';
    try { sessionStorage.setItem('hifi-test-live', (S.test && S.test.email) || ''); } catch (e) { }
    dropHci(); refreshRealNotes();
    $('#login').hidden = true; $('#login').removeAttribute('inert');
    $('#intro').hidden = true;
    renderAll(); setFocus(false); applyLayout();
    extractSavedUploads();
    acctSave();
  }
  function testResume(email) {
    var saved = testByEmail(email); if (!saved) return false;
    S = acctClean(saved); C = S.courses[S.ctx] || S.courses.calc;
    if (S.test && !S.test.email) S.test.email = email;
    testEnter();
    return true;
  }
  function testHint() {
    var email = ($('#test-email').value || '').trim().toLowerCase(), note = $('#test-saved'), hit = email && /^\S+@\S+$/.test(email) && testByEmail(email);
    if (!note) return;
    note.hidden = !hit;
    note.textContent = hit ? 'This email already has a session. Start will open it.' : '';
  }
  function showTestForm() {
    if (S && !S.test && acctEmail()) acctSave();
    $('#intro').hidden = true; $('#login').hidden = false;
    $('#login-box').hidden = true; $('#test-box').hidden = false;
    var err = $('#test-note'); if (err) err.textContent = '';
    testHint();
    var email = $('#test-email'); if (email) email.focus();
  }
  function testBack() {
    $('#test-box').hidden = true; $('#login-box').hidden = false;
    if (S && S.started && !S.test) { $('#login').hidden = true; $('#intro').hidden = !S.editing; return; }
    showLoginBox();
  }
  function showLoginBox() {
    $('#test-box').hidden = true; $('#login-box').hidden = false; $('#login').hidden = false; $('#intro').hidden = true;
  }
  function testSubmit() {
    var email = $('#test-email').value.trim().toLowerCase(), note = $('#test-note');
    if (!email) { note.textContent = 'Enter an email first.'; return; }
    if (!/^\S+@\S+$/.test(email)) { note.textContent = 'That does not look like an email address.'; return; }
    if (testByEmail(email)) { testResume(email); return; }
    var course = $('#test-course').value.trim(), raw = $('#test-years').value.trim(), years = Number(raw);
    if (!course) { note.textContent = 'Enter a course first.'; return; }
    if (!/^\d+$/.test(raw)) { note.textContent = 'Enter years of calculus as a whole number, or 0.'; return; }
    fresh();
    S.started = true; S.ctx = 'calc'; C = S.courses.calc;
    S.test = { email: email, course: course, years: years, startedAt: new Date().toISOString(), events: [] };
    testSeedLevels();
    C.chats[0].msgs = [{ r: 'ai', text: 'Application mode is on for ' + email + '. Every topic starts at 0 of 10. You can change those ratings, add material, ask a question, or run an exercise. Export activity in the header saves the log and closes this session.' }];
    testEnter();
  }
  function testExport() {
    if (!S || !S.test) return;
    var ratings = {};
    Object.keys(S.courses).forEach(function (k) { var c = S.courses[k]; Object.keys(c.ratings || {}).forEach(function (id) { ratings[id] = { topic: (TOPIC_DEFS[id] && TOPIC_DEFS[id].name) || id, score: c.ratings[id] }; }); });
    var payload = { email: S.test.email, course: S.test.course, yearsOfCalculus: S.test.years, startedAt: S.test.startedAt, exportedAt: new Date().toISOString(), ratings: ratings, events: S.test.events };
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    var a = document.createElement('a'), safe = String(S.test.email || 'participant').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'participant';
    a.href = URL.createObjectURL(blob); a.download = 'test-' + safe + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
    acctSave();
    try { sessionStorage.removeItem('hifi-test-live'); } catch (e2) { }
    lastSaved = '';
    var back = acctEmail();
    if (back) acctOpen(back);
    else { fresh(); showLoginBox(); renderAll(); }
    toast('Activity exported. Application mode is closed.');
  }
  function testLog(type, detail) {
    if (!S || !S.test) return;
    var ev = { at: new Date().toISOString(), type: type };
    if (detail) Object.keys(detail).forEach(function (k) { if (detail[k] !== undefined) ev[k] = detail[k]; });
    if (ev.topic && TOPIC_DEFS[ev.topic]) ev.topicName = TOPIC_DEFS[ev.topic].name;
    S.test.events.push(ev);
  }
  function loginSubmit() {
    var v = $('#login-email').value.trim();
    if (!v) { $('#login-note').textContent = 'Write an email first.'; return; }
    if (!/^\S+@\S+$/.test(v)) { $('#login-note').textContent = 'That does not look like an email address.'; return; }
    acctOpen(v.toLowerCase());
  }
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t.closest) return;
    if (t.closest('#login-go')) { loginSubmit(); return; }
    if (t.closest('#login-demo')) { acctOpen(DEMO); return; }
    if (t.closest('#b-appmode')) { showTestForm(); return; }
    if (t.closest('#test-back')) { testBack(); return; }
    if (t.closest('#test-go')) { testSubmit(); return; }
    if (t.closest('#b-export')) { testExport(); return; }
    if (t.closest('#study-rate-go')) { studySaveRatings(); return; }
    if (t.closest('#b-signout')) { acctOut(); return; }
  });
  document.addEventListener('keydown', function (e) {
    if (e.target.id === 'login-email' && e.key === 'Enter') { e.preventDefault(); loginSubmit(); }
    if ((e.target.id === 'test-email' || e.target.id === 'test-course' || e.target.id === 'test-years') && e.key === 'Enter') { e.preventDefault(); testSubmit(); }
    if (e.target.id === 'test-years' && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && !/\d/.test(e.key)) e.preventDefault();
  });
  document.addEventListener('input', function (e) {
    if (e.target.id === 'test-email') testHint();
    if (e.target.id === 'test-years') { var d = e.target.value.replace(/\D/g, ''); if (e.target.value !== d) e.target.value = d; }
  });

  /* ---- real replies ---- */
  function syncReal() {
    var t = $('#real-toggle'); if (t) { t.checked = REAL; t.setAttribute('aria-checked', REAL); }
  }
  document.addEventListener('change', function (e) {
    if (e.target.id !== 'real-toggle') return;
    var on = e.target.checked;
    if (!on) { REAL = false; realWait = null; lsSet(RK, '0'); syncReal(); toast('Scripted answers are back.'); return; }
    fetch('/log', { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
      if (typeof d.text !== 'string') throw 0;
      REAL = true; lsSet(RK, '1'); syncReal(); toast('Local agent replies are on. A reply agent must be running.');
    }).catch(function () {
      REAL = false; lsSet(RK, '0'); syncReal();
      toast('Local agent replies need the Node server. Run: node server.js');
    });
  });
  function notesFor() {
    return C.files.filter(function (f) { return f.status === 'added'; }).map(function (f) {
      var slides = (f.slides || []).map(function (n) { var s = SLIDES[n]; return s ? s.t + ': ' + s.p.join(' ') : ''; }).filter(Boolean);
      var pages = (f.pageText || []).map(function (p) { return p && p.text ? 'p.' + p.page + ': ' + p.text : ''; }).filter(Boolean);
      return { name: f.name, note: slides.concat(pages).join(' | ') };
    });
  }
  function replyFor(text, id) {
    var marker = '## ' + id + ' reply', i = text.indexOf(marker); if (i < 0) return null;
    var rest = text.slice(i + marker.length).replace(/^\n/, ''), n = rest.search(/\n## /);
    return (n < 0 ? rest : rest.slice(0, n)).trim() || null;
  }
  function matchUploadFile(name) {
    var added = C.files.filter(function (f) { return f.status === 'added'; });
    if (!name) return added.length === 1 ? added[0] : null;
    var norm = function (s) { return String(s || '').trim().toLowerCase().replace(/\.pdf$/i, ''); };
    var target = norm(name);
    var exact = added.filter(function (f) { return norm(f.name) === target; })[0];
    if (exact) return exact;
    return added.filter(function (f) { return norm(f.name).indexOf(target) >= 0 || target.indexOf(norm(f.name)) >= 0; })[0] || null;
  }
  function findPageForQuote(f, page, quote) {
    var nq = normQuote(quote);
    if (!f || !f.pageText || !f.pageText.length || nq.length < 6) return null;
    if (page >= 1) {
      var p = f.pageText.filter(function (x) { return x.page === page; })[0];
      if (p && normQuote(p.text).indexOf(nq) >= 0) return page;
    }
    for (var i = 0; i < f.pageText.length; i++) {
      if (normQuote(f.pageText[i].text).indexOf(nq) >= 0) return f.pageText[i].page;
    }
    return null;
  }
  function findBuiltinSlide(f, page, quote) {
    var slides = f && f.slides ? f.slides : [];
    if (!slides.length) return null;
    var nq = normQuote(quote);
    if (nq.length >= 6) {
      for (var i = 0; i < slides.length; i++) {
        var sl = SLIDES[slides[i]];
        if (!sl) continue;
        for (var j = 0; j < sl.p.length; j++) {
          if (normQuote(sl.p[j]).indexOf(nq) >= 0) return { slide: slides[i], p: j };
        }
        if (normQuote(sl.t + ' ' + sl.p.join(' ')).indexOf(nq) >= 0) return { slide: slides[i], p: 0 };
      }
    }
    if (page >= 1 && slides.indexOf(page) >= 0) return { slide: page, p: 0 };
    return null;
  }
  function applyRealReply(wait, rep, notes) {
    var data = parseTask(rep);
    if (data && Array.isArray(data.sentences) && data.sentences.length) {
      var sents = [], usedNames = [];
      data.sentences.forEach(function (s, idx) {
        if (!s || typeof s.text !== 'string') return;
        var text = s.text.replace(/\s+/g, ' ').trim();
        if (!text) return;
        var kind = (s.kind === 's' || s.kind === 'd' || s.kind === 'g') ? s.kind : 'g';
        var file = matchUploadFile(s.file || data.file);
        var page = +s.page || 0, quote = String(s.quote || '').trim();
        var item = null;
        if (kind !== 'g' && file) {
          if (file.kind === 'pdf') {
            var verifiedPage = findPageForQuote(file, page, quote);
            if (verifiedPage) {
              item = T(kind, 'P' + verifiedPage, idx, text, quote);
              item.fid = file.id;
            } else if (page >= 1 && (!file.pages || page <= file.pages) && (!file.pageText || !file.pageText.length)) {
              item = T(kind, 'P' + page, idx, text, quote);
              item.fid = file.id;
            }
          } else if (file.slides && file.slides.length) {
            var hit = findBuiltinSlide(file, page, quote);
            if (hit) item = T(kind, hit.slide, hit.p, text);
          }
          if (item && usedNames.indexOf(file.name) < 0) usedNames.push(file.name);
        }
        sents.push(item || T('g', null, null, text));
      });
      if (sents.length) {
        wait.text = '';
        wait.sents = sents;
        wait.real = true;
        var allNames = (notes || []).map(function (n) { return n.name; }).filter(Boolean);
        wait.note = usedNames.length
          ? 'From your slides: ' + usedNames.join(', ') + '.'
          : allNames.length ? 'Checked your slides (' + allNames.join(', ') + '). This is not in them.' : 'No slides were attached.';
        return;
      }
    }
    wait.text = rep;
    wait.real = true;
    wait.note = slideNote(rep, notes);
  }
  function realAsk(question) {
    var notes = notesFor(), ch = chat(), wait = { r: 'ai', text: 'Waiting for the reply agent…', waiting: true };
    deliver(ch, wait); realWait = wait; renderMsgs();
    var fail = function (msg) { wait.waiting = false; wait.text = msg; wait.note = 'Local agent replies are on. Switch them off in the chat header to use scripted answers.'; realWait = null; renderMsgs(); };
    fetch('/ask', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: question, context: (S.ctxs.filter(function (c) { return c.key === S.ctx; })[0] || {}).name || S.ctx, notes: notes }) })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (d) {
        (function poll() {
          if (realWait !== wait) return;
          fetch('/log', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
            var rep = replyFor(j.text || '', d.id);
            if (!rep) { setTimeout(poll, 1000); return; }
            wait.waiting = false;
            applyRealReply(wait, rep, notes);
            realWait = null; renderMsgs();
          }).catch(function () { setTimeout(poll, 1500); });
        })();
      }).catch(function () { fail('The question could not be saved. Is the Node server running?'); });
  }

  /* ---------------- uploads: any PDF, kept in this browser (IndexedDB) so it opens again after a reload ---------------- */
  var idbP = null, BURL = {};
  function idb() {
    if (!idbP) idbP = new Promise(function (res, rej) {
      var r = indexedDB.open('hifi-files', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('blobs'); };
      r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); };
    });
    return idbP;
  }
  function blobPut(k, blob) { return idb().then(function (db) { return new Promise(function (res, rej) { var tx = db.transaction('blobs', 'readwrite'); tx.objectStore('blobs').put(blob, k); tx.oncomplete = res; tx.onerror = function () { rej(tx.error); }; }); }); }
  function blobGet(k) { return idb().then(function (db) { return new Promise(function (res, rej) { var rq = db.transaction('blobs').objectStore('blobs').get(k); rq.onsuccess = function () { res(rq.result); }; rq.onerror = function () { rej(rq.error); }; }); }); }
  function pdfUrl(f) {
    if (!f.blobKey) return Promise.resolve(f.url);
    if (BURL[f.blobKey]) return Promise.resolve(BURL[f.blobKey]);
    return blobGet(f.blobKey).then(function (b) { if (!b) throw new Error('missing file'); BURL[f.blobKey] = URL.createObjectURL(b); return BURL[f.blobKey]; });
  }
  function shortName(n) { n = n.replace(/\.pdf$/i, ''); return n.length > 24 ? n.slice(0, 22) + '…' : n; }
  function knownDef(name) {
    var all = FILE_DEFS.calc.concat(FILE_DEFS.linalg, FILE_DEFS.hci); Object.keys(S.extraDefs).forEach(function (k) { all = all.concat(S.extraDefs[k]); });
    return all.filter(function (d) { return d.name === name; })[0];
  }
  function addUploads(list) {
    var files = Array.prototype.slice.call(list), refused = 0, dup = 0, added = 0, last = null;
    files.forEach(function (file) {
      if (!/\.pdf$/i.test(file.name)) { refused++; return; }
      if (C.files.some(function (f) { return f.name === file.name; })) { dup++; return; }
      var def = knownDef(file.name);
      if (def && !C.pdfDemo) { addFile(def, 'upload'); added++; return; }          /* a known lecture keeps its slides and topics */
      var f = { id: 'f' + C.nid++, defId: null, name: file.name, short: shortName(file.name), mb: (file.size / 1048576).toFixed(1), pages: null, kind: 'pdf', url: null, blobKey: 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), slides: [], topics: [], status: 'added', pct: 100 };
      blobPut(f.blobKey, file).catch(function () { toast('This browser could not keep ' + file.name + ' for later. It will open now but not after a reload.'); });
      BURL[f.blobKey] = URL.createObjectURL(file);
      C.files.push(f); last = f; added++;
      testLog('upload', { name: file.name, source: 'upload' });
      extractUpload(f, file);
    });
    if (refused) toast('Please choose a PDF.');
    else if (dup && !added) toast('That file is already in your material.');
    else if (added) toast(added === 1 ? 'File added.' : added + ' files added.');
    renderLeft();
    if (last) openFile(last.id);
  }
  document.addEventListener('change', function (e) {
    if (e.target.id !== 'file-input') return;
    addUploads(e.target.files); e.target.value = '';
  });

  /* Page text of an upload, kept on the file so a reload and Real replies can still read it. Sample lectures keep their slides and are not extracted. */
  var pdfJsP;
  function loadPdfJs() {
    if (!pdfJsP) pdfJsP = import('/vendor/pdf.min.mjs').then(function (m) {
      m.GlobalWorkerOptions.workerSrc = new URL('/vendor/pdf.worker.min.mjs', location.origin).href;
      return m;
    });
    return pdfJsP;
  }
  function pdfItemsText(items) {
    var parts = [];
    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      if (!item || typeof item.str !== 'string') continue;
      if (parts.length && parts[parts.length - 1].slice(-1) !== '\n') parts.push(' ');
      parts.push(item.str);
      if (item.hasEOL) parts.push('\n');
    }
    return parts.join('').trim();
  }
  function readPdfPages(bytes) {
    return loadPdfJs().then(function (m) {
      return m.getDocument({ data: bytes, disableWorker: true, isEvalSupported: false }).promise;
    }).then(function (doc) {
      var pages = [], n = 1;
      function next() {
        if (n > doc.numPages) return doc.destroy().then(function () { return pages; });
        var pageNo = n++;
        return doc.getPage(pageNo).then(function (page) { return page.getTextContent(); }).then(function (content) {
          pages.push({ page: pageNo, text: pdfItemsText(content.items || []) });
          return next();
        });
      }
      return next();
    });
  }
  function extractUpload(f, blob) {
    if (!blob || f.defId || f.pageText) return Promise.resolve();
    f.extracting = true;
    if (C.files.indexOf(f) >= 0) renderLeft();
    return blob.arrayBuffer().then(function (ab) { return readPdfPages(new Uint8Array(ab)); }).then(function (pages) {
      f.pageText = pages;
      f.pages = pages.length;
      f.extracting = false;
      if (C.files.indexOf(f) >= 0) renderLeft();
      offerReadySkills();
    }).catch(function () {
      f.pageText = [];
      f.extracting = false;
      if (C.files.indexOf(f) >= 0) renderLeft();
      toast('Could not read the text of ' + f.name + '.');
    });
  }
  function extractSavedUploads() {
    if (!S) return;
    offerReadySkills();
    Object.keys(S.courses).forEach(function (k) {
      S.courses[k].files.forEach(function (f) {
        if (f.defId || f.pageText || !f.blobKey) return;
        blobGet(f.blobKey).then(function (b) { if (b) extractUpload(f, b); }).catch(function () { });
      });
    });
  }
  function slideNote(rep, notes) {
    var names = (notes || []).map(function (n) { return n.name; }).filter(Boolean);
    var used = names.filter(function (n) { return rep.indexOf(n) >= 0 || rep.indexOf(n.replace(/\.pdf$/i, '')) >= 0; });
    if (used.length) return 'From your slides: ' + used.join(', ') + '.';
    if (names.length && /not in the material|not in them|do not define|do not cover|these slides do not/i.test(rep)) return 'Checked your slides (' + names.join(', ') + '). This is not in them.';
    if (names.length) return 'Checked your slides: ' + names.join(', ') + '.';
    return 'Real reply from the reply agent. No slides were attached.';
  }
  function refreshRealNotes() {
    if (!S) return;
    Object.keys(S.courses).forEach(function (k) {
      var c = S.courses[k], notes = (c.files || []).filter(function (f) { return f.status === 'added'; }).map(function (f) { return { name: f.name }; });
      (c.chats || []).forEach(function (ch) {
        (ch.msgs || []).forEach(function (m) { if (m.real && m.text && (!m.note || /not matched/.test(m.note))) m.note = slideNote(m.text, notes); });
      });
    });
  }
  function tidySkill(s) {
    s = String(s || '').replace(/\s+/g, ' ').replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9)]+$/g, '').trim();
    if (s.length < 3 || s.length > 42 || /^(page|slide|week|the|and|for)$/i.test(s)) return '';
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  function offerReadySkills() {
    if (!S) return;
    Object.keys(S.courses).forEach(function (k) {
      var c = S.courses[k], batch = [];
      (c.files || []).forEach(function (f) {
        if (f.taskOffered || f.defId || !f.pageText || !f.pageText.length) return;
        f.taskOffered = true; batch.push(f);
      });
      if (batch.length) proposeSlideOffer(c, batch);
    });
  }
  function slideFileIds(files) { return files.map(function (f) { return f.id; }).join(','); }
  function idList(ids) { return String(ids || '').split(',').filter(Boolean); }
  function skillsAlreadyOffered(ids) {
    var list = idList(ids);
    if (list.some(function (id) { var f = fileById(id); return f && f.skillsDrafted; })) return true;
    return (C.suggested || []).some(function (s) { return list.indexOf(s.fileId) >= 0; });
  }
  function filesReadyForQuestions(ids) {
    var list = idList(ids);
    if (list.some(function (id) { var f = fileById(id); return f && ((f.topics || []).length || f.skillsDrafted); })) return true;
    if ((C.suggested || []).some(function (s) { return list.indexOf(s.fileId) >= 0; })) return true;
    return !!(C.suggested || []).length;
  }
  function slideOfferActs(ids) {
    var acts = [];
    if (!skillsAlreadyOffered(ids)) acts.push({ label: 'Add skills', act: 'draftskills', arg: ids, dark: true });
    acts.push({ label: 'Make exercise questions', act: 'draftquestions', arg: ids, dark: true });
    return acts;
  }
  function proposeSlideOffer(c, files) {
    var ids = slideFileIds(files), names = files.map(function (f) { return f.name; }).join(' and ');
    var msg = { r: 'ai', offer: true, text: 'I read ' + names + '. Check the slides. I can add skills or make short-answer exercise questions from them.', acts: slideOfferActs(ids) };
    var ch = c.chats[c.chat] || c.chats[0];
    if (c === C) post(msg); else if (ch) ch.msgs.push(msg);
    if (c === C) renderLeft();
  }
  var slideWait = null;
  function parseTask(text) {
    var s = String(text || '').replace(/```json|```/g, '').trim(), i = s.indexOf('{'), j = s.lastIndexOf('}');
    if (i < 0 || j < i) return null;
    try { return JSON.parse(s.slice(i, j + 1)); } catch (e) { return null; }
  }
  function normQuote(s) { return String(s || '').replace(/\s+/g, ' ').trim().toLowerCase(); }
  function pageHasQuote(f, page, quote) {
    var nq = normQuote(quote); if (nq.length < 12) return false;
    var p = (f.pageText || []).filter(function (x) { return x.page === page; })[0];
    return !!(p && normQuote(p.text).indexOf(nq) >= 0);
  }
  function taskNotes(ids) {
    return String(ids || '').split(',').map(fileById).filter(Boolean).map(function (f) {
      var pages = (f.pageText || []).map(function (p) { return p && p.text ? 'p.' + p.page + ': ' + p.text : ''; }).filter(Boolean);
      return { name: f.name, note: pages.join(' | ') };
    });
  }
  function acceptedSkillNames(ids) {
    var names = [];
    String(ids || '').split(',').forEach(function (id) {
      var f = fileById(id); if (!f) return;
      (f.topics || []).forEach(function (tid) {
        var t = C.topics.filter(function (x) { return x.id === tid; })[0];
        if (t && names.indexOf(t.name) < 0) names.push(t.name);
      });
      (C.suggested || []).forEach(function (s) { if (s.fileId === id && names.indexOf(s.name) < 0) names.push(s.name); });
    });
    if (!names.length) (C.suggested || []).forEach(function (s) { if (names.indexOf(s.name) < 0) names.push(s.name); });
    return names;
  }
  function askSlideTask(kind, ids) {
    if (slideWait) return;
    var notes = taskNotes(ids);
    if (!notes.length) { toast('Those slides are not ready yet.'); return; }
    var skills = acceptedSkillNames(ids);
    var task = kind === 'skills'
      ? 'List exactly 3 skills these slides teach. A skill is a concept a student could practice. Not an author, a date, the course title, or a file name.'
      : 'Write 3 short-answer exercise questions, one for each of these skills: ' + skills.join(', ') + '. Each question needs 3 or 4 alternatives a student can copy, and exactly one of them is correct. Copy each quote from the named page.';
    var wait = { r: 'ai', text: kind === 'skills' ? 'Reading the slides for skills…' : 'Reading the slides for exercise questions…', waiting: true };
    deliver(chat(), wait); slideWait = wait; renderMsgs();
    var fail = function (msg) { wait.waiting = false; wait.text = msg; slideWait = null; renderMsgs(); };
    fetch('/ask', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: kind, question: task, context: (S.ctxs.filter(function (c) { return c.key === S.ctx; })[0] || {}).name || S.ctx, notes: notes }) })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (d) {
        (function poll() {
          if (slideWait !== wait) return;
          fetch('/log', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
            var rep = replyFor(j.text || '', d.id);
            if (!rep) { setTimeout(poll, 1000); return; }
            slideWait = null; wait.waiting = false;
            if (kind === 'skills') applySkillDraft(wait, ids, rep); else applyQuestionDraft(wait, ids, rep);
          }).catch(function () { setTimeout(poll, 1500); });
        })();
      }).catch(function () { fail('The slides could not be sent. Is the Node server running?'); });
  }
  function applySkillDraft(wait, ids, rep) {
    var data = parseTask(rep), names = data && Array.isArray(data.skills) ? data.skills : [];
    var fileId = String(ids).split(',')[0];
    var clean = [];
    names.forEach(function (n) {
      n = tidySkill(n);
      if (!n || clean.some(function (x) { return x.toLowerCase() === n.toLowerCase(); })) return;
      if ((C.topics || []).some(function (t) { return t.name.toLowerCase() === n.toLowerCase(); })) return;
      clean.push(n);
    });
    clean = clean.slice(0, 3);
    if (!clean.length) { wait.text = 'I could not pick skills from these slides. Add the ones you want under Skills.'; wait.acts = null; renderMsgs(); return; }
    idList(ids).forEach(function (id) { var f = fileById(id); if (f) f.skillsDrafted = true; });
    C.suggested = clean.map(function (name) { return { name: name, fileId: fileId }; });
    wait.text = 'I suggest these skills: ' + clean.join(', ') + '. Add the ones you want, then make exercise questions.';
    wait.offer = true; wait.acts = slideOfferActs(ids);
    chat().msgs.forEach(function (m) {
      if (!m.offer || !m.acts) return;
      var arg = (m.acts.filter(function (a) { return a.arg; })[0] || {}).arg;
      if (arg && idList(ids).some(function (id) { return idList(arg).indexOf(id) >= 0; })) m.acts = slideOfferActs(arg);
    });
    renderLeft(); renderMsgs();
  }
  function applyQuestionDraft(wait, ids, rep) {
    var data = parseTask(rep), raw = data && Array.isArray(data.questions) ? data.questions : [], files = String(ids).split(',').map(fileById).filter(Boolean);
    if (!C.pendingQ) C.pendingQ = {};
    var kept = 0;
    raw.forEach(function (q) {
      if (!q || typeof q.q !== 'string') return;
      var skillName = String(q.skill || '').trim();
      var skill = C.topics.filter(function (t) { return t.name.toLowerCase() === skillName.toLowerCase(); })[0];
      var suggested = (C.suggested || []).some(function (s) { return s.name.toLowerCase() === skillName.toLowerCase(); });
      if (!skill && !suggested) return;
      var page = +q.page, quote = String(q.quote || ''), file = null;
      files.forEach(function (f) { if (!file && pageHasQuote(f, page, quote)) file = f; });
      if (!file) return;
      var answers = (Array.isArray(q.answers) ? q.answers : [q.answers]).map(function (a) { return String(a || '').replace(/\s+/g, ' ').trim(); }).filter(Boolean);
      var choices = (Array.isArray(q.choices) ? q.choices : []).map(function (a) { return String(a || '').replace(/\s+/g, ' ').trim(); }).filter(Boolean).slice(0, 4);
      var tags = (Array.isArray(q.tags) ? q.tags : []).map(function (t) { return String(t || '').trim().toLowerCase(); }).filter(function (t) { return /^[a-z0-9][a-z0-9 -]{1,24}$/.test(t); }).slice(0, 4);
      if (answers.length && choices.indexOf(answers[0]) < 0) choices.unshift(answers[0]);
      choices = choices.filter(function (c, i) { return choices.indexOf(c) === i; }).slice(0, 4);
      if (!answers.length || choices.length < 2 || tags.length < 2) return;
      var id = 'pq' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
      var stem = q.q.replace(/\s+/g, ' ').trim();
      C.pendingQ[id] = { skill: skill ? skill.name : skillName, topicId: skill ? skill.id : '', fileId: file.id, q: stem, choices: choices, answers: answers, hint: String(q.hint || '').trim(), sol: String(q.sol || '').trim(), d: Math.max(1, Math.min(10, +q.d || 4)), tags: tags };
      kept++;
    });
    if (!kept) { wait.text = 'I could not keep a question. Each one needs a quote copied from its page.'; wait.acts = null; renderMsgs(); return; }
    wait.review = true; wait.offer = true;
    wait.text = 'These questions are ready. Accept the ones to keep. You can open Exercise mode later.';
    wait.acts = reviewQuestionActs();
    renderMsgs();
  }
  function reviewQuestionActs() {
    return Object.keys(C.pendingQ || {}).map(function (id) {
      var q = C.pendingQ[id];
      return [{ label: 'Accept ' + q.skill, act: 'takeq', arg: id, dark: true }, { label: 'Dismiss ' + q.skill, act: 'dropq', arg: id }];
    }).reduce(function (a, b) { return a.concat(b); }, []);
  }
  function touchQuestionReview() {
    var m = null; chat().msgs.forEach(function (x) { if (x.review) m = x; });
    if (!m) return;
    var left = Object.keys(C.pendingQ || {});
    if (!left.length) { m.text = 'Those questions are settled.'; m.review = false; m.offer = false; m.acts = null; }
    else m.acts = reviewQuestionActs();
    renderMsgs();
  }
  function takeQuestion(id) {
    var q = C.pendingQ && C.pendingQ[id]; if (!q) return;
    var topicId = q.topicId;
    if (!topicId) { addNamedSkill(q.fileId, q.skill); var t = C.topics.filter(function (x) { return x.name.toLowerCase() === q.skill.toLowerCase(); })[0]; topicId = t && t.id; }
    if (!topicId) return;
    if (!C.exercises) C.exercises = [];
    C.exercises.push({ id: 'ux' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), topic: topicId, d: q.d, min: 1, src: 'up', el: q.tags, q: q.q, choices: q.choices || [], answers: q.answers, hint: q.hint, sol: q.sol, kind: 'text' });
    delete C.pendingQ[id];
    toast('Questions added to the exercise section.');
    touchQuestionReview();
  }
  function dropQuestion(id) {
    if (C.pendingQ) delete C.pendingQ[id];
    touchQuestionReview();
  }
  function addNamedSkill(fileId, name) {
    name = String(name || '').trim(); if (!name) return false;
    var known = C.topics.some(function (t) { return t.name.toLowerCase() === name.toLowerCase(); });
    if (!known) {
      var id = 'sk' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
      C.topics.push({ id: id, name: name, slide: null });
      var f = fileById(fileId); if (f) { f.topics = f.topics || []; if (f.topics.indexOf(id) < 0) f.topics.push(id); }
      if (S.test && C.ratings[id] == null) { C.ratings[id] = 0; C.start[id] = 0; }
    }
    if (C.suggested) C.suggested = C.suggested.filter(function (s) { return s.name.toLowerCase() !== name.toLowerCase(); });
    return !known;
  }
