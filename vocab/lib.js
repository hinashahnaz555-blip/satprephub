/* VocabVault add-on: SAT Core words, Shakespeare words, Learning Path, Word Parts.
   It only ADDS things. Nothing in index.html is removed or replaced.
   Data files: lib/core.json, lib/shakespeare.json, lib/parts.json (loaded when needed, never stored in your saved data).
   Only a small progress map (appData.libProg) is saved with your notes. */
(function () {
  'use strict';
  var LIB = { core: null, shake: null, parts: null, more: null };
  var FILES = { core: 'lib/core.json', shake: 'lib/shakespeare.json', parts: 'lib/parts.json', more: 'lib/more.json' };
  var loading = {};
  function esc(s) { return (typeof escapeHtml === 'function') ? escapeHtml(String(s == null ? '' : s)) : String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function $(id) { return document.getElementById(id); }
  function prog() {
    if (!appData.libProg || typeof appData.libProg !== 'object') appData.libProg = {};
    var p = appData.libProg;
    if (!p.words) p.words = {}; if (!p.sets) p.sets = {}; if (!p.parts) p.parts = {};
    return p;
  }
  function load(key, cb) {
    if (LIB[key]) { cb && cb(LIB[key]); return; }
    if (loading[key]) { loading[key].push(cb); return; }
    loading[key] = [cb];
    fetch(FILES[key]).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) {
      LIB[key] = d; var q = loading[key]; loading[key] = null; q.forEach(function (f) { f && f(d); });
    }).catch(function (e) {
      var q = loading[key]; loading[key] = null; LIB[key] = null;
      var m = 'Could not load ' + FILES[key] + '. Check that the folder "vocab/lib" was uploaded to GitHub.';
      if (typeof showToast === 'function') showToast(m); console.error(m, e);
    });
  }
  function nbIndex(w) { var l = String(w).toLowerCase(); for (var i = 0; i < appData.notebook.length; i++) if (String(appData.notebook[i].word).toLowerCase() === l) return i; return -1; }
  function status(w) {
    var i = nbIndex(w);
    if (i >= 0) return appData.notebook[i].learned ? 'learned' : 'notebook';
    var p = prog().words[w.toLowerCase()];
    return p === 'known' ? 'known' : 'new';
  }
  var STAT_LABEL = { new: 'New', notebook: 'In notebook', learned: 'Learned', known: 'I know it', researched: 'Researched' };
  function inResearch(w) { var l = String(w).toLowerCase(); for (var i = 0; i < appData.researchLibrary.length; i++) if (String(appData.researchLibrary[i].word).toLowerCase() === l) return appData.researchLibrary[i]; return null; }
  function mstatus(w) { var s = status(w); if (s === 'new' && inResearch(w)) return 'researched'; return s; }

  /* ---------- styles ---------- */
  var css = '' +
    '.lb-tabs{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 16px}' +
    '.lb-tab{border:1px solid var(--border-color,#bbb);background:transparent;color:var(--text-main,inherit);padding:8px 14px;border-radius:999px;cursor:pointer;font-weight:600;font-size:.88rem}' +
    '.lb-tab.on{background:var(--accent-primary);color:#fff;border-color:var(--accent-primary)}' +
    '.lb-bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px}' +
    '.lb-bar .input-text{max-width:340px}' +
    '.lb-chip{border:1px solid var(--border-color,#bbb);background:transparent;color:var(--text-main,inherit);padding:5px 11px;border-radius:999px;cursor:pointer;font-size:.8rem}' +
    '.lb-chip.on{background:var(--accent-primary);color:#fff;border-color:var(--accent-primary)}' +
    '.lb-st{display:inline-block;font-size:.72rem;font-weight:700;padding:2px 9px;border-radius:999px;border:1px solid currentColor;margin-left:8px;vertical-align:middle}' +
    '.lb-st.new{color:var(--text-muted)}.lb-st.notebook{color:var(--accent-primary)}.lb-st.learned,.lb-st.known{color:var(--accent-green)}' +
    '.lb-lv{display:inline-block;font-size:.66rem;font-weight:700;text-transform:uppercase;letter-spacing:.05em;padding:1px 7px;border-radius:5px;margin-right:7px;color:#fff;vertical-align:middle}' +
    '.lb-lv.easy{background:#2f7d4a}.lb-lv.medium{background:#b9770e}.lb-lv.hard{background:#a03030}' +
    '.lb-ex{margin-top:8px;font-size:.9rem}.lb-ex summary{cursor:pointer;color:var(--accent-primary);font-weight:600}' +
    '.lb-ex div{margin:6px 0;line-height:1.5}' +
    '.lb-note{margin-top:8px;padding:8px 11px;border-left:3px solid var(--accent-primary);background:rgba(127,127,127,.09);font-size:.86rem;line-height:1.5}' +
    '.lb-ref{font-size:.78rem;color:var(--text-muted);margin-top:4px}' +
    '.lb-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px}' +
    '.lb-set{border:1px solid var(--border-color,#bbb);border-radius:10px;padding:12px;background:var(--surface-card)}' +
    '.lb-meter{height:7px;border-radius:6px;background:rgba(127,127,127,.25);overflow:hidden;margin:8px 0}' +
    '.lb-meter i{display:block;height:100%;background:var(--accent-green)}' +
    '.lb-meter.two{position:relative}.lb-meter.two i{position:absolute;left:0;top:0}' +
    '.lb-opt{display:block;width:100%;text-align:left;margin:7px 0;padding:10px 12px;border:1px solid var(--border-color,#bbb);border-radius:9px;background:var(--surface-card);color:var(--text-main,inherit);cursor:pointer;font-size:.95rem}' +
    '.lb-opt:hover{border-color:var(--accent-primary)}' +
    '.lb-opt.ok{border-color:var(--accent-green);background:rgba(40,160,80,.15)}.lb-opt.bad{border-color:var(--accent-red);background:rgba(200,50,50,.13)}' +
    '.lb-big{font-family:var(--font-display);font-size:2rem;text-transform:uppercase;margin:6px 0}' +
    '.lb-part{border:1px solid var(--border-color,#bbb);border-radius:10px;padding:12px 14px;margin-bottom:10px;background:var(--surface-card)}' +
    '.lb-part h4{margin:0 0 3px;font-size:1.15rem}.lb-part .mn{font-size:.95rem}' +
    '.lb-part ul{margin:6px 0 0;padding-left:18px;font-size:.88rem;line-height:1.6;color:var(--text-muted)}' +
    '.lb-part ul b{color:var(--text-main,inherit)}' +
    '.lb-sticky{font-size:.82rem;color:var(--text-muted)}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- sidebar links + views ---------- */
  function addNav() {
    var li = document.querySelector('.nav-link[data-nav="research"]');
    if (!li || document.querySelector('.nav-link[data-nav="path"]')) return;
    var ul = li.parentNode.parentNode;
    function mk(id, label) {
      var l = document.createElement('li');
      l.innerHTML = '<div class="nav-link" data-nav="' + id + '" onclick="switchView(\'' + id + '\')">' + label + '</div>';
      return l;
    }
    var after = li.parentNode;
    var a = mk('path', 'Learning Path <span id="lb-path-badge" class="nav-badge">0</span>');
    var b = mk('parts', 'Roots, Prefixes &amp; Suffixes');
    ul.insertBefore(a, after.nextSibling); ul.insertBefore(b, a.nextSibling);
    var host = $('view-research').parentNode;
    var v1 = document.createElement('div'); v1.id = 'view-path'; v1.className = 'view-section';
    var v2 = document.createElement('div'); v2.id = 'view-parts'; v2.className = 'view-section';
    host.insertBefore(v1, $('view-flashcards')); host.insertBefore(v2, $('view-flashcards'));
  }

  /* ---------- Back-page Research tabs ---------- */
  var tab = 'mine';
  var F = { core: { q: '', st: 'all', n: 30 }, shake: { q: '', st: 'all', n: 60, grp: 'all' }, more: { q: '', st: 'all', n: 60 } };
  var batch = { on: false, stop: false, msg: '' };
  function addResearchTabs() {
    var c = $('research-library-container');
    if (!c || $('lb-tabs')) return;
    var wrap = document.createElement('div');
    wrap.id = 'lb-tabs'; wrap.className = 'lb-tabs';
    wrap.innerHTML = '<button class="lb-tab on" data-t="mine">My lookups</button>' +
      '<button class="lb-tab" data-t="core">Priority: SAT Core</button>' +
      '<button class="lb-tab" data-t="shake">Shakespeare words</button>' +
      '<button class="lb-tab" data-t="more">More words (later)</button>';
    c.parentNode.insertBefore(wrap, c);
    var lc = document.createElement('div'); lc.id = 'lb-container'; lc.style.display = 'none';
    c.parentNode.insertBefore(lc, c.nextSibling);
    wrap.addEventListener('click', function (e) {
      var b = e.target.closest('.lb-tab'); if (!b) return;
      tab = b.getAttribute('data-t'); renderTabs();
    });
    lc.addEventListener('click', libClick); lc.addEventListener('input', libInput);
  }
  function renderTabs() {
    var wrap = $('lb-tabs'); if (!wrap) return;
    [].forEach.call(wrap.querySelectorAll('.lb-tab'), function (b) { b.classList.toggle('on', b.getAttribute('data-t') === tab); });
    $('research-library-container').style.display = tab === 'mine' ? '' : 'none';
    $('lb-container').style.display = tab === 'mine' ? 'none' : '';
    if (tab !== 'mine') { load(tab, function () { renderLib(); }); renderLib(); }
  }
  function matches(w, q) {
    if (!q) return true; q = q.toLowerCase();
    var hay = [w.word, (w.englishMeanings || []).join(' '), (w.synonyms || []).join(' '), (w.urduMeanings || []).join(' ')].join(' ').toLowerCase();
    return hay.indexOf(q) >= 0;
  }
  function renderLib() {
    var box = $('lb-container'); if (!box || tab === 'mine') return;
    var data = LIB[tab];
    if (!data) { box.innerHTML = '<p class="lb-sticky">Loading words...</p>'; return; }
    if (tab === 'more') return renderMore(box, data);
    var f = F[tab], rows = [];
    data.forEach(function (w, i) { if (matches(w, f.q) && (f.st === 'all' || status(w.word) === f.st || (f.st === 'todo' && (status(w.word) === 'new'))) && (tab !== 'shake' || f.grp === 'all' || w.group === f.grp)) rows.push(i); });
    var cnt = { all: data.length, new: 0, notebook: 0, learned: 0 };
    data.forEach(function (w) { var s = status(w.word); if (s === 'known') s = 'learned'; cnt[s] = (cnt[s] || 0) + 1; });
    var h = '';
    if (tab === 'core') h += '<p class="lb-sticky" style="margin:0 0 12px">The most important words: the ones that show up most across your 12 study files, plus all of your own list, plus the next most common ones. Already researched: meanings, Urdu, synonyms, antonyms and 5 examples from easy to hard. Tick what you want, then press <b>+ Select for Notebook</b>.</p>';
    else h += '<p class="lb-sticky" style="margin:0 0 12px">Words from Shakespeare\'s sonnets and poems. Group A = old words (thou, wherefore). Group B = words whose meaning has changed (fair, still) which are SAT &quot;as used in the text&quot; traps. Group C = real SAT-level words used in the poems.</p>';
    h += '<div class="lb-bar"><input type="search" class="input-text" id="lb-q" placeholder="Search word, meaning or Urdu..." value="' + esc(f.q) + '" autocomplete="off">';
    [['all', 'All (' + cnt.all + ')'], ['new', 'New (' + (cnt.new || 0) + ')'], ['notebook', 'In notebook (' + (cnt.notebook || 0) + ')'], ['learned', 'Learned (' + (cnt.learned || 0) + ')']].forEach(function (c) {
      h += '<button class="lb-chip ' + (f.st === c[0] ? 'on' : '') + '" data-st="' + c[0] + '">' + c[1] + '</button>';
    });
    h += '</div>';
    if (tab === 'shake') {
      h += '<div class="lb-bar">';
      ['all', 'A: Old words', 'B: Old meaning is different', 'C: SAT-level words'].forEach(function (g) {
        h += '<button class="lb-chip ' + (f.grp === g ? 'on' : '') + '" data-grp="' + esc(g) + '">' + (g === 'all' ? 'All groups' : esc(g)) + '</button>';
      });
      h += '</div>';
    }
    h += '<p class="lb-sticky">Showing ' + Math.min(rows.length, f.n) + ' of ' + rows.length + '</p>';
    rows.slice(0, f.n).forEach(function (i) { h += card(data[i], i); });
    if (rows.length > f.n) h += '<div style="text-align:center;margin:12px"><button class="btn btn-secondary" data-more="1">Show 30 more</button></div>';
    if (!rows.length) h += '<p style="color:var(--text-muted);font-style:italic">No words match.</p>';
    box.innerHTML = h;
  }

  function renderMore(box, data) {
    var f = F.more, rows = [], cnt = { all: data.length, new: 0, researched: 0, notebook: 0, learned: 0 };
    data.forEach(function (x, i) {
      var st = mstatus(x.w), k = st === 'known' ? 'learned' : st; cnt[k] = (cnt[k] || 0) + 1;
      var okq = !f.q || x.w.indexOf(f.q.toLowerCase()) >= 0;
      var oks = f.st === 'all' || f.st === k;
      if (okq && oks) rows.push(i);
    });
    var h = '<p class="lb-sticky" style="margin:0 0 12px">All the other words found in your files (' + data.length + '), including the whole 5000 list. Start with the <b>Priority</b> tab first and do these later. Use <b>Next 100 / Next 500</b> to research the most important ones in order (keep this page open; press Stop any time, it never saves a word twice), or press <b>Research</b> on one word. The full card (meanings, Urdu, synonyms, antonyms, easy-to-hard examples) is saved to <b>My lookups</b> automatically. A word is never saved twice.</p>' +
      '<div class="lb-bar"><input type="search" class="input-text" id="lb-q" placeholder="Search a word..." value="' + esc(f.q) + '" autocomplete="off">';
    [['all', 'All (' + cnt.all + ')'], ['new', 'New (' + cnt.new + ')'], ['researched', 'Researched (' + cnt.researched + ')'], ['notebook', 'In notebook (' + cnt.notebook + ')'], ['learned', 'Learned (' + cnt.learned + ')']].forEach(function (c) {
      h += '<button class="lb-chip ' + (f.st === c[0] ? 'on' : '') + '" data-st="' + c[0] + '">' + c[1] + '</button>';
    });
    h += '</div><div class="lb-bar">' + (batch.on ? '<button class="btn" data-bstop="1">Stop</button>' : '<button class="btn" data-bgo="10">Research the next 10 new words</button><button class="btn btn-secondary" data-bgo="30">Next 30</button><button class="btn btn-secondary" data-bgo="100">Next 100</button><button class="btn btn-secondary" data-bgo="500">Next 500</button>') +
      '<span class="lb-sticky">' + esc(batch.msg) + '</span></div><p class="lb-sticky">Showing ' + Math.min(rows.length, f.n) + ' of ' + rows.length + ' (words in more of your files come first, easy words last)</p>';
    rows.slice(0, f.n).forEach(function (i) {
      var x = data[i], st = mstatus(x.w), r = inResearch(x.w);
      h += '<div class="card" style="margin-bottom:10px;background-color:var(--surface-card);padding:12px 16px"><div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">' +
        '<div><b style="font-family:var(--font-display);font-size:1.15rem;text-transform:uppercase">' + esc(x.w) + '</b> <button type="button" class="speak-btn" data-say="' + esc(x.w) + '" aria-label="Hear pronunciation">&#128266;</button><span class="lb-st ' + (st === 'researched' ? 'notebook' : st) + '">' + STAT_LABEL[st] + '</span>' +
        (x.p ? '<span class="pos-badge" style="margin-left:8px">' + esc(x.p) + '</span>' : '') + (x.e ? '<span class="lb-st new">easy</span>' : '') + (x.d ? '<div style="font-size:.9rem;margin-top:4px"><b>Short meaning (5000 list):</b> ' + esc(x.d) + '</div>' : '') + '<div class="lb-sticky">In ' + x.n + ' file' + (x.n > 1 ? 's' : '') + ': ' + esc(x.s.join(', ')) + '</div></div><div style="display:flex;gap:8px;flex-wrap:wrap">' +
        (r ? '<button class="btn btn-secondary" style="padding:6px 12px;font-size:.82rem" data-madd="' + i + '">+ Select for Notebook</button>' : (st === 'notebook' || st === 'learned' ? '' : '<button class="btn btn-secondary" style="padding:6px 12px;font-size:.82rem" data-mres="' + i + '">Research</button>')) +
        '</div></div>' + (r ? '<div class="lb-sticky" style="margin:-4px 0 10px 6px">Already saved in My lookups (Back-page Research).</div>' : '') + '</div>';
    });
    if (rows.length > f.n) h += '<div style="text-align:center;margin:12px"><button class="btn btn-secondary" data-more="1">Show 60 more</button></div>';
    box.innerHTML = h;
  }
  function researchOne(word) {
    if (inResearch(word)) return Promise.resolve('have');
    return callAI({ task: 'lookup', word: word }).then(function (res) {
      var parsed = res.data;
      if (inResearch(parsed.word) || inResearch(word)) return 'have';
      appData.researchLibrary.unshift(parsed); saveStorage(); return 'ok';
    });
  }
  function runBatch(n) {
    var data = LIB.more; if (!data || batch.on) return;
    var todo = data.filter(function (x) { return mstatus(x.w) === 'new'; }).slice(0, n).map(function (x) { return x.w; });
    if (!todo.length) { batch.msg = 'No new words left.'; renderLib(); return; }
    batch.on = true; batch.stop = false; var done = 0, failed = 0;
    (function next() {
      if (batch.stop || !todo.length) { batch.on = false; batch.msg = 'Done: ' + done + ' researched' + (failed ? ', ' + failed + ' failed (try again later)' : '') + '.'; saveStorage(); return; }
      var w = todo.shift(); batch.msg = 'Researching "' + w + '"... (' + done + ' done)'; if (tab === 'more') renderLib();
      researchOne(w).then(function () { done++; }).catch(function (e) { failed++; if (failed >= 3) { batch.stop = true; showToast('Stopping: ' + (e && e.message ? e.message : 'AI error')); } }).then(function () { setTimeout(next, 400); });
    })();
  }
  function card(w, i) {
    var s = status(w.word);
    var h = '<div class="card" style="margin-bottom:18px;background-color:var(--surface-card)">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">' +
      '<h3 style="font-family:var(--font-display);font-size:1.35rem;text-transform:uppercase">' + esc(w.word) +
      ' <button type="button" class="speak-btn" data-say="' + esc(w.word.split(' / ')[0]) + '" title="Hear pronunciation" aria-label="Hear pronunciation">&#128266;</button> ' +
      '<span class="pos-badge" style="margin-left:8px">' + esc(w.pos) + '</span><span class="lb-st ' + s + '">' + STAT_LABEL[s] + '</span>' + (tab === 'core' ? '<span class="lb-st notebook" title="In many of your files">Priority</span>' : '') + '</h3>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<button class="btn btn-secondary" style="padding:6px 12px;font-size:.82rem" data-add="' + i + '">+ Select for Notebook</button>' +
      (s === 'notebook' || s === 'learned' ? '<button class="btn btn-secondary" style="padding:6px 12px;font-size:.82rem" data-learn="' + i + '">' + (s === 'learned' ? 'Back to learning' : 'Mark learned &#10003;') + '</button>' :
        '<button class="btn btn-secondary" style="padding:6px 12px;font-size:.82rem" data-known="' + i + '">' + (s === 'known' ? 'Not known' : 'I already know it') + '</button>') +
      '</div></div>' +
      '<div style="margin-top:10px;font-size:.94rem"><strong>English:</strong> ' + (w.englishMeanings || []).map(esc).join('; ') + '</div>' +
      '<div style="margin-top:6px" class="urdu-text">' + (w.urduMeanings || []).map(esc).join(' \u060C ') + '</div>' +
      '<div style="margin-top:8px;font-size:.88rem;color:var(--text-muted)"><strong>Synonyms:</strong> ' + (w.synonyms || []).map(esc).join(', ') + ' &nbsp;|&nbsp; <strong>Antonyms:</strong> ' + (w.antonyms || []).map(esc).join(', ') + '</div>';
    if (w.note) h += '<div class="lb-note"><b>SAT note:</b> ' + esc(w.note) + '</div>' + (w.ref ? '<div class="lb-ref">Found in: ' + esc(w.ref) + ' &middot; ' + esc(w.group) + '</div>' : '');
    h += '<details class="lb-ex"><summary>Examples: easy &rarr; hard (' + (w.examples || []).length + ')</summary>' +
      (w.examples || []).map(function (e) { return '<div><span class="lb-lv ' + (e.level || 'easy') + '">' + (e.level || 'easy') + '</span>' + esc(e.en) + '</div>'; }).join('') + '</details></div>';
    return h;
  }
  function libInput(e) {
    if (e.target.id === 'lb-q') { var f = F[tab]; f.q = e.target.value; f.n = tab === 'core' ? 30 : 60; var pos = e.target.selectionStart; renderLib(); var q = $('lb-q'); if (q) { q.focus(); try { q.setSelectionRange(pos, pos); } catch (x) { } } }
  }
  function libClick(e) {
    var t = e.target.closest('button'); if (!t) return;
    var f = F[tab], data = LIB[tab];
    if (t.hasAttribute('data-st')) { f.st = t.getAttribute('data-st'); renderLib(); return; }
    if (t.hasAttribute('data-grp')) { f.grp = t.getAttribute('data-grp'); renderLib(); return; }
    if (t.hasAttribute('data-more')) { f.n += (tab === 'more' ? 60 : 30); renderLib(); return; }
    if (t.hasAttribute('data-bgo')) { runBatch(+t.getAttribute('data-bgo')); return; }
    if (t.hasAttribute('data-bstop')) { batch.stop = true; return; }
    if (t.hasAttribute('data-madd')) { var rr = inResearch(data[+t.getAttribute('data-madd')].w); if (rr) openSelectionModal(rr); return; }
    if (t.hasAttribute('data-mres')) {
      var mw = data[+t.getAttribute('data-mres')].w; t.disabled = true; t.textContent = 'Researching...';
      researchOne(mw).then(function (r) { showToast(r === 'have' ? '"' + mw + '" is already in your Back-page Research.' : '"' + mw + '" saved to My lookups.'); }).catch(function (e) { showToast('Lookup notice: ' + (e && e.message ? e.message : 'failed')); renderLib(); });
      return;
    }
    var i;
    if (t.hasAttribute('data-add')) { i = +t.getAttribute('data-add'); openSelectionModal(data[i]); return; }
    if (t.hasAttribute('data-learn')) { i = nbIndex(data[+t.getAttribute('data-learn')].word); if (i >= 0) toggleLearned(i); return; }
    if (t.hasAttribute('data-known')) {
      var w = data[+t.getAttribute('data-known')].word.toLowerCase(), p = prog();
      if (p.words[w] === 'known') delete p.words[w]; else p.words[w] = 'known';
      saveStorage(); return;
    }
  }

  /* ---------- modal: level badges + select all ---------- */
  function wrapModal() {
    var orig = window.openSelectionModal;
    if (typeof orig !== 'function' || orig.__lb) return;
    var w = function (wordObj) {
      orig.apply(this, arguments);
      try {
        var res = (wordObj || currentActiveResearch); if (!res) return;
        var list = $('modal-options-list');
        [].forEach.call(list.querySelectorAll('.sel-item[data-type="example"]'), function (cb) {
          var ex = res.examples[+cb.getAttribute('data-index')];
          var cell = cb.parentNode.querySelector('div > div');
          if (ex && ex.level && cell && !cell.querySelector('.lb-lv')) cell.insertAdjacentHTML('afterbegin', '<span class="lb-lv ' + ex.level + '">' + ex.level + '</span>');
        });
        var lab = list.querySelector('.modal-section-label');
        if (lab && /Example Sentences/.test(lab.textContent) && (res.examples || []).some(function (x) { return x.level; })) lab.textContent = '1. Example Sentences (easy to hard):';
        if (!list.querySelector('#lb-all')) list.insertAdjacentHTML('afterbegin', '<div style="margin-bottom:10px"><button type="button" id="lb-all" class="btn btn-secondary" style="padding:5px 12px;font-size:.8rem">Tick everything</button></div>');
        $('lb-all').onclick = function () { [].forEach.call(list.querySelectorAll('.sel-item'), function (c) { c.checked = true; }); };
      } catch (x) { console.error(x); }
    };
    w.__lb = true; window.openSelectionModal = w;
  }

  /* ---------- Learning Path ---------- */
  var P = { pack: 'core', size: (function () { try { var v = +localStorage.getItem('sathub_lpsize'); return [5, 10, 15, 20].indexOf(v) >= 0 ? v : 20; } catch (e) { return 20; } })(), screen: 'list', set: null, words: [], step: 0, qs: [], qi: 0, score: 0, wrong: [], flip: false, answered: false };
  function packData() { return LIB[P.pack]; }
  function setsOf(pack) {
    var d = LIB[pack]; if (!d) return [];
    var out = [], n = P.size;
    for (var i = 0; i < d.length; i += n) out.push({ id: pack + ':' + n + ':' + (i / n), from: i, words: d.slice(i, i + n) });
    return out;
  }
  function setStats(s) {
    var inNb = 0, learned = 0;
    s.words.forEach(function (w) { var x = status(w.word); if (x === 'notebook' || x === 'learned') inNb++; if (x === 'learned') learned++; });
    return { inNb: inNb, learned: learned, total: s.words.length };
  }
  function renderPath() {
    var box = $('view-path'); if (!box) return;
    if (P.screen !== 'list') return; /* never redraw in the middle of study or quiz */
    var d = LIB[P.pack];
    var h = '<div class="card"><h2 class="card-title">Learning Path</h2>' +
      '<p style="color:var(--text-muted);margin-bottom:10px">One set a day. <b>1) Study</b> the words &rarr; <b>2) Quiz</b> &rarr; <b>3) Add them to My Notebook</b> &rarr; <b>4) In My Notebook, press Mark learned</b> only when you really remember a word. Wrong answers come back in the Revision schedule.</p>' +
      '<details class="lb-how" style="margin-bottom:12px"><summary style="cursor:pointer;font-weight:700">How the sets are ordered and how to remember the words</summary>' +
      '<div class="lb-note" style="margin-top:8px"><b>Order:</b> the sets follow one fixed list. Set 1 is words 1 to ' + P.size + ', Set 2 is the next ' + P.size + ', and so on. The order never changes, so a set always has the same words. The first 400 words of SAT Core are the priority SAT words; the sets after them add more SAT words.<br><br>' +
      '<b>What the numbers mean:</b> &quot;In notebook&quot; = words from this set that you sent to My Notebook. &quot;Learned&quot; = words that you marked Learned in My Notebook. A word can only be learned after it is in your notebook, so learned is never more than in notebook.<br><br>' +
      '<b>How to remember (daily plan):</b> (1) Pick Set N and press Start. Say the meaning in your head before you press Show meaning. (2) Take the quiz. 80% passes the set. (3) Press Add all to My Notebook. (4) Next day, open Dashboard: <i>Revision due today</i> shows the words again after 1, 3, 7, 14 and 30 days. (5) When you can say the meaning and use the word in a sentence without looking, open My Notebook and press <b>Mark learned</b>. Words you have not marked keep coming back.</div></details>' +
      '<div class="lb-bar"><button class="lb-chip ' + (P.pack === 'core' ? 'on' : '') + '" data-pack="core">SAT Core</button><button class="lb-chip ' + (P.pack === 'shake' ? 'on' : '') + '" data-pack="shake">Shakespeare</button>' +
      '<span class="lb-sticky" style="margin-left:10px">Words per set:</span>' + [5, 10, 15, 20].map(function (n) { return '<button class="lb-chip ' + (P.size === n ? 'on' : '') + '" data-size="' + n + '">' + n + '</button>'; }).join('') + '</div>';
    if (!d) { h += '<p class="lb-sticky">Loading words...</p></div>'; box.innerHTML = h; load(P.pack, renderPath); return; }
    var sets = setsOf(P.pack), nextFound = false, doneSets = 0;
    h += '<div class="lb-grid">';
    sets.forEach(function (s, k) {
      var x = setStats(s), best = prog().sets[s.id];
      var done = best && best.pass; if (done) doneSets++;
      var isNext = !nextFound && !done; if (isNext) nextFound = true;
      h += '<div class="lb-set" style="' + (isNext ? 'border-color:var(--accent-primary);box-shadow:0 0 0 2px var(--accent-primary) inset' : '') + '">' +
        '<b>Set ' + (k + 1) + '</b> ' + (done ? '<span class="lb-st learned">Passed ' + best.pct + '%</span>' : (isNext ? '<span class="lb-st notebook">Next</span>' : '')) +
        '<div class="lb-sticky" style="margin-top:4px">' + esc(s.words.slice(0, 3).map(function (w) { return w.word.split(' / ')[0]; }).join(', ')) + '...</div>' +
        '<div class="lb-meter two" title="Light = in notebook, dark = learned"><i style="width:' + Math.round(100 * x.inNb / x.total) + '%;opacity:.45"></i><i style="width:' + Math.round(100 * x.learned / x.total) + '%"></i></div>' +
        '<div class="lb-sticky">In notebook ' + x.inNb + '/' + x.total + ' &middot; Learned ' + x.learned + '/' + x.total + (best ? ' &middot; best ' + best.best + '%' : '') + '</div>' +
        '<button class="btn" style="margin-top:8px;padding:6px 12px;font-size:.84rem" data-start="' + k + '">' + (done ? 'Practise again' : 'Start') + '</button>' +
        (x.inNb < x.total ? ' <button class="btn btn-secondary" style="margin-top:8px;padding:6px 12px;font-size:.84rem" data-addset="' + k + '">Add ' + (x.total - x.inNb) + ' to notebook</button>' : '') + '</div>';
    });
    h += '</div><p class="lb-sticky" style="margin-top:14px">' + doneSets + ' of ' + sets.length + ' sets passed. Your <b>Next</b> step is highlighted.</p></div>';
    box.innerHTML = h;
    var badge = $('lb-path-badge'); if (badge) badge.textContent = doneSets + '/' + sets.length;
  }
  function startSet(k) {
    var s = setsOf(P.pack)[k]; if (!s) return;
    P.set = s; P.words = s.words; P.step = 0; P.flip = false; P.screen = 'study'; renderStudy();
  }
  function wordCardHtml(w, reveal) {
    var h = '<div class="lb-big">' + esc(w.word) + ' <button type="button" class="speak-btn" data-say="' + esc(w.word.split(' / ')[0]) + '" aria-label="Hear pronunciation">&#128266;</button></div><span class="pos-badge">' + esc(w.pos) + '</span>';
    if (!reveal) return h + '<p class="lb-sticky" style="margin-top:14px">Think of the meaning first, then press <b>Show meaning</b>.</p>';
    h += '<div style="margin-top:12px"><b>English:</b> ' + (w.englishMeanings || []).map(esc).join('; ') + '</div><div class="urdu-text" style="margin-top:6px">' + (w.urduMeanings || []).map(esc).join(' \u060C ') + '</div>' +
      '<div class="lb-sticky" style="margin-top:8px"><b>Synonyms:</b> ' + (w.synonyms || []).map(esc).join(', ') + ' | <b>Antonyms:</b> ' + (w.antonyms || []).map(esc).join(', ') + '</div>';
    if (w.note) h += '<div class="lb-note">' + esc(w.note) + '</div>';
    h += '<div style="margin-top:10px;font-size:.92rem">' + (w.examples || []).map(function (e) { return '<div style="margin:6px 0"><span class="lb-lv ' + (e.level || 'easy') + '">' + (e.level || 'easy') + '</span>' + esc(e.en) + '</div>'; }).join('') + '</div>';
    return h;
  }
  function renderStudy() {
    var box = $('view-path'), w = P.words[P.step];
    var h = '<div class="card"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px"><h2 class="card-title" style="margin:0">Step 1: Study</h2><button class="btn btn-secondary" style="padding:5px 12px;font-size:.82rem" data-exit="1">&larr; Back to sets</button></div>' +
      '<p class="lb-sticky">Word ' + (P.step + 1) + ' of ' + P.words.length + '</p><div class="lb-meter"><i style="width:' + Math.round(100 * (P.step + 1) / P.words.length) + '%"></i></div>' +
      '<div style="padding:10px 4px">' + wordCardHtml(w, P.flip) + '</div><div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px">' +
      (P.step > 0 ? '<button class="btn btn-secondary" data-prev="1">&larr; Previous</button>' : '') +
      (!P.flip ? '<button class="btn" data-flip="1">Show meaning</button>' : (P.step < P.words.length - 1 ? '<button class="btn" data-next="1">Next word &rarr;</button>' : '<button class="btn" data-quiz="1">Start the quiz &rarr;</button>')) +
      '<button class="btn btn-secondary" data-addone="' + P.step + '">+ Select for Notebook</button></div></div>';
    box.innerHTML = h;
  }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function shortM(w) { var m = (w.englishMeanings || [''])[0] || ''; return m.length > 90 ? m.slice(0, 87) + '...' : m; }
  function blankSentence(w) {
    if (w.word.indexOf(' / ') >= 0) return null;
    var stem = w.word.replace(/e$/, '').replace(/y$/, ''); if (stem.length < 4) stem = w.word;
    var re = new RegExp('\\b' + stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\w*', 'i');
    var order = [2, 3, 4, 1, 0];
    for (var k = 0; k < order.length; k++) {
      var e = (w.examples || [])[order[k]]; if (!e) continue;
      if (re.test(e.en)) return e.en.replace(re, '_______');
    }
    return null;
  }
  function buildQuiz() {
    var pool = LIB[P.pack], qs = [];
    P.words.forEach(function (w) {
      var others = shuffle(pool.filter(function (x) { return x.word !== w.word; }));
      var same = others.filter(function (x) { return x.pos === w.pos; });
      var dis = same.slice(0, 3); others.forEach(function (x) { if (dis.length < 3 && dis.indexOf(x) < 0) dis.push(x); });
      var opts = shuffle([w].concat(dis.slice(0, 3)));
      qs.push({ type: 'meaning', w: w, q: 'What does <b>' + esc(w.word) + '</b> mean?', opts: opts.map(function (o) { return { t: shortM(o), ok: o === w }; }) });
      var b = blankSentence(w);
      if (b) {
        var o2 = shuffle([w].concat(dis.slice(0, 3)));
        qs.push({ type: 'blank', w: w, q: 'Choose the word that best fits the blank:<div style="margin-top:8px;font-style:italic">' + esc(b) + '</div>', opts: o2.map(function (o) { return { t: o.word.split(' / ')[0], ok: o === w }; }) });
      }
    });
    return shuffle(qs);
  }
  function startQuiz() { P.qs = buildQuiz(); P.qi = 0; P.score = 0; P.wrong = []; P.answered = false; P.screen = 'quiz'; renderQuiz(); }
  function renderQuiz() {
    var box = $('view-path'), q = P.qs[P.qi];
    if (!q) return finishQuiz();
    var h = '<div class="card"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px"><h2 class="card-title" style="margin:0">Step 2: Quiz</h2><button class="btn btn-secondary" style="padding:5px 12px;font-size:.82rem" data-exit="1">&larr; Stop</button></div>' +
      '<p class="lb-sticky">Question ' + (P.qi + 1) + ' of ' + P.qs.length + ' &middot; score ' + P.score + '</p><div class="lb-meter"><i style="width:' + Math.round(100 * P.qi / P.qs.length) + '%"></i></div>' +
      '<div style="font-size:1.05rem;margin:10px 0">' + q.q + '</div>';
    q.opts.forEach(function (o, i) { h += '<button class="lb-opt" data-opt="' + i + '">' + esc(o.t) + '</button>'; });
    h += '<div id="lb-fb"></div></div>';
    box.innerHTML = h; P.answered = false;
  }
  function answer(i) {
    if (P.answered) return; P.answered = true;
    var q = P.qs[P.qi], btns = $('view-path').querySelectorAll('.lb-opt');
    q.opts.forEach(function (o, k) { if (o.ok) btns[k].classList.add('ok'); });
    var good = q.opts[i].ok;
    if (good) P.score++; else { btns[i].classList.add('bad'); if (P.wrong.indexOf(q.w.word) < 0) P.wrong.push(q.w.word); }
    $('lb-fb').innerHTML = '<div class="lb-note" style="margin-top:12px">' + (good ? '<b>Correct.</b> ' : '<b>Not quite.</b> ') + '<b>' + esc(q.w.word) + '</b>: ' + esc((q.w.englishMeanings || []).join('; ')) + '</div>' +
      '<div style="margin-top:12px"><button class="btn" data-qnext="1">' + (P.qi < P.qs.length - 1 ? 'Next question &rarr;' : 'See my result') + '</button></div>';
  }
  function finishQuiz() {
    var box = $('view-path'), pct = Math.round(100 * P.score / P.qs.length), pass = pct >= 80;
    var p = prog(), cur = p.sets[P.set.id] || { best: 0, pass: false };
    cur.best = Math.max(cur.best, pct); cur.pct = pct; if (pass) cur.pass = true; p.sets[P.set.id] = cur;
    P.words.forEach(function (w) { var k = w.word.toLowerCase(); if (P.wrong.indexOf(w.word) >= 0 && p.words[k] === 'known') delete p.words[k]; });
    var notIn = P.words.filter(function (w) { return nbIndex(w.word) < 0; }).length;
    var h = '<div class="card"><h2 class="card-title">Quiz result: ' + pct + '%</h2>' +
      '<p style="font-size:1.05rem">' + P.score + ' of ' + P.qs.length + ' correct. ' + (pass ? '<b style="color:var(--accent-green)">Passed.</b> Great work.' : 'You need 80% to pass. Study the red words again and retry.') + '</p>';
    if (P.wrong.length) h += '<div class="lb-note"><b>Words to revise:</b> ' + P.wrong.map(esc).join(', ') + '</div>';
    h += '<h3 style="margin:16px 0 8px">What next?</h3><div style="display:flex;gap:10px;flex-wrap:wrap">' +
      (notIn ? '<button class="btn" data-addall="1">Add all ' + notIn + ' new words to My Notebook</button>' : '') +
      (pass ? '' : '<button class="btn" data-restudy="1">Study again</button>') +
      '<button class="btn btn-secondary" data-retry="1">Retry quiz</button><button class="btn btn-secondary" data-exit="1">Back to sets</button></div>' +
      '<p class="lb-sticky" style="margin-top:12px">Next: press <b>Add all</b>. It copies every meaning, Urdu, synonym and example into My Notebook. Then, in <b>My Notebook</b>, press <b>Mark learned</b> on each word when you truly remember it. To choose items yourself, use <b>+ Select for Notebook</b> in Step 1.</p></div>';
    box.innerHTML = h; P.screen = 'result'; saveStorageQuiet();
  }
  function saveStorageQuiet() { /* save progress without redrawing the quiz */
    var keep = P.screen; P.screen = 'result'; saveStorage(); P.screen = keep;
  }
  function addAll() {
    var n = 0;
    P.words.forEach(function (w) {
      if (nbIndex(w.word) >= 0) return;
      appData.notebook.push({ word: w.word, pos: w.pos, examples: JSON.parse(JSON.stringify(w.examples || [])), englishMeanings: (w.englishMeanings || []).slice(), urduMeanings: (w.urduMeanings || []).slice(), synonyms: (w.synonyms || []).slice(), antonyms: (w.antonyms || []).slice(), dateAdded: new Date().toLocaleDateString(), addedOn: todayISO() });
      n++;
    });
    if (n) { appData.goalLog = appData.goalLog || {}; appData.goalLog[todayISO()] = appData.dailyTarget; }
    saveStorage(); showToast(n ? n + ' words added to My Notebook.' : 'All these words are already in your notebook.');
    renderQuizResultKeep();
  }
  function renderQuizResultKeep() { if (P.screen === 'result') { var s = P.screen; finishQuizView(); P.screen = s; } }
  function finishQuizView() { /* redraw result screen without re-saving */
    var box = $('view-path'), pct = Math.round(100 * P.score / P.qs.length), pass = pct >= 80, notIn = P.words.filter(function (w) { return nbIndex(w.word) < 0; }).length;
    var h = '<div class="card"><h2 class="card-title">Quiz result: ' + pct + '%</h2><p style="font-size:1.05rem">' + P.score + ' of ' + P.qs.length + ' correct. ' + (pass ? '<b style="color:var(--accent-green)">Passed.</b>' : 'You need 80% to pass.') + '</p>';
    if (P.wrong.length) h += '<div class="lb-note"><b>Words to revise:</b> ' + P.wrong.map(esc).join(', ') + '</div>';
    h += '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px">' + (notIn ? '<button class="btn" data-addall="1">Add all ' + notIn + ' new words to My Notebook</button>' : '<span class="lb-sticky">All words are in your notebook.</span>') +
      (pass ? '' : '<button class="btn" data-restudy="1">Study again</button>') +
      '<button class="btn btn-secondary" data-retry="1">Retry quiz</button><button class="btn btn-secondary" data-exit="1">Back to sets</button></div></div>';
    box.innerHTML = h;
  }
  function addSet(k) {
    var st = setsOf(P.pack)[k]; if (!st) return;
    var n = 0;
    st.words.forEach(function (w) {
      if (nbIndex(w.word) >= 0) return;
      appData.notebook.push({ word: w.word, pos: w.pos, examples: JSON.parse(JSON.stringify(w.examples || [])), englishMeanings: (w.englishMeanings || []).slice(), urduMeanings: (w.urduMeanings || []).slice(), synonyms: (w.synonyms || []).slice(), antonyms: (w.antonyms || []).slice(), dateAdded: new Date().toLocaleDateString(), addedOn: todayISO() });
      n++;
    });
    saveStorage(); showToast(n ? n + ' words added to My Notebook.' : 'All words of this set are already in your notebook.'); renderPath();
  }
  function markSetLearned() {
    var n = 0, p = prog();
    P.words.forEach(function (w) {
      var i = nbIndex(w.word);
      if (i >= 0) { if (!appData.notebook[i].learned) { appData.notebook[i].learned = true; n++; } } else p.words[w.word.toLowerCase()] = 'known';
    });
    saveStorage(); showToast('Set marked as learned.'); P.screen = 'list'; renderPath();
  }
  function pathClick(e) {
    var t = e.target.closest('button'); if (!t) return;
    if (t.hasAttribute('data-pack')) { P.pack = t.getAttribute('data-pack'); P.screen = 'list'; renderPath(); return; }
    if (t.hasAttribute('data-size')) { P.size = +t.getAttribute('data-size'); try { localStorage.setItem('sathub_lpsize', String(P.size)); } catch (e) { } renderPath(); return; }
    if (t.hasAttribute('data-start')) { startSet(+t.getAttribute('data-start')); return; }
    if (t.hasAttribute('data-addset')) { addSet(+t.getAttribute('data-addset')); return; }
    if (t.hasAttribute('data-exit')) { P.screen = 'list'; renderPath(); return; }
    if (t.hasAttribute('data-flip')) { P.flip = true; renderStudy(); return; }
    if (t.hasAttribute('data-next')) { P.step++; P.flip = false; renderStudy(); return; }
    if (t.hasAttribute('data-prev')) { P.step--; P.flip = true; renderStudy(); return; }
    if (t.hasAttribute('data-quiz')) { startQuiz(); return; }
    if (t.hasAttribute('data-opt')) { answer(+t.getAttribute('data-opt')); return; }
    if (t.hasAttribute('data-qnext')) { P.qi++; renderQuiz(); return; }
    if (t.hasAttribute('data-addone')) { openSelectionModal(P.words[+t.getAttribute('data-addone')]); return; }
    if (t.hasAttribute('data-addall')) { addAll(); return; }
    if (t.hasAttribute('data-marklearned')) { markSetLearned(); return; }
    if (t.hasAttribute('data-restudy')) { P.step = 0; P.flip = false; P.screen = 'study'; renderStudy(); return; }
    if (t.hasAttribute('data-retry')) { startQuiz(); return; }
  }

  /* ---------- Word parts ---------- */
  var W = { t: 'prefix', q: '', quiz: null };
  function renderParts() {
    var box = $('view-parts'); if (!box) return;
    var d = LIB.parts;
    var h = '<div class="card"><h2 class="card-title">Roots, Prefixes &amp; Suffixes</h2><p style="color:var(--text-muted);margin-bottom:12px">Learn the small pieces and you can guess hundreds of hard words. Example: <b>mal</b> (bad) + <b>vol</b> (will) + <b>ent</b> = malevolent = &quot;wishing bad&quot;.</p>';
    if (!d) { box.innerHTML = h + '<p class="lb-sticky">Loading...</p></div>'; load('parts', renderParts); return; }
    var cnt = { prefix: 0, root: 0, suffix: 0 }; d.forEach(function (x) { cnt[x.type]++; });
    var pp = prog().parts, got = d.filter(function (x) { return pp[x.type + ':' + x.part]; }).length;
    h += '<div class="lb-bar"><input type="search" class="input-text" id="wp-q" placeholder="Search a part or meaning (e.g. sit, under, -less)..." value="' + esc(W.q) + '" autocomplete="off">' +
      '<button class="btn btn-secondary" data-wpquiz="1">Quick quiz (10)</button></div>' +
      '<div class="lb-bar"><span class="lb-sticky">Break any word into parts:</span><input type="text" class="input-text" id="wp-word" placeholder="e.g. malevolent" style="max-width:190px" autocomplete="off"><button class="btn btn-secondary" data-wpbreak="1" style="padding:6px 12px">Break it</button></div><div id="wp-break"></div>' +
      '<div class="lb-tabs">' + ['prefix', 'root', 'suffix'].map(function (k) { return '<button class="lb-tab ' + (W.t === k ? 'on' : '') + '" data-wpt="' + k + '">' + ({prefix:'Prefixes',root:'Roots',suffix:'Suffixes'})[k] + ' (' + cnt[k] + ')</button>'; }).join('') + '</div>' +
      '<p class="lb-sticky">' + got + ' of ' + d.length + ' parts marked as known.</p><div id="wp-list">';
    var q = W.q.toLowerCase();
    d.forEach(function (x, i) {
      if (x.type !== W.t) return;
      if (q && (x.part + ' ' + x.meaning + ' ' + x.ex.map(function (e) { return e.w + ' ' + e.m; }).join(' ')).toLowerCase().indexOf(q) < 0) return;
      var k = x.type + ':' + x.part, on = !!pp[k];
      h += '<div class="lb-part"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><div><h4>' + esc(x.part) + ' <span class="lb-st ' + (on ? 'learned' : 'new') + '">' + (on ? 'Known' : x.type) + '</span></h4><div class="mn"><b>' + esc(x.meaning) + '</b></div></div>' +
        '<button class="btn btn-secondary" style="padding:5px 12px;font-size:.8rem;align-self:flex-start" data-wpgot="' + i + '">' + (on ? 'Not yet' : 'I know this &#10003;') + '</button></div>' +
        '<ul>' + x.ex.map(function (e) { return '<li><b>' + esc(e.w) + '</b> = ' + esc(e.m) + '</li>'; }).join('') + '</ul></div>';
    });
    h += '</div></div>'; box.innerHTML = h;
    if (W.quiz) renderPartQuiz();
  }
  function breakWord(word) {
    var d = LIB.parts, w = word.toLowerCase().replace(/[^a-z]/g, ''); if (w.length < 4) return '<p class="lb-sticky">Type a longer word.</p>';
    var found = [];
    d.forEach(function (x) {
      x.part.split('/').forEach(function (v) {
        v = v.trim().replace(/-/g, '').toLowerCase(); if (v.length < 2) return;
        var hit = false;
        if (x.type === 'prefix') hit = w.indexOf(v) === 0 && w.length > v.length + 2;
        else if (x.type === 'suffix') hit = w.lastIndexOf(v) === w.length - v.length && w.length > v.length + 2;
        else hit = v.length >= 3 && w.indexOf(v) > 0 && w.indexOf(v) >= 0;
        if (hit && !found.some(function (f) { return f.x === x; })) found.push({ x: x, v: v });
      });
    });
    if (!found.length) return '<p class="lb-sticky">No known parts found in &quot;' + esc(word) + '&quot;. Not every word can be split.</p>';
    return '<div class="lb-note"><b>' + esc(word) + '</b> contains:<ul style="margin:6px 0 0 18px">' + found.slice(0, 8).map(function (f) { return '<li><b>' + esc(f.x.part) + '</b> (' + f.x.type + ') = ' + esc(f.x.meaning) + '</li>'; }).join('') + '</ul></div>';
  }
  function startPartQuiz() {
    var d = LIB.parts, picks = shuffle(d).slice(0, 10), qs = picks.map(function (x) {
      var ds = shuffle(d.filter(function (y) { return y.meaning !== x.meaning; })).slice(0, 3);
      return { x: x, opts: shuffle([x].concat(ds)).map(function (o) { return { t: o.meaning, ok: o === x }; }) };
    });
    W.quiz = { qs: qs, i: 0, s: 0, done: false, ans: false };
    renderParts(); var bx = $('view-parts'); if (bx) bx.scrollIntoView({ block: 'start' });
  }
  function renderPartQuiz() {
    var Q = W.quiz, box = $('wp-list'); if (!Q || !box) return;
    if (Q.i >= Q.qs.length) { box.innerHTML = '<div class="lb-note"><b>Quiz finished: ' + Q.s + ' / ' + Q.qs.length + '.</b></div><div style="margin-top:12px"><button class="btn" data-wpquiz="1">Another quiz</button> <button class="btn btn-secondary" data-wpclose="1">Back to the list</button></div>'; return; }
    var q = Q.qs[Q.i];
    var h = '<div class="lb-part"><p class="lb-sticky">Question ' + (Q.i + 1) + ' of ' + Q.qs.length + ' &middot; score ' + Q.s + '</p><div style="font-size:1.1rem;margin:6px 0">What does the ' + q.x.type + ' <b>' + esc(q.x.part) + '</b> mean?</div>';
    q.opts.forEach(function (o, i) { h += '<button class="lb-opt" data-wpopt="' + i + '">' + esc(o.t) + '</button>'; });
    h += '<div id="wp-fb"></div> <button class="btn btn-secondary" data-wpclose="1" style="margin-top:8px">Stop quiz</button></div>';
    box.innerHTML = h; Q.ans = false;
  }
  function wpClick(e) {
    var t = e.target.closest('button'); if (!t) return;
    if (t.hasAttribute('data-wpt')) { W.t = t.getAttribute('data-wpt'); W.quiz = null; renderParts(); return; }
    if (t.hasAttribute('data-wpgot')) { var x = LIB.parts[+t.getAttribute('data-wpgot')], k = x.type + ':' + x.part, p = prog().parts; if (p[k]) delete p[k]; else p[k] = 1; var y = window.scrollY; saveStorage(); window.scrollTo(0, y); return; }
    if (t.hasAttribute('data-wpquiz')) { startPartQuiz(); return; }
    if (t.hasAttribute('data-wpclose')) { W.quiz = null; renderParts(); return; }
    if (t.hasAttribute('data-wpbreak')) { $('wp-break').innerHTML = breakWord(($('wp-word') || {}).value || ''); return; }
    if (t.hasAttribute('data-wpopt')) {
      var Q = W.quiz; if (!Q || Q.ans) return; Q.ans = true;
      var q = Q.qs[Q.i], btns = $('wp-list').querySelectorAll('.lb-opt'), i = +t.getAttribute('data-wpopt');
      q.opts.forEach(function (o, kx) { if (o.ok) btns[kx].classList.add('ok'); });
      if (q.opts[i].ok) Q.s++; else btns[i].classList.add('bad');
      var ex = q.x.ex.map(function (z) { return z.w + ' (' + z.m + ')'; }).join('; ');
      $('wp-fb').innerHTML = '<div class="lb-note" style="margin-top:10px"><b>' + esc(q.x.part) + '</b> = ' + esc(q.x.meaning) + '<br>' + esc(ex) + '</div><div style="margin-top:10px"><button class="btn" data-wpnext="1">Next &rarr;</button></div>'; return;
    }
    if (t.hasAttribute('data-wpnext')) { W.quiz.i++; renderPartQuiz(); return; }
  }
  function wpInput(e) {
    if (e.target.id === 'wp-q') { W.q = e.target.value; var pos = e.target.selectionStart; W.quiz = null; renderParts(); var q = $('wp-q'); if (q) { q.focus(); try { q.setSelectionRange(pos, pos); } catch (x) { } } }
  }

  /* ---------- dashboard card ---------- */
  function renderDash() {
    var host = $('view-dashboard'); if (!host) return;
    var el = $('lb-dash');
    if (!el) { el = document.createElement('div'); el.id = 'lb-dash'; el.className = 'card'; var first = host.querySelector('.card'); host.insertBefore(el, first ? first.nextSibling : host.firstChild); }
    var d = LIB.core;
    var info = d ? (function () { var c = { nb: 0, ln: 0 }; d.forEach(function (w) { var s = status(w.word); if (s === 'notebook') c.nb++; if (s === 'learned' || s === 'known') c.ln++; }); return c; })() : null;
    el.innerHTML = '<h2 class="card-title">Ready-made word library</h2><p style="color:var(--text-muted);margin-bottom:12px">' + (LIB.core ? LIB.core.length : 400) + ' researched priority SAT words, Shakespeare words, every common root, prefix and suffix, and thousands more to research later. No searching needed.' +
      (info ? ' You have added <b>' + info.nb + '</b> core words to your notebook and learned <b>' + info.ln + '</b> of ' + d.length + '.' : '') + '</p>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" onclick="switchView(\'path\')">Open Learning Path</button><button class="btn btn-secondary" onclick="switchView(\'research\');window.__lbTab&&window.__lbTab(\'core\')">Browse SAT Core words</button><button class="btn btn-secondary" onclick="switchView(\'parts\')">Roots, prefixes &amp; suffixes</button></div>';
    if (!d) load('core', function () { renderDash(); });
  }
  window.__lbTab = function (k) { tab = k; renderTabs(); };

  /* ---------- wiring ---------- */
  function refresh() {
    try { addNav(); addResearchTabs(); wrapModal(); renderDash(); if (tab !== 'mine') renderLib(); if (P.screen === 'list' && $('view-path') && $('view-path').classList.contains('active')) renderPath(); if ($('view-parts') && $('view-parts').classList.contains('active') && !W.quiz) renderParts(); } catch (e) { console.error('lib.js', e); }
  }
  function wrapLookup() {
    var orig = window.lookupWord;
    if (typeof orig !== 'function' || orig.__lb) return;
    var w = async function (force) {
      if (force !== true) {
        var inp = $('word-input'), key = inp ? inp.value.trim().toLowerCase().replace(/\s+/g, ' ') : '';
        if (key && nbIndex(key) < 0 && !inResearch(key) && typeof showLookupNotice === 'function') {
          var hit = null, where = '';
          [['core', 'Priority: SAT Core'], ['shake', 'Shakespeare words']].forEach(function (p) { if (!hit && LIB[p[0]]) { var f = LIB[p[0]].filter(function (x) { return x.word.toLowerCase() === key; })[0]; if (f) { hit = f; where = p[1]; } } });
          if (hit) {
            window.__lbHit = hit;
            showLookupNotice('<strong>"' + esc(hit.word) + '"</strong> is already researched in the library (<b>' + esc(where) + '</b> tab in Back-page Research), but it is not in your notebook yet.<div class="notice-actions"><button class="btn btn-secondary" type="button" onclick="openSelectionModal(window.__lbHit)">Choose items for notebook</button></div>');
            return;
          }
        }
      }
      return orig.apply(this, arguments);
    };
    w.__lb = true; window.lookupWord = w;
  }
  function init() {
    wrapLookup(); load('core'); load('shake');
    addNav(); addResearchTabs(); wrapModal();
    $('view-path').addEventListener('click', pathClick);
    $('view-parts').addEventListener('click', wpClick); $('view-parts').addEventListener('input', wpInput);
    var ou = window.updateUI;
    if (typeof ou === 'function') window.updateUI = function () { var r = ou.apply(this, arguments); refresh(); return r; };
    var os = window.switchView;
    window.switchView = function (id) {
      os.apply(this, arguments);
      if (id === 'path') { if (P.screen === 'list') renderPath(); }
      if (id === 'parts') renderParts();
      if (id === 'research') renderTabs();
    };
    renderDash(); load('core', function () { renderDash(); var s = setsOf('core'), n = 0; s.forEach(function (x) { var b = prog().sets[x.id]; if (b && b.pass) n++; }); var bd = $('lb-path-badge'); if (bd) bd.textContent = n + '/' + s.length; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
