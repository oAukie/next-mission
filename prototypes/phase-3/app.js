/* Next Mission: app logic (Phase 1).
   Plain JavaScript, no build step. Content lives in /data. Everything a person saves stays in their own browser. */
(function () {
  'use strict';

  /* ===================== data ===================== */
  var GLOSS = window.NM_GLOSSARY || [];
  var RES = window.NM_RESOURCES || [];
  var TOPICS = window.NM_TOPICS || [];
  var GUIDES = window.NM_GUIDES || [];
  var TASKS = window.NM_TASKS || [];
  var WINS = window.NM_WINDOWS || [];
  var DEADLINES = window.NM_DEADLINES || [];

  function indexBy(list) { var o = {}; list.forEach(function (x) { o[x.id] = x; }); return o; }
  var resById = indexBy(RES), guideById = indexBy(GUIDES), topicById = indexBy(TOPICS), winById = indexBy(WINS), termById = indexBy(GLOSS);
  var TOOLS = window.NM_TOOLS || [];
  var toolById = indexBy(TOOLS);
  var CHECKED_ON = '30 Nov 2026';

  /* ===================== storage (device only) ===================== */
  var KEY = 'next-mission:v1';
  var DEFAULT_PREFS = { size: 1, font: 'standard', contrast: 'normal', theme: 'auto' };
  var storageOK = false;
  try { localStorage.setItem('__nm_test', '1'); localStorage.removeItem('__nm_test'); storageOK = true; } catch (e) { storageOK = false; }
  var S = {};
  try { S = storageOK ? (JSON.parse(localStorage.getItem(KEY) || 'null') || {}) : {}; } catch (e) { S = {}; }
  if (typeof S !== 'object' || S === null) S = {};
  S.profile = S.profile || null;
  S.done = S.done || {};
  S.prefs = Object.assign({}, DEFAULT_PREFS, S.prefs || {});
  S.showAll = !!S.showAll;
  S.results = S.results || {};   // tool results shown on the dashboard
  S.tools = S.tools || {};       // what people typed into each tool
  function save() { if (!storageOK) return; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage full or blocked */ } }

  /* ===================== utilities ===================== */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function reEsc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function plural(n, word) { return n + ' ' + word + (n === 1 ? '' : 's'); }
  function domain(url) { try { return new URL(url).hostname.replace(/^www\./, ''); } catch (e) { return ''; } }
  var usd2 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
  var usd0 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  function money(x) { return usd2.format(x || 0); }
  function money0(x) { return usd0.format(Math.round(x || 0)); }
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function parseYMD(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
    if (!m) return null;
    var d = new Date(+m[1], +m[2] - 1, +m[3]);
    return isNaN(d.getTime()) ? null : d;
  }
  function today() { var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); }
  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function diffDays(a, b) { return Math.round((Date.UTC(a.getFullYear(), a.getMonth(), a.getDate()) - Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())) / 86400000); }
  function fmt(d) { return d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear(); }
  function ymd(d) { return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()); }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }

  /* ===================== reading preferences ===================== */
  var rootEl = document.documentElement;
  var hostTheme = rootEl.getAttribute('data-theme'); // the viewer's own theme, if it set one
  function applyPrefs() {
    var p = S.prefs;
    if (p.size > 1) rootEl.setAttribute('data-size', String(p.size)); else rootEl.removeAttribute('data-size');
    if (p.font === 'easy') rootEl.setAttribute('data-font', 'easy'); else rootEl.removeAttribute('data-font');
    if (p.contrast === 'high') rootEl.setAttribute('data-contrast', 'high'); else rootEl.removeAttribute('data-contrast');
    if (p.theme === 'light' || p.theme === 'dark') rootEl.setAttribute('data-theme', p.theme);
    else if (hostTheme) rootEl.setAttribute('data-theme', hostTheme);
    else rootEl.removeAttribute('data-theme');
  }

  /* ===================== profile & filtering ===================== */
  var LABELS = {
    role: { member: 'Serving now', spouse: 'Spouse or family member', veteran: 'Already out' },
    branch: { army: 'Army', navy: 'Navy', airforce: 'Air Force', marines: 'Marine Corps', spaceforce: 'Space Force', coastguard: 'Coast Guard' },
    component: { active: 'Active duty', guard: 'National Guard', reserve: 'Reserve' },
    sepType: { ets: 'End of contract', retire: 'Retiring', medical: 'Medical separation', unsure: 'Not sure yet' },
    claim: { yes: 'Yes', unsure: 'Not sure', no: 'No' },
    family: { spouse: 'Spouse or partner', kids: 'Kids', other: 'Other dependents', none: 'Just me' },
    goals: { job: 'A civilian job', school: 'School or training', business: 'Starting a business', unsure: 'Still figuring it out' }
  };
  var STATES = [['AL', 'Alabama'], ['AK', 'Alaska'], ['AZ', 'Arizona'], ['AR', 'Arkansas'], ['CA', 'California'], ['CO', 'Colorado'], ['CT', 'Connecticut'], ['DE', 'Delaware'], ['DC', 'District of Columbia'], ['FL', 'Florida'], ['GA', 'Georgia'], ['HI', 'Hawaii'], ['ID', 'Idaho'], ['IL', 'Illinois'], ['IN', 'Indiana'], ['IA', 'Iowa'], ['KS', 'Kansas'], ['KY', 'Kentucky'], ['LA', 'Louisiana'], ['ME', 'Maine'], ['MD', 'Maryland'], ['MA', 'Massachusetts'], ['MI', 'Michigan'], ['MN', 'Minnesota'], ['MS', 'Mississippi'], ['MO', 'Missouri'], ['MT', 'Montana'], ['NE', 'Nebraska'], ['NV', 'Nevada'], ['NH', 'New Hampshire'], ['NJ', 'New Jersey'], ['NM', 'New Mexico'], ['NY', 'New York'], ['NC', 'North Carolina'], ['ND', 'North Dakota'], ['OH', 'Ohio'], ['OK', 'Oklahoma'], ['OR', 'Oregon'], ['PA', 'Pennsylvania'], ['RI', 'Rhode Island'], ['SC', 'South Carolina'], ['SD', 'South Dakota'], ['TN', 'Tennessee'], ['TX', 'Texas'], ['UT', 'Utah'], ['VT', 'Vermont'], ['VA', 'Virginia'], ['WA', 'Washington'], ['WV', 'West Virginia'], ['WI', 'Wisconsin'], ['WY', 'Wyoming'], ['PR', 'Puerto Rico'], ['GU', 'Guam'], ['VI', 'U.S. Virgin Islands'], ['AS', 'American Samoa'], ['MP', 'Northern Mariana Islands'], ['XX', 'Outside the U.S.'], ['UNK', 'Not sure yet']];
  var stateName = {}; STATES.forEach(function (s) { stateName[s[0]] = s[1]; });

  function prof() { return S.profile || {}; }
  function sepDate() { return parseYMD(prof().sepDate); }
  function daysUntil() { var s = sepDate(); return s ? diffDays(s, today()) : null; }
  function hasFamily(p) {
    if (p.role === 'spouse') return true;
    if (!p.family || !p.family.length) return null;
    return p.family.some(function (f) { return f !== 'none'; });
  }
  function applies(item, p) {
    var o = item.only;
    if (!o) return true;
    if (o.role && p.role && o.role.indexOf(p.role) < 0) return false;
    if (o.component && p.component && o.component.indexOf(p.component) < 0) return false;
    if (o.sepType && p.sepType && p.sepType !== 'unsure' && o.sepType.indexOf(p.sepType) < 0) return false;
    if (o.notSepType && p.sepType && o.notSepType.indexOf(p.sepType) >= 0) return false;
    if (o.family && hasFamily(p) === false) return false;
    if (o.claim && p.claim === 'no') return false;
    if (o.goals && p.goals && p.goals.length && p.goals.indexOf('unsure') < 0 &&
        !o.goals.some(function (g) { return p.goals.indexOf(g) >= 0; })) return false;
    return true;
  }
  function myTasks() { var p = prof(); return TASKS.filter(function (t) { return applies(t, p); }); }

  // which timeline window a day-count falls in
  function windowFor(du) {
    if (du == null) return null;
    if (du > 730) return 'w24';
    for (var i = 0; i < WINS.length; i++) {
      var w = WINS[i];
      if (w.from == null) continue;
      if (du <= w.from && du >= w.to) return w.id;
    }
    return 'anytime';
  }
  function windowState(w, du) {
    if (w.from == null || du == null) return 'now';
    if (du < w.to) return 'past';
    if (du > w.from) return 'future';
    return 'now';
  }
  function windowDates(w, sep) {
    if (w.from == null || !sep) return null;
    return { start: addDays(sep, -w.from), end: addDays(sep, -w.to) };
  }

  function progress() {
    var list = myTasks();
    var done = list.filter(function (t) { return S.done[t.id]; }).length;
    return { done: done, total: list.length, pct: list.length ? Math.round(done / list.length * 100) : 0 };
  }

  function nextTasks(n) {
    var du = daysUntil(), cur = windowFor(du);
    var order = WINS.map(function (w) { return w.id; });
    var curIdx = cur ? order.indexOf(cur) : 0;
    // skip done tasks, and time-limited tasks whose window has already closed
    var list = myTasks().filter(function (t) {
      if (S.done[t.id]) return false;
      if (t.expires && du != null && winById[t.win] && windowState(winById[t.win], du) === 'past') return false;
      return true;
    });
    // current window first, then catch-up from earlier windows (most recent first), then what's coming
    function score(t) {
      var i = order.indexOf(t.win);
      if (t.win === 'anytime') return cur === 'anytime' ? 0 : 500 + i;
      if (i === curIdx) return 0;
      if (i < curIdx) return 10 + (curIdx - i);
      return 100 + i;
    }
    list.sort(function (a, b) { return score(a) - score(b); });
    return list.slice(0, n);
  }

  /* ===================== deadlines ===================== */
  function relText(d) {
    function rel(n) { return n === 0 ? 'separation day' : n < 0 ? plural(-n, 'day') + ' before separation' : plural(n, 'day') + ' after separation'; }
    if (d.kind === 'window') return 'From ' + rel(d.start) + ' to ' + rel(d.end);
    if (d.kind === 'event') return 'Your separation date';
    return (d.day < 0 ? 'By ' : 'Within ') + rel(d.day).replace(' after separation', ' after separation');
  }
  function codeFor(n) { return n === 0 ? 'D-DAY' : (n < 0 ? 'D' + n : 'D+' + n); }
  function computeDeadlines() {
    var p = prof(), sep = sepDate(), t0 = today();
    return DEADLINES.filter(function (d) { return applies(d, p); }).map(function (d) {
      var r = { d: d, date: null, end: null, status: '', tone: 'muted', past: false, code: codeFor(d.kind === 'window' ? d.start : d.day) };
      if (!sep) { r.sortKey = d.kind === 'window' ? d.start : d.day; return r; }
      if (d.kind === 'window') {
        r.date = addDays(sep, d.start); r.end = addDays(sep, d.end);
        var a = diffDays(r.date, t0), b = diffDays(r.end, t0);
        if (a > 0) { r.status = 'Opens in ' + plural(a, 'day'); r.tone = a <= 30 ? 'warn' : 'info'; }
        else if (b >= 0) { r.status = b === 0 ? 'Open now. Closes today' : 'Open now. Closes in ' + plural(b, 'day'); r.tone = 'now'; }
        else { r.status = 'Closed'; r.tone = 'muted'; r.past = true; }
      } else {
        r.date = addDays(sep, d.day);
        var x = diffDays(r.date, t0);
        if (d.kind === 'event') {
          r.status = x > 0 ? 'In ' + plural(x, 'day') : x === 0 ? 'Today' : plural(-x, 'day') + ' ago';
          r.tone = x >= 0 ? 'info' : 'muted'; r.past = x < 0;
        } else if (x > 0) { r.status = (d.ends ? 'Ends in ' : 'Due in ') + plural(x, 'day'); r.tone = x <= 30 ? 'warn' : 'ok'; }
        else if (x === 0) { r.status = d.ends ? 'Ends today' : 'Due today'; r.tone = 'bad'; }
        else { r.status = (d.ends ? 'Ended ' : 'Passed ') + plural(-x, 'day') + ' ago'; r.tone = 'muted'; r.past = true; }
      }
      r.sortKey = r.date.getTime();
      return r;
    }).sort(function (a, b) { return a.sortKey - b.sortKey; });
  }
  function calendarLinks(r) {
    if (!r.date) return '';
    var d = r.d, when = r.date, title = d.title;
    if (d.kind === 'window') {
      if (diffDays(r.date, today()) <= 0 && r.end) { when = r.end; title = d.title + ' closes'; } else { title = d.title + ' opens'; }
    }
    var link = linkTarget(d.link);
    var details = d.note + (link.url ? ' Official info: ' + link.url : '') + ' (Reminder from Next Mission)';
    var g = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(title) +
      '&dates=' + ymd(when) + '/' + ymd(addDays(when, 1)) + '&details=' + encodeURIComponent(details);
    var o = 'https://outlook.live.com/calendar/0/deeplink/compose?path=%2Fcalendar%2Faction%2Fcompose&rru=addevent&subject=' +
      encodeURIComponent(title) + '&startdt=' + iso(when) + '&enddt=' + iso(addDays(when, 1)) + '&allday=true&body=' + encodeURIComponent(details);
    return '<a href="' + esc(g) + '" target="_blank" rel="noopener">' + ICON.cal + 'Google Calendar</a>' +
           '<a href="' + esc(o) + '" target="_blank" rel="noopener">' + ICON.cal + 'Outlook</a>';
  }

  /* ===================== glossary: tap-to-define ===================== */
  var termMap = {};
  GLOSS.forEach(function (g) { (g.match || []).forEach(function (m) { termMap[esc(m)] = g.id; }); });
  var termKeys = Object.keys(termMap).sort(function (a, b) { return b.length - a.length; });
  var termRe = termKeys.length ? new RegExp('(^|[^A-Za-z0-9])(' + termKeys.map(reEsc).join('|') + ')(?![A-Za-z0-9])', 'g') : null;
  // Escape text, underline the first use of each glossary term (per page), then turn **x** into bold.
  function rich(text, seen) {
    var s = esc(text);
    if (termRe && seen) {
      s = s.replace(termRe, function (all, pre, word) {
        var id = termMap[word];
        if (!id || seen[id]) return all;
        seen[id] = true;
        return pre + '<button type="button" class="term" data-term="' + id + '" aria-haspopup="dialog">' + word + '</button>';
      });
    }
    return s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  }

  /* ===================== icons ===================== */
  function svg(paths, cls) { return '<svg class="i' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + paths + '</svg>'; }
  var ICON = {
    ext: svg('<path d="M7 17L17 7M9 7h8v8"/>'),
    arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    back: svg('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
    cal: svg('<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
    caret: svg('<path d="M6 9l6 6 6-6"/>', 'caret'),
    search: svg('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'),
    speaker: svg('<path d="M4 9.5v5h4l5 4v-13l-5 4z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>'),
    pause: svg('<path d="M8 5v14M16 5v14"/>'),
    stop: svg('<rect x="6" y="6" width="12" height="12" rx="1.5"/>'),
    phone: svg('<path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>'),
    chat: svg('<path d="M4 5h16v11H9l-5 4z"/>'),
    copy: svg('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'),
    print: svg('<path d="M7 9V3.5h10V9"/><rect x="3.5" y="9" width="17" height="8" rx="2"/><path d="M7 14h10v6.5H7z"/>'),
    check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    topic: {
      benefits: svg('<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'),
      career: svg('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>'),
      health: svg('<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/><path d="M8 12h2l1-2 2 4 1-2h2"/>'),
      money: svg('<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6.5 9.5v5M17.5 9.5v5"/>'),
      family: svg('<circle cx="8.5" cy="8" r="3"/><circle cx="16.5" cy="9.5" r="2.5"/><path d="M3 20c.8-3.5 3-5.5 5.5-5.5S13.2 16.5 14 20M14.6 15.1c.6-.4 1.2-.6 1.9-.6 2.2 0 4 1.8 4.5 5.5"/>'),
      help: svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M5.6 5.6l3.6 3.6M14.8 14.8l3.6 3.6M18.4 5.6l-3.6 3.6M9.2 14.8l-3.6 3.6"/>')
    }
  };

  /* ===================== shared pieces ===================== */
  function linkTarget(link) {
    if (!link) return {};
    if (link.tool && toolById[link.tool]) return { href: '#tool-' + link.tool, label: 'Use the ' + toolById[link.tool].name.charAt(0).toLowerCase() + toolById[link.tool].name.slice(1), internal: true };
    if (link.guide && guideById[link.guide]) return { href: '#guide-' + link.guide, label: 'Read the guide', internal: true };
    if (link.res && resById[link.res]) { var r = resById[link.res]; return { href: r.url, url: r.url, label: r.name, internal: false }; }
    if (link.page) return { href: '#' + link.page, label: link.page === 'help' ? 'Get help now' : 'Open', internal: true };
    return {};
  }
  function linkHTML(link) {
    var t = linkTarget(link);
    if (!t.href) return '';
    if (t.internal) return '<a href="' + esc(t.href) + '">' + esc(t.label) + ICON.arrow + '</a>';
    return '<a href="' + esc(t.href) + '" target="_blank" rel="noopener">' + esc(t.label) + ICON.ext + '<span class="sr-only"> (opens a new tab)</span></a>';
  }

  function taskHTML(t, seen, opts) {
    opts = opts || {};
    var done = !!S.done[t.id];
    var id = 'chk-' + t.id + (opts.suffix || '');
    var w = winById[t.win];
    var extra = '';
    if (opts.showWindow && w) extra += '<span class="task-win">' + esc(w.label) + '</span>';
    if (opts.notMine) extra += '<span class="chip">Not in your plan</span>';
    return '<div class="task' + (done ? ' is-done' : '') + '" data-task="' + t.id + '">' +
      '<input type="checkbox" class="task-check" id="' + id + '" data-id="' + t.id + '"' + (done ? ' checked' : '') + '>' +
      '<label class="task-title" for="' + id + '">' + esc(t.title) + '</label>' +
      '<p class="task-why">' + rich(t.why, seen) + '</p>' +
      '<div class="task-foot">' + extra + linkHTML(t.link) + '</div>' +
      '</div>';
  }

  function deadlineHTML(r, seen) {
    var d = r.d;
    var dateBox, when = '';
    if (r.date) {
      dateBox = '<div class="dl-date" aria-hidden="true"><span class="dl-mon">' + MON[r.date.getMonth()] + '</span><span class="dl-day">' + r.date.getDate() +
        '</span><span class="dl-mon">' + r.date.getFullYear() + '</span></div>';
      when = d.kind === 'window' ? fmt(r.date) + ' to ' + fmt(r.end) : (d.kind === 'event' ? fmt(r.date) : (d.ends ? 'Ends ' : 'Due ') + fmt(r.date));
    } else {
      dateBox = '<div class="dl-date" aria-hidden="true"><span class="dl-day" style="font-size:1.15rem">' + esc(r.code) + '</span></div>';
      when = relText(d);
    }
    var chip = r.status ? '<span class="chip ' + r.tone + '">' + esc(r.status) + '</span>' : '';
    return '<article class="dl' + (r.past ? ' is-past' : '') + '">' + dateBox +
      '<div class="dl-body"><div class="dl-title">' + esc(d.title) + '</div>' +
      (chip ? '<div>' + chip + '</div>' : '') +
      '<p class="dl-range">' + esc(when) + '</p>' +
      '<p class="dl-note">' + rich(d.note, seen) + '</p>' +
      '<div class="dl-actions">' + linkHTML(d.link) + (r.past ? '' : calendarLinks(r)) + '</div></div></article>';
  }

  function resourceHTML(r, showTopic) {
    var badges = '';
    if (showTopic && topicById[r.topic]) badges += '<span class="chip">' + esc(topicById[r.topic].name) + '</span>';
    if (r.free) badges += '<span class="chip free">Free</span>';
    return '<article class="res"><div class="res-top"><div class="res-name"><a href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(r.name) +
      '<span class="sr-only"> (opens a new tab)</span></a></div><div class="res-badges">' + badges + '</div></div>' +
      '<div class="res-domain">' + esc(domain(r.url)) + '</div>' +
      '<p>' + esc(r.what) + '</p><p class="res-when"><b>When:</b> ' + esc(r.when) + '</p></article>';
  }

  function guideCardHTML(g) {
    var t = topicById[g.topic];
    return '<a class="guide-card" href="#guide-' + g.id + '"><div class="guide-meta">' + (t ? '<span class="chip">' + esc(t.name) + '</span>' : '') +
      '<span class="small muted">' + g.minutes + ' min read</span></div><h3>' + esc(g.title) + '</h3><p>' + rich(g.tldr[0].replace(/\*\*/g, ''), null) + '</p></a>';
  }

  function tilesHTML() {
    return '<div class="tiles">' + TOPICS.map(function (t) {
      var href = t.id === 'help' ? '#help' : '#topic-' + t.id;
      return '<a class="tile' + (t.id === 'help' ? ' help' : '') + '" href="' + href + '">' + (ICON.topic[t.id] || '') +
        '<span class="tile-name">' + esc(t.name) + '</span><span class="tile-blurb">' + esc(t.blurb) + '</span></a>';
    }).join('') + '</div>';
  }

  function footerHTML() {
    return '<footer class="footer-note"><p><strong>Next Mission</strong> is a free, independent guide. Not affiliated with DoD, the VA or any military branch. Always confirm details with the official source before you act.</p>' +
      '<p>Rules and links checked ' + CHECKED_ON + '. Your answers and progress stay on this device.</p></footer>';
  }

  function progressHTML(onNavy) {
    var pr = progress();
    return '<div class="progress"><div class="small' + (onNavy ? '' : ' muted') + '"><span class="num">' + pr.done + '</span> of <span class="num">' + pr.total +
      '</span> tasks done</div><div class="bar" role="progressbar" aria-label="Tasks done" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pr.pct +
      '"><span style="width:' + pr.pct + '%"></span></div></div>';
  }

  /* ===================== views ===================== */
  function viewHome() {
    if (!S.profile) return viewWelcome();
    var p = prof(), du = daysUntil(), sep = sepDate(), cur = windowFor(du), seen = {};
    var count;
    if (du == null) {
      count = '<h2>Add your separation date</h2><p class="muted">Your countdown and deadlines are built from it. An estimate is fine.</p>';
    } else if (du > 0) {
      count = '<div class="count"><span class="count-num">' + du + '</span><span class="count-label">' + (du === 1 ? 'day' : 'days') + ' until separation</span></div>';
    } else if (du === 0) {
      count = '<div class="count"><span class="count-label" style="font-size:var(--step-4)">Today is separation day</span></div>';
    } else {
      count = '<div class="count"><span class="count-num">' + (-du) + '</span><span class="count-label">' + (du === -1 ? 'day' : 'days') + ' since separation</span></div>';
    }
    var meta = [LABELS.branch[p.branch], LABELS.component[p.component], LABELS.sepType[p.sepType], sep ? fmt(sep) : null].filter(Boolean)
      .map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('');
    var nowChip = '';
    if (du != null) {
      if (du > 730) nowChip = '<span class="chip now">More than 24 months out</span>';
      else if (cur === 'anytime') nowChip = '<span class="chip now">More than a year since separation</span>';
      else if (cur && winById[cur]) nowChip = '<span class="chip now">Now: ' + esc(winById[cur].label) + '</span><span class="chip code">' + esc(winById[cur].chip) + '</span>';
    }
    var heroBtns = du == null
      ? '<a class="btn btn-primary" href="#start" data-action="edit-q" data-step="4">Add your date</a><a class="btn btn-ghost" href="#timeline">See your tasks</a>'
      : '<a class="btn btn-primary" href="#timeline">Open your timeline</a><a class="btn btn-ghost" href="#deadlines">All deadlines</a>';

    var next = nextTasks(3);
    var nextHTML = next.length ? next.map(function (t) { return taskHTML(t, seen, { showWindow: true, suffix: '-d' }); }).join('')
      : '<div class="empty">You\'re all caught up. Nice work. Check your deadlines below.</div>';

    var dls = computeDeadlines().filter(function (r) { return !r.past; }).slice(0, 3);
    var dlHTML = dls.length ? dls.map(function (r) { return deadlineHTML(r, seen); }).join('')
      : '<div class="empty">No upcoming deadlines for your answers. See the full list for the rules.</div>';

    return '<h1 class="sr-only" tabindex="-1">Your dashboard</h1><section class="hero" aria-labelledby="dash-title"><p class="eyebrow" id="dash-title" style="color:var(--gold)">Your countdown</p>' + count +
      '<div class="hero-meta">' + meta + '</div>' + (nowChip ? '<div class="btn-row">' + nowChip + '</div>' : '') +
      progressHTML(true) + '<div class="btn-row">' + heroBtns + '</div></section>' +
      '<div class="dash-grid"><section class="stack" aria-labelledby="next-h"><div class="section-head"><h2 id="next-h">Next up</h2><a href="#timeline">Full timeline</a></div><div>' + nextHTML + '</div></section>' +
      '<section class="stack" aria-labelledby="dl-h"><div class="section-head"><h2 id="dl-h">Coming deadlines</h2><a href="#deadlines">All deadlines</a></div><div>' + dlHTML + '</div></section></div>' +
      numbersHTML() +
      '<section class="stack" aria-labelledby="topics-h"><h2 id="topics-h">Browse by topic</h2>' + tilesHTML() + '</section>' +
      '<section class="stack" aria-labelledby="picked-h"><div class="section-head"><h2 id="picked-h">Picked for you</h2><a href="#guides">All guides</a></div><div class="guide-list">' +
      pickedGuides().map(guideCardHTML).join('') + '</div></section>' + footerHTML();
  }

  function pickedGuides() {
    var p = prof(), ids = [];
    var pre = p.role !== 'veteran';
    if (p.role === 'spouse' || hasFamily(p)) ids.push('family');
    if (p.claim !== 'no') ids.push('va-claim');
    if (p.component === 'guard' || p.component === 'reserve') ids.push('guard-reserve');
    if (pre) ids.push('tap');
    ids.push('health');
    if (p.goals && p.goals.indexOf('school') >= 0) ids.push('gibill');
    if (p.goals && p.goals.indexOf('job') >= 0) ids.push('jobs');
    if (p.role === 'veteran') ids.push('free-help');
    ids.push('insurance', 'final-pay');
    var out = [];
    ids.forEach(function (id) { if (out.indexOf(id) < 0 && guideById[id]) out.push(id); });
    return out.slice(0, 4).map(function (id) { return guideById[id]; });
  }

  function viewWelcome() {
    var sample = ['tap-start', 'records-copies'].map(function (id) { return TASKS.filter(function (t) { return t.id === id; })[0]; }).filter(Boolean);
    return '<section class="hero"><p class="eyebrow" style="color:var(--gold)">Leaving the military?</p>' +
      '<h1>Your next mission, one step at a time.</h1>' +
      '<p class="lede muted">Answer 9 quick questions. Get your own countdown, to-do list and deadlines, plus every official link you need in plain English. Nothing you enter leaves this device.</p>' +
      '<div class="btn-row"><a class="btn btn-primary" href="#start">Start here: 2 minutes</a><a class="btn btn-ghost" href="#resources">Just browse</a></div></section>' +
      '<section class="stack" aria-labelledby="ex-h"><div class="section-head"><h2 id="ex-h">What you\'ll get</h2></div>' +
      '<div class="hero" style="padding-top:2.4rem"><span class="example-tag">Example</span>' +
      '<div class="count"><span class="count-num">142</span><span class="count-label">days until separation</span></div>' +
      '<div class="hero-meta"><span>Army</span><span>Active duty</span><span>End of contract</span></div>' +
      '<div class="progress"><div class="small">12 of 41 tasks done</div><div class="bar"><span style="width:29%"></span></div></div></div>' +
      sample.map(function (t) {
        return '<div class="task" aria-hidden="true"><span class="task-check" style="display:block"></span><span class="task-title">' + esc(t.title) +
          '</span><p class="task-why">' + esc(t.why) + '</p></div>';
      }).join('') + '<p class="small muted">Example only. Your plan is built from your answers.</p></section>' +
      numbersHTML() +
      '<section class="stack" aria-labelledby="topics-h"><h2 id="topics-h">Browse by topic</h2>' + tilesHTML() + '</section>' +
      '<section class="stack" aria-labelledby="pop-h"><div class="section-head"><h2 id="pop-h">Popular guides</h2><a href="#guides">All guides</a></div><div class="guide-list">' +
      ['tap', 'va-claim', 'health', 'family'].map(function (id) { return guideCardHTML(guideById[id]); }).join('') + '</div></section>' + footerHTML();
  }

  /* ---------- quiz ---------- */
  var quiz = null;
  function who(p, me, spouse, vet) { return p.role === 'spouse' ? spouse : p.role === 'veteran' ? (vet || me) : me; }
  var QUIZ = [
    { key: 'role', type: 'single', q: function () { return 'First, who are you?'; },
      help: 'This decides which tasks and deadlines you see.',
      options: function () { return [['member', 'I\'m serving now and getting out or retiring'], ['spouse', 'I\'m a spouse or family member'], ['veteran', 'I\'m already out']]; } },
    { key: 'branch', type: 'single', q: function (p) { return who(p, 'Which branch are you in?', 'Which branch does your service member serve in?', 'Which branch did you serve in?'); },
      options: function () { return Object.keys(LABELS.branch).map(function (k) { return [k, LABELS.branch[k]]; }); } },
    { key: 'component', type: 'single', q: function (p) { return who(p, 'Active duty, Guard or Reserve?', 'Are they active duty, Guard or Reserve?', 'Were you active duty, Guard or Reserve?'); },
      help: 'Guard and Reserve members coming off active-duty orders: pick Guard or Reserve.',
      options: function () { return Object.keys(LABELS.component).map(function (k) { return [k, LABELS.component[k]]; }); } },
    { key: 'sepType', type: 'single', q: function (p) { return who(p, 'How are you leaving?', 'How are they leaving?', 'How did you leave?'); },
      options: function () { return [['ets', 'End of contract (ETS or EAS)'], ['retire', 'Retiring'], ['medical', 'Medical separation or medical retirement'], ['unsure', 'Not sure yet']]; } },
    { key: 'sepDate', type: 'date', q: function (p) { return who(p, 'What\'s your separation date?', 'What\'s their separation date?', 'When did you get out?'); },
      help: 'Your countdown and deadlines are built from this date. An estimate is fine; you can change it any time.' },
    { key: 'state', type: 'state', q: function (p) { return p.role === 'veteran' ? 'Where do you live now?' : 'Where do you plan to live?'; },
      help: 'Used to point you to the right state veterans office.' },
    { key: 'family', type: 'multi', q: function (p) { return p.role === 'spouse' ? 'Who else is in your household?' : 'Who\'s in your household?'; },
      help: 'Pick all that apply. Family members change some tasks and deadlines.',
      options: function (p) {
        var o = [['kids', 'Kids'], ['other', 'Other dependents'], ['none', p.role === 'spouse' ? 'No one else' : 'Just me']];
        if (p.role !== 'spouse') o.unshift(['spouse', 'Spouse or partner']);
        return o;
      }, exclusive: 'none' },
    { key: 'claim', type: 'single', q: function (p) { return who(p, 'Do you plan to file a VA disability claim?', 'Will your service member file a VA disability claim?', 'Do you plan to file (or have you filed) a VA disability claim?'); },
      help: 'If you were hurt or got sick in service, even something minor, the answer is usually yes.',
      options: function () { return [['yes', 'Yes'], ['unsure', 'Not sure'], ['no', 'No']]; } },
    { key: 'goals', type: 'multi', q: function (p) { return who(p, 'What comes next after service?', 'What comes next for your service member?', 'What are you working on now?'); },
      help: 'Pick any that fit.',
      options: function () { return Object.keys(LABELS.goals).map(function (k) { return [k, LABELS.goals[k]]; }); }, exclusive: 'unsure' }
  ];
  function startQuiz(step, editing) {
    var from = currentRoute();
    quiz = { step: step || 0, draft: JSON.parse(JSON.stringify(S.profile || {})), editing: !!editing, returnTo: from === 'start' ? 'me' : from };
  }

  function viewStart() {
    if (!quiz) startQuiz(0, false);
    var i = quiz.step, q = QUIZ[i], p = quiz.draft, total = QUIZ.length;
    var val = p[q.key];
    var body = '';
    if (q.type === 'single' || q.type === 'multi') {
      var multi = q.type === 'multi';
      body = '<fieldset class="opts" id="q-opts"><legend class="sr-only">' + esc(q.q(p)) + '</legend>' + q.options(p).map(function (o, n) {
        var checked = multi ? (val || []).indexOf(o[0]) >= 0 : val === o[0];
        return '<label class="opt" for="q-' + n + '"><input type="' + (multi ? 'checkbox' : 'radio') + '" name="q" id="q-' + n + '" value="' + o[0] + '"' +
          (checked ? ' checked' : '') + (q.exclusive ? ' data-exclusive="' + q.exclusive + '"' : '') + '>' + esc(o[1]) + '</label>';
      }).join('') + '</fieldset>';
    } else if (q.type === 'date') {
      body = '<div class="field"><label for="q-date">Date</label><input class="input" type="date" id="q-date" value="' + esc(val || '') + '"></div>' +
        '<p class="small muted">Not sure of the exact day? Pick your best guess.</p>';
    } else if (q.type === 'state') {
      body = '<div class="field"><label for="q-state">State or territory</label><select class="input" id="q-state"><option value="">Choose one</option>' +
        STATES.map(function (s) { return '<option value="' + s[0] + '"' + (val === s[0] ? ' selected' : '') + '>' + esc(s[1]) + '</option>'; }).join('') + '</select></div>';
    }
    var pct = Math.round((i + 1) / total * 100);
    var last = i === total - 1;
    var nextLabel = quiz.editing ? 'Save' : (last ? 'Build my plan' : 'Next');
    var backLabel = quiz.editing ? 'Cancel' : 'Back';
    return '<div class="quiz"><div class="quiz-progress"><div class="eyebrow">' + (quiz.editing ? 'Update your answer' : 'Question ' + (i + 1) + ' of ' + total) + '</div>' +
      (quiz.editing ? '' : '<div class="bar" role="progressbar" aria-label="Quiz progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><span style="width:' + pct + '%"></span></div>') +
      '</div><h1 tabindex="-1">' + esc(q.q(p)) + '</h1>' + (q.help ? '<p class="lede">' + esc(q.help) + '</p>' : '') + body +
      '<div class="quiz-nav"><button type="button" class="btn btn-ghost" data-action="quiz-back">' + backLabel + '</button><span class="spacer"></span>' +
      (quiz.editing ? '' : '<button type="button" class="btn-link" data-action="quiz-skip">Skip</button>') +
      '<button type="button" class="btn btn-primary" data-action="quiz-next">' + nextLabel + '</button></div>' +
      '<p class="small muted">Your answers stay on this device. Nothing is sent anywhere.</p></div>';
  }
  function readQuizValue() {
    var q = QUIZ[quiz.step];
    if (q.type === 'single') { var c = $('#q-opts input:checked'); return c ? c.value : undefined; }
    if (q.type === 'multi') { var v = $$('#q-opts input:checked').map(function (x) { return x.value; }); return v.length ? v : undefined; }
    if (q.type === 'date') { var d = $('#q-date'); return d && parseYMD(d.value) ? d.value : undefined; }
    if (q.type === 'state') { var s = $('#q-state'); return s && s.value ? s.value : undefined; }
  }
  function quizAdvance(useValue) {
    var q = QUIZ[quiz.step];
    if (useValue) { var v = readQuizValue(); if (v !== undefined) quiz.draft[q.key] = v; }
    if (quiz.editing) { finishQuiz('Saved.', quiz.returnTo || 'me'); return; }
    if (quiz.step >= QUIZ.length - 1) { finishQuiz('Your plan is ready.', 'home'); return; }
    quiz.step++;
    render(true);
  }
  function finishQuiz(msg, dest) {
    S.profile = quiz.draft; quiz = null; save();
    toast(msg);
    if (location.hash === '#' + dest) render(true); else location.hash = dest;
  }

  /* ---------- timeline ---------- */
  function viewTimeline() {
    var p = prof(), du = daysUntil(), sep = sepDate(), cur = windowFor(du), seen = {};
    var mine = myTasks();
    var mineIds = {}; mine.forEach(function (t) { mineIds[t.id] = true; });
    var pool = S.showAll ? TASKS : mine;
    var firstOpen = null;
    var wins = WINS.map(function (w) {
      var list = pool.filter(function (t) { return t.win === w.id; });
      if (!list.length) return '';
      var state;
      if (w.from == null) state = cur === 'anytime' ? 'now' : 'none';
      else if (du == null) state = 'none';
      else state = cur === w.id ? 'now' : windowState(w, du);
      var done = list.filter(function (t) { return S.done[t.id]; }).length;
      var left = list.length - done;
      var dates = windowDates(w, sep);
      var open = state === 'now' || (du == null && firstOpen === null && left > 0) || (w.from == null && p.role === 'veteran');
      if (open && firstOpen === null) firstOpen = w.id;
      var chips = '<span class="chip code">' + esc(w.chip) + '</span>';
      if (state === 'now') chips += '<span class="chip now">You are here</span>';
      else if (state === 'past' && left > 0) chips += '<span class="chip warn">' + left + ' left</span>';
      else if (left === 0) chips += '<span class="chip ok">All done</span>';
      var sub = '<span class="num">' + done + '/' + list.length + '</span> done' + (dates ? ' · ' + fmt(dates.start) + ' to ' + fmt(dates.end) : '');
      return '<details class="win' + (state === 'now' ? ' is-now' : state === 'past' ? ' is-past' : '') + '"' + (open ? ' open' : '') + '>' +
        '<summary><div class="win-top"><span class="win-title">' + esc(w.label) + '</span>' + chips + ICON.caret + '</div><span class="win-sub">' + sub + '</span></summary>' +
        '<div class="win-body">' + list.map(function (t) { return taskHTML(t, seen, { notMine: S.showAll && S.profile && !mineIds[t.id] }); }).join('') + '</div></details>';
    }).join('');

    var lede = !S.profile
      ? 'Showing every task. Take the 2-minute quiz to see only the ones that fit you, with real dates.'
      : (du == null ? 'Add your separation date to see when each window opens.' : 'Tasks are grouped by how far you are from separation day (' + fmt(sep) + '). Check them off as you go.');
    return '<header class="timeline-head"><p class="eyebrow">Countdown timeline</p><h1 tabindex="-1">Your timeline</h1><p class="lede">' + esc(lede) + '</p>' +
      (!S.profile ? '<div class="btn-row"><a class="btn btn-primary" href="#start">Start here</a></div>' : '') +
      (S.profile && du == null ? '<div class="btn-row"><a class="btn btn-primary" href="#start" data-action="edit-q" data-step="4">Add your date</a></div>' : '') +
      (S.profile ? progressHTML(false) : '') +
      '<div class="toggle-row">' + (S.profile ? '<label class="switch"><input type="checkbox" id="show-all" data-action="toggle-showall"' + (S.showAll ? ' checked' : '') + '> Show tasks for everyone</label>' : '<span></span>') +
      '<span class="btn-row"><a href="#deadlines">See deadlines</a><a href="#print">Print my plan</a></span></div></header>' +
      '<div class="stack">' + wins + '</div>' + footerHTML();
  }

  /* ---------- deadlines ---------- */
  function viewDeadlines() {
    var sep = sepDate(), seen = {};
    var list = computeDeadlines();
    var upcoming = list.filter(function (r) { return !r.past; }), past = list.filter(function (r) { return r.past; });
    var intro = sep
      ? 'Worked out from your separation date of ' + fmt(sep) + '. Add any of them to your calendar so they don\'t sneak up on you.'
      : 'These are the rules. Add your separation date to turn them into real dates you can put on your calendar.';
    return '<header class="stack"><p class="eyebrow">Deadlines</p><h1 tabindex="-1">Key deadlines</h1><p class="lede">' + esc(intro) + '</p>' +
      (!sep ? '<div class="btn-row"><a class="btn btn-primary" href="#start" data-action="edit-q" data-step="4">' + (S.profile ? 'Add your date' : 'Start here') + '</a></div>' : '') +
      '<p class="small"><a href="#print">Print my plan with all deadlines</a></p></header><section class="stack" aria-label="Upcoming deadlines"><div>' + (upcoming.length ? upcoming.map(function (r) { return deadlineHTML(r, seen); }).join('') : '<div class="empty">Nothing coming up.</div>') + '</div></section>' +
      (past.length ? '<section class="stack" aria-labelledby="past-h"><h2 id="past-h">Already passed</h2><div>' + past.map(function (r) { return deadlineHTML(r, seen); }).join('') + '</div></section>' : '') +
      footerHTML();
  }

  /* ---------- resources ---------- */
  var resState = { q: '', topic: 'all' };
  function viewResources() {
    var chips = [['all', 'All']].concat(TOPICS.map(function (t) { return [t.id, t.name]; })).map(function (c) {
      return '<button type="button" class="chip-btn" data-action="res-topic" data-topic="' + c[0] + '" aria-pressed="' + (resState.topic === c[0]) + '">' + esc(c[1]) + '</button>';
    }).join('');
    return libTabs('resources') + '<header class="stack"><p class="eyebrow">Resources</p><h1 tabindex="-1">Every link in one place</h1>' +
      '<p class="lede">' + RES.length + ' official and free sites, each with what it\'s for and when you\'ll need it.</p></header>' +
      '<div class="filters"><label class="search" for="res-search">' + ICON.search + '<span class="sr-only">Search resources</span>' +
      '<input id="res-search" type="search" placeholder="Search: GI Bill, TRICARE, DD-214..." value="' + esc(resState.q) + '" autocomplete="off"></label>' +
      '<div class="chip-row" role="group" aria-label="Filter by topic">' + chips + '</div></div>' +
      '<div id="res-list" aria-live="polite"></div>' + footerHTML();
  }
  function filterResources() {
    var words = resState.q.toLowerCase().split(/\s+/).filter(Boolean);
    var list = RES.filter(function (r) {
      if (resState.topic !== 'all' && r.topic !== resState.topic) return false;
      if (!words.length) return true;
      var hay = (r.name + ' ' + r.what + ' ' + r.when + ' ' + domain(r.url) + ' ' + (topicById[r.topic] || {}).name).toLowerCase();
      return words.every(function (w) { return hay.indexOf(w) >= 0; });
    });
    if (!words.length) return list;
    // sites whose name matches come first
    function nameHit(r) { var n = r.name.toLowerCase(); return words.every(function (w) { return n.indexOf(w) >= 0; }) ? 0 : 1; }
    return list.map(function (r, i) { return { r: r, k: nameHit(r), i: i }; })
      .sort(function (a, b) { return a.k - b.k || a.i - b.i; }).map(function (x) { return x.r; });
  }
  function renderResList() {
    var box = $('#res-list'); if (!box) return;
    var list = filterResources();
    if (!list.length) { box.innerHTML = '<div class="empty">No matches. Try a shorter word, or <button type="button" class="btn-link" data-action="res-clear">clear the search</button>.</div>'; return; }
    if (resState.topic === 'all' && !resState.q) {
      box.innerHTML = '<div class="stack" style="gap:2rem">' + TOPICS.map(function (t) {
        var items = list.filter(function (r) { return r.topic === t.id; });
        return '<section class="stack" aria-labelledby="rt-' + t.id + '"><div class="section-head"><h2 id="rt-' + t.id + '">' + esc(t.name) + '</h2><span class="small muted">' + items.length + ' sites</span></div><div>' +
          items.map(function (r) { return resourceHTML(r, false); }).join('') + '</div></section>';
      }).join('') + '</div>';
    } else {
      box.innerHTML = '<p class="small muted" style="margin-bottom:.6rem">' + plural(list.length, 'result') + '</p><div>' + list.map(function (r) { return resourceHTML(r, resState.topic === 'all'); }).join('') + '</div>';
    }
  }

  function viewTopic(t) {
    var guides = GUIDES.filter(function (g) { return g.topic === t.id; });
    var items = RES.filter(function (r) { return r.topic === t.id; });
    var tools = TOOLS.filter(function (x) { return x.topic === t.id; });
    return '<a class="back" href="#resources">' + ICON.back + 'All resources</a>' +
      '<header class="stack"><p class="eyebrow">Topic</p><h1 tabindex="-1">' + esc(t.name) + '</h1><p class="lede">' + esc(t.blurb) + '.</p></header>' +
      (tools.length ? '<section class="stack" aria-labelledby="tt-h"><h2 id="tt-h">Tools</h2><div class="guide-list">' + tools.map(toolCardHTML).join('') + '</div></section>' : '') +
      (guides.length ? '<section class="stack" aria-labelledby="tg-h"><h2 id="tg-h">Guides</h2><div class="guide-list">' + guides.map(guideCardHTML).join('') + '</div></section>' : '') +
      '<section class="stack" aria-labelledby="tr-h"><div class="section-head"><h2 id="tr-h">Official and free sites</h2><span class="small muted">' + items.length + ' sites</span></div><div>' +
      items.map(function (r) { return resourceHTML(r, false); }).join('') + '</div></section>' + footerHTML();
  }

  /* ---------- guides ---------- */
  function viewGuides() {
    return libTabs('guides') + '<header class="stack"><p class="eyebrow">Library</p><h1 tabindex="-1">Plain-English guides</h1>' +
      '<p class="lede">Short guides to the big stuff. Each starts with the short version, then the steps. Tap any underlined word to see what it means.</p></header>' +
      '<div class="guide-list">' + GUIDES.map(guideCardHTML).join('') + '</div>' +
      '<a class="guide-card" href="#glossary"><div class="guide-meta"><span class="chip now">Jargon decoder</span></div><h3>Military terms in plain English</h3><p>' +
      GLOSS.length + ' acronyms and terms, from BAH to VGLI, explained in a sentence or two.</p></a>' + footerHTML();
  }

  function viewGuide(g) {
    var seen = {}, t = topicById[g.topic];
    var tts = ttsSupported() ? '<div class="listen" role="group" aria-label="Read aloud">' +
      '<button type="button" class="btn btn-navy" data-action="tts-toggle" id="tts-main">' + ICON.speaker + '<span>Listen</span></button>' +
      '<button type="button" class="btn btn-ghost" data-action="tts-stop" id="tts-stop" hidden>' + ICON.stop + '<span>Stop</span></button>' +
      '<span class="rate" role="group" aria-label="Reading speed">' + [0.8, 1, 1.25, 1.5].map(function (r) {
        return '<button type="button" data-action="tts-rate" data-rate="' + r + '" aria-pressed="' + (ttsRate === r) + '">' + r + 'x</button>';
      }).join('') + '</span></div>' : '';
    // build in reading order so the first visible use of each term gets the underline
    var tldrHTML = g.tldr.map(function (x) { return '<li data-say>' + rich(x, seen) + '</li>'; }).join('');
    var sections = g.sections.map(function (s) {
      var h = '<h2 data-say>' + esc(s.h) + '</h2>';
      var body = '';
      if (s.p) body += s.p.map(function (x) { return '<p data-say>' + rich(x, seen) + '</p>'; }).join('');
      if (s.steps) body += '<ol class="steps">' + s.steps.map(function (x) { return '<li><span data-say>' + rich(x, seen) + '</span></li>'; }).join('') + '</ol>';
      if (s.list) body += '<ul>' + s.list.map(function (x) { return '<li data-say>' + rich(x, seen) + '</li>'; }).join('') + '</ul>';
      return '<section>' + h + body + '</section>';
    }).join('');
    var official = (g.official || []).map(function (id) {
      var r = resById[id]; if (!r) return '';
      return '<a href="' + esc(r.url) + '" target="_blank" rel="noopener"><span>' + esc(r.name) + '<small>' + esc(domain(r.url)) + '</small></span>' + ICON.ext + '<span class="sr-only"> (opens a new tab)</span></a>';
    }).join('');
    var idx = GUIDES.indexOf(g), nextG = GUIDES[(idx + 1) % GUIDES.length];
    return '<a class="back" href="#guides">' + ICON.back + 'All guides</a>' +
      '<article class="guide" id="guide-body"><header class="guide-head"><div class="guide-meta">' + (t ? '<span class="chip">' + esc(t.name) + '</span>' : '') +
      '<span class="small muted">' + g.minutes + ' min read</span></div><h1 tabindex="-1" data-say>' + esc(g.title) + '</h1></header>' + tts +
      '<div class="btn-row no-print"><button type="button" class="btn btn-ghost" data-action="print">' + ICON.print + 'Print this guide</button></div>' +
      '<aside class="tldr" aria-labelledby="tldr-h"><div class="tldr-label" id="tldr-h" data-say>The short version</div><ul>' + tldrHTML + '</ul></aside>' +
      '<div class="prose">' + sections + '</div>' +
      '<section class="need" aria-labelledby="need-h"><h2 id="need-h" style="font-size:var(--step-2)" data-say>What you\'ll need</h2><ul>' +
      g.need.map(function (x) { return '<li data-say>' + rich(x, seen) + '</li>'; }).join('') + '</ul></section>' +
      (g.tool && toolById[g.tool] ? '<a class="guide-card no-print" href="#tool-' + g.tool + '"><span class="eyebrow">Try the tool</span><h3>' + esc(toolById[g.tool].name) + '</h3><p>' + esc(toolById[g.tool].blurb) + '</p></a>' : '') +
      (official ? '<section class="stack" aria-labelledby="off-h"><h2 id="off-h" style="font-size:var(--step-2)">Official pages</h2><div class="official">' + official + '</div></section>' : '') +
      '<a class="guide-card no-print" href="#guide-' + nextG.id + '"><span class="eyebrow">Next guide</span><h3>' + esc(nextG.title) + '</h3></a>' +
      '</article>' + footerHTML();
  }

  /* ---------- glossary ---------- */
  var glossQ = '';
  function viewGlossary() {
    return libTabs('glossary') + '<header class="stack"><p class="eyebrow">Jargon decoder</p><h1 tabindex="-1">Military terms in plain English</h1>' +
      '<p class="lede">The acronyms you\'ll hear most during the transition. In the guides, tap any underlined word for its meaning.</p></header>' +
      '<label class="search" for="gloss-search">' + ICON.search + '<span class="sr-only">Search terms</span><input id="gloss-search" type="search" placeholder="Search terms, like TAMP or GI Bill" value="' + esc(glossQ) + '" autocomplete="off"></label>' +
      '<div id="gloss-list" aria-live="polite"></div>' + footerHTML();
  }
  function renderGlossList() {
    var box = $('#gloss-list'); if (!box) return;
    var q = glossQ.toLowerCase().trim();
    var list = GLOSS.slice().sort(function (a, b) { return a.term.toLowerCase().localeCompare(b.term.toLowerCase()); })
      .filter(function (g) { return !q || (g.term + ' ' + g.def + ' ' + g.match.join(' ')).toLowerCase().indexOf(q) >= 0; });
    if (!list.length) { box.innerHTML = '<div class="empty">No terms match "' + esc(glossQ) + '".</div>'; return; }
    var html = '', letter = '';
    list.forEach(function (g) {
      var L = g.term.charAt(0).toUpperCase();
      if (L !== letter) { if (letter) html += '</dl>'; letter = L; html += '<div class="letter" aria-hidden="true">' + esc(L) + '</div><dl class="gloss">'; }
      html += '<div class="gloss-item" id="term-' + g.id + '"><dt>' + esc(g.term) + '</dt><dd>' + esc(g.def) + '</dd></div>';
    });
    box.innerHTML = html + '</dl>';
  }

  /* ---------- me ---------- */
  var resetAsk = false;
  function readingControlsHTML() {
    var p = S.prefs;
    function pressed(a, b) { return ' aria-pressed="' + (a === b) + '"'; }
    return '<div class="controls">' +
      '<div class="control"><span class="control-label" id="rc-size">Text size</span><div class="seg" role="group" aria-labelledby="rc-size">' +
      [1, 2, 3, 4].map(function (n) { return '<button type="button" data-action="set-size" data-size="' + n + '"' + pressed(p.size, n) + ' aria-label="Text size ' + n + ' of 4"><span class="size-a" style="font-size:' + (0.85 + n * 0.17) + 'rem">A</span></button>'; }).join('') + '</div></div>' +
      '<label class="switch"><input type="checkbox" data-action="toggle-font" aria-label="Easy-read font"' + (p.font === 'easy' ? ' checked' : '') + '> Easy-read font (Atkinson Hyperlegible)</label>' +
      '<label class="switch"><input type="checkbox" data-action="toggle-contrast" aria-label="High contrast"' + (p.contrast === 'high' ? ' checked' : '') + '> High contrast</label>' +
      '<div class="control"><span class="control-label" id="rc-theme">Theme</span><div class="seg" role="group" aria-labelledby="rc-theme">' +
      [['auto', 'Match my device'], ['light', 'Light'], ['dark', 'Dark']].map(function (t) { return '<button type="button" data-action="set-theme" data-theme-choice="' + t[0] + '"' + pressed(p.theme, t[0]) + '>' + t[1] + '</button>'; }).join('') +
      '</div></div></div>';
  }
  function syncReadingControls() {
    var p = S.prefs;
    $$('[data-action="set-size"]').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-size') === p.size)); });
    $$('[data-action="set-theme"]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-theme-choice') === p.theme)); });
    $$('[data-action="toggle-font"]').forEach(function (b) { b.checked = p.font === 'easy'; });
    $$('[data-action="toggle-contrast"]').forEach(function (b) { b.checked = p.contrast === 'high'; });
  }

  function viewMe() {
    var p = prof();
    var rows = '';
    if (S.profile) {
      var vals = [
        ['Who you are', LABELS.role[p.role]], ['Branch', LABELS.branch[p.branch]], ['Component', LABELS.component[p.component]],
        ['How you\'re leaving', LABELS.sepType[p.sepType]], ['Separation date', parseYMD(p.sepDate) ? fmt(parseYMD(p.sepDate)) : null],
        ['State', stateName[p.state]], ['Household', (p.family || []).map(function (f) { return LABELS.family[f] || (f === 'none' ? 'Just me' : f); }).join(', ')],
        ['VA claim', LABELS.claim[p.claim]], ['What\'s next', (p.goals || []).map(function (g) { return LABELS.goals[g]; }).join(', ')]
      ];
      rows = '<div class="kv">' + vals.map(function (v, i) {
        return '<div class="kv-row"><span class="kv-k">' + esc(v[0]) + '</span><span class="kv-v">' + (v[1] ? esc(v[1]) : '<span class="muted">Not answered</span>') + '</span>' +
          '<button type="button" class="btn-link" data-action="edit-q" data-step="' + i + '" aria-label="Change ' + esc(v[0]) + '">Change</button></div>';
      }).join('') + '</div>';
    } else {
      rows = '<div class="card stack"><p>You haven\'t built your plan yet. It takes about 2 minutes.</p><div class="btn-row"><a class="btn btn-primary" href="#start">Start here</a></div></div>';
    }
    var storage = storageOK
      ? '<p>Your answers, checked tasks and reading settings are saved <strong>only in this browser on this device</strong>. Nothing is sent anywhere. Clearing your browser data erases them.</p>'
      : '<p class="notice">This browser isn\'t letting the app save right now (for example, in a private window). Everything works, but your progress resets when you close the page.</p>';
    var reset = resetAsk
      ? '<div class="confirm" role="alert"><p><strong>Erase everything?</strong> This deletes your answers, checked tasks and reading settings from this device. It can\'t be undone.</p>' +
        '<div class="btn-row"><button type="button" class="btn btn-danger" data-action="reset-confirm">Yes, erase everything</button><button type="button" class="btn btn-ghost" data-action="reset-cancel">Keep my data</button></div></div>'
      : '<div class="btn-row"><button type="button" class="btn btn-ghost" data-action="reset-ask">Erase my data</button></div>';
    return '<header class="stack"><p class="eyebrow">Me</p><h1 tabindex="-1">Your plan and settings</h1></header>' +
      '<section class="stack" aria-labelledby="me-p"><div class="section-head"><h2 id="me-p">Your answers</h2>' + (S.profile ? '<span class="btn-row"><a href="#print">Print my plan</a><a href="#start" data-action="redo-quiz">Redo the quiz</a></span>' : '') + '</div>' + rows + '</section>' +
      '<section class="stack" aria-labelledby="me-r"><h2 id="me-r">Reading settings</h2><div class="card">' + readingControlsHTML() + '</div></section>' +
      '<section class="stack" aria-labelledby="me-d"><h2 id="me-d">Your data</h2>' + storage + reset + '</section>' +
      '<section class="stack" aria-labelledby="me-a"><h2 id="me-a">About Next Mission</h2><p>A free, one-stop guide for service members, veterans and families leaving the military. This is a prototype, built in phases. It has 11 calculators and finders and a printable plan.</p>' +
      '<p class="muted small">Not affiliated with DoD, the VA or any branch. Information can change. Always confirm with the official source. Rules and links checked ' + CHECKED_ON + '.</p></section>';
  }

  /* ---------- help ---------- */
  function contactBlock(how, num, actions) {
    return '<div class="contact"><span class="contact-how">' + esc(how) + '</span><span class="contact-num num">' + esc(num) + '</span><div class="btn-row">' + actions + '</div></div>';
  }
  function crisisContacts() {
    return contactBlock('Call', '988, then press 1',
        '<a class="btn btn-primary" href="tel:988">' + ICON.phone + 'Call 988</a><button type="button" class="btn btn-ghost" data-action="copy" data-copy="988">' + ICON.copy + 'Copy</button>') +
      contactBlock('Text', '838255',
        '<a class="btn btn-ghost" href="sms:838255">' + ICON.chat + 'Text</a><button type="button" class="btn btn-ghost" data-action="copy" data-copy="838255">' + ICON.copy + 'Copy</button>') +
      contactBlock('Chat online', 'VeteransCrisisLine.net',
        '<a class="btn btn-ghost" href="https://www.veteranscrisisline.net/get-help-now/chat/" target="_blank" rel="noopener">' + ICON.chat + 'Open chat' + ICON.ext + '</a>');
  }
  function viewHelp() {
    var more = [
      ['Military OneSource (24/7)', '800-342-9647', 'Free counseling and help for members and families, up to 365 days after separation.'],
      ['Vet Center Call Center (24/7)', '877-927-8387', 'Talk with another combat veteran or family member about readjusting.'],
      ['Homeless veterans hotline (24/7)', '877-424-3838', 'Help right away if you or a veteran you know might lose housing.']
    ].map(function (c) {
      return '<div class="contact-light"><span class="contact-how">' + esc(c[0]) + '</span><span class="contact-num num">' + esc(c[1]) + '</span><p class="small muted">' + esc(c[2]) +
        '</p><div class="btn-row"><button type="button" class="btn btn-ghost" data-action="copy" data-copy="' + esc(c[1]) + '">' + ICON.copy + 'Copy number</button></div></div>';
    }).join('');
    var items = RES.filter(function (r) { return r.topic === 'help'; });
    return '<section class="crisis-card" aria-labelledby="help-h"><p class="eyebrow" style="color:var(--gold)">Veterans Crisis Line</p><h1 id="help-h" tabindex="-1">Need to talk now?</h1>' +
      '<p class="muted">Free, confidential, 24/7. For veterans, service members, Guard and Reserve, and the people who love them. You don\'t need to be enrolled in VA benefits.</p>' +
      crisisContacts() + '<p class="small muted">In immediate danger? Call 911. Deaf or hard of hearing: use your relay service, or dial 711 then 988.</p></section>' +
      '<section class="stack" aria-labelledby="more-h"><h2 id="more-h">More support lines</h2>' + more + '</section>' +
      '<section class="stack" aria-labelledby="hr-h"><div class="section-head"><h2 id="hr-h">Support and free help</h2><a href="#guide-free-help">Guide: where to get free help</a></div><div>' +
      items.map(function (r) { return resourceHTML(r, false); }).join('') + '</div></section>' + footerHTML();
  }

  /* ---------- printable plan (Phase 3) ---------- */
  function viewPrint() {
    var p = prof(), sep = sepDate();
    var about = S.profile ? [
      ['Who', LABELS.role[p.role]], ['Branch', LABELS.branch[p.branch]], ['Component', LABELS.component[p.component]],
      ['How leaving', LABELS.sepType[p.sepType]], ['Separation date', sep ? fmt(sep) : 'Not set yet'], ['State', stateName[p.state]]
    ].filter(function (x) { return x[1]; }) : [];
    var dls = computeDeadlines();
    var dlRows = dls.map(function (r) {
      var d = r.d, when = r.date ? (d.kind === 'window' ? fmt(r.date) + ' to ' + fmt(r.end) : fmt(r.date)) : relText(d);
      return '<tr><td class="num">' + esc(when) + '</td><td>' + esc(d.title) + '</td><td>' + esc(r.status || '') + '</td></tr>';
    }).join('');
    var mine = myTasks();
    var winHTML = WINS.map(function (w) {
      var list = mine.filter(function (t) { return t.win === w.id; });
      if (!list.length) return '';
      var dates = windowDates(w, sep);
      return '<section class="print-win"><h3>' + esc(w.label) + (dates ? ' <span class="muted small">(' + fmt(dates.start) + ' to ' + fmt(dates.end) + ')</span>' : '') + '</h3><ul class="print-tasks">' +
        list.map(function (t) {
          var done = !!S.done[t.id];
          return '<li' + (done ? ' class="is-done"' : '') + '><span class="box" aria-hidden="true">' + (done ? '&#9745;' : '&#9744;') + '</span><span><strong>' + esc(t.title) + '</strong>' +
            (done ? ' <span class="small muted">(done)</span>' : '') + '<br><span class="small muted">' + esc(t.why) + '</span></span></li>';
        }).join('') + '</ul></section>';
    }).join('');
    var r = S.results || {}, nums = [];
    if (r.va) nums.push(['VA disability pay', r.va.rating + '%, ' + money(r.va.monthly) + ' a month']);
    if (r.retirement) nums.push(['Retired pay estimate', money0(r.retirement.gross) + ' a month before taxes']);
    if (r.salary) nums.push(['Salary to break even', money0(r.salary.needed) + ' a year']);
    if (r.budget) nums.push(['Cash runway', r.budget.covered ? 'Covered' : plural(r.budget.months, 'month')]);
    var pr = progress();
    function dl(rows) { return '<dl class="result-lines">' + rows.map(function (x) { return '<div><dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd></div>'; }).join('') + '</dl>'; }
    return '<div class="no-print stack"><a class="back" href="#timeline">' + ICON.back + 'Back to your timeline</a>' +
      '<div class="btn-row"><button type="button" class="btn btn-primary" data-action="print">' + ICON.print + 'Print or save as PDF</button></div>' +
      '<p class="small muted">Your browser\'s print window opens. Choose a printer, or pick "Save as PDF" to keep a copy.</p></div>' +
      '<article class="print-doc"><header class="stack"><p class="eyebrow">Next Mission</p><h1 tabindex="-1">My transition plan</h1>' +
      '<p class="muted small">Printed ' + fmt(today()) + (S.profile ? '. ' + pr.done + ' of ' + pr.total + ' tasks done.' : '') + '</p></header>' +
      (!S.profile ? '<p class="notice no-print">You haven\'t built your plan yet, so this shows every task. <a href="#start">Take the 2-minute quiz</a> for a plan that fits you.</p>' : '') +
      (about.length ? '<section><h2>About me</h2>' + dl(about) + '</section>' : '') +
      '<section><h2>Key deadlines</h2>' + (dls.length ? '<div class="table-wrap"><table class="data"><thead><tr><th scope="col">When</th><th scope="col">Deadline</th><th scope="col">Status</th></tr></thead><tbody>' + dlRows + '</tbody></table></div>' : '<p>No deadlines for your answers.</p>') + '</section>' +
      (nums.length ? '<section><h2>My numbers</h2>' + dl(nums) + '</section>' : '') +
      '<section><h2>My checklist</h2>' + winHTML + '</section>' +
      '<section class="print-help"><h2>Need to talk now?</h2><p><strong>Veterans Crisis Line:</strong> dial 988, then press 1. Text 838255. Chat at VeteransCrisisLine.net. Free and confidential, 24/7, for veterans, service members and families.</p></section>' +
      '<p class="small muted">Not affiliated with DoD, the VA or any military branch. Confirm details with the official source. Rules checked ' + CHECKED_ON + '.</p></article>';
  }

  function viewNotFound() {
    return '<header class="stack"><h1 tabindex="-1">That page moved</h1><p class="lede">Try the home screen or the resource directory.</p><div class="btn-row"><a class="btn btn-primary" href="#home">Go home</a><a class="btn btn-ghost" href="#resources">Resources</a></div></header>';
  }

  /* ---------- tools (Phase 2) ---------- */
  var TOOL_GROUPS = [['benefits', 'Benefits'], ['health', 'Health'], ['career', 'Career and school'], ['money', 'Money and moving']];
  var CTX = null;
  function ctxObj() {
    if (!CTX) {
      CTX = { save: save, esc: esc, prof: prof, sepDate: sepDate, hasFamily: hasFamily, today: today, addDays: addDays, diffDays: diffDays,
        fmt: fmt, parseYMD: parseYMD, ICON: ICON, resById: resById,
        saveResult: function (k, o) { S.results = S.results || {}; o.date = iso(today()); S.results[k] = o; save(); } };
    }
    CTX.S = S;
    return CTX;
  }
  function toolCardHTML(t) {
    var g = TOOL_GROUPS.filter(function (x) { return x[0] === t.topic; })[0];
    var saved = S.tools && S.tools[t.id] && !S.tools[t.id].example ? '<span class="chip ok">' + ICON.check + 'Your numbers saved</span>' : '';
    return '<a class="guide-card" href="#tool-' + t.id + '"><div class="guide-meta"><span class="chip">' + esc(g ? g[1] : 'Tool') + '</span>' + saved + '</div><h3>' + esc(t.name) + '</h3><p>' + esc(t.blurb) + '</p></a>';
  }
  function viewTools() {
    return '<header class="stack"><p class="eyebrow">Tools</p><h1 tabindex="-1">Run the numbers</h1><p class="lede">Eleven calculators and finders for pay, retirement, benefits, school, jobs and where to live. What you type stays on this device.</p></header>' +
      TOOL_GROUPS.map(function (g) {
        var list = TOOLS.filter(function (t) { return t.topic === g[0]; });
        return list.length ? '<section class="stack" aria-labelledby="tg-' + g[0] + '"><h2 id="tg-' + g[0] + '">' + esc(g[1]) + '</h2><div class="guide-list">' + list.map(toolCardHTML).join('') + '</div></section>' : '';
      }).join('') + footerHTML();
  }
  function viewTool(t) {
    var g = TOOL_GROUPS.filter(function (x) { return x[0] === t.topic; })[0], c = ctxObj();
    return '<a class="back" href="#tools">' + ICON.back + 'All tools</a><header class="stack"><p class="eyebrow">' + esc(g ? g[1] : 'Tool') + '</p><h1 tabindex="-1">' + esc(t.name) + '</h1><p class="lede">' + esc(t.intro) + '</p></header>' +
      '<div class="tool" data-tool="' + t.id + '">' + t.render(c) + '</div><p class="small muted tool-source">' + t.source(c) + '</p>' + footerHTML();
  }
  function numbersHTML() {
    var r = S.results || {}, cards = [];
    if (r.va) cards.push(['va', 'VA disability pay', r.va.rating + '%', r.va.monthly ? money(r.va.monthly) + ' a month' : 'No monthly payment at 0%']);
    if (r.salary) cards.push(['salary', 'Salary you need', money0(r.salary.needed), 'a year to break even']);
    if (r.budget) cards.push(['budget', 'Cash runway', r.budget.covered ? 'Covered' : (r.budget.months < 1 ? 'Under 1 month' : plural(r.budget.months, 'month')), r.budget.covered ? 'Your cash covers the gap' : 'before your savings run out']);
    if (r.retirement) cards.push(['retirement', 'Retired pay', money0(r.retirement.gross) + '/mo', r.retirement.pct + '% of your High-3, before taxes']);
    var body;
    if (cards.length) {
      body = cards.map(function (c) { return '<a class="num-card" href="#tool-' + c[0] + '"><span class="num-label">' + esc(c[1]) + '</span><span class="num-big num">' + esc(c[2]) + '</span><span class="small muted">' + esc(c[3]) + '</span></a>'; }).join('');
    } else {
      body = ['va', 'salary', 'budget'].map(function (id) {
        var t = toolById[id];
        return t ? '<a class="num-card" href="#tool-' + id + '"><span class="num-label">' + esc(t.name) + '</span><span class="small muted">' + esc(t.blurb) + '</span><span class="small link-like">Run it' + ICON.arrow + '</span></a>' : '';
      }).join('');
    }
    return '<section class="stack" aria-labelledby="nums-h"><div class="section-head"><h2 id="nums-h">Your numbers</h2><a href="#tools">All tools</a></div><div class="num-cards">' + body + '</div>' +
      (cards.length ? '' : '<p class="small muted">Run these and your results show up here.</p>') + '</section>';
  }
  function libTabs(active) {
    return '<nav class="subtabs" aria-label="Library sections">' + [['guides', 'Guides'], ['resources', 'Resources'], ['glossary', 'Jargon decoder']].map(function (t) {
      return '<a href="#' + t[0] + '"' + (t[0] === active ? ' aria-current="page"' : '') + '>' + t[1] + '</a>';
    }).join('') + '</nav>';
  }

  /* ===================== router ===================== */
  var app = $('#app');
  var firstRender = true;
  function currentRoute() { return (location.hash || '').replace(/^#/, '') || 'home'; }
  function render(focusHeading) {
    ttsStop();
    var h = currentRoute(), html, nav = h;
    if (h === 'home') html = viewHome();
    else if (h === 'start') { html = viewStart(); nav = ''; }
    else if (h === 'timeline') html = viewTimeline();
    else if (h === 'deadlines') { html = viewDeadlines(); nav = 'timeline'; }
    else if (h === 'resources') { html = viewResources(); nav = 'library'; }
    else if (h === 'guides' || h === 'library') { html = viewGuides(); nav = 'library'; }
    else if (h === 'glossary') { html = viewGlossary(); nav = 'library'; }
    else if (h === 'tools') html = viewTools();
    else if (h.indexOf('tool-') === 0 && toolById[h.slice(5)]) { html = viewTool(toolById[h.slice(5)]); nav = 'tools'; }
    else if (h === 'me') html = viewMe();
    else if (h === 'help') { html = viewHelp(); nav = ''; }
    else if (h === 'print') { html = viewPrint(); nav = ''; }
    else if (h.indexOf('guide-') === 0 && guideById[h.slice(6)]) { html = viewGuide(guideById[h.slice(6)]); nav = 'library'; }
    else if (h.indexOf('topic-') === 0 && topicById[h.slice(6)]) { html = viewTopic(topicById[h.slice(6)]); nav = 'library'; }
    else { html = viewNotFound(); nav = ''; }
    app.innerHTML = html;
    $$('[data-nav]').forEach(function (a) { if (a.getAttribute('data-nav') === nav) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (h === 'resources') renderResList();
    if (h === 'glossary') renderGlossList();
    if (h.indexOf('tool-') === 0 && toolById[h.slice(5)]) { var troot = $('[data-tool]'); if (troot) toolById[h.slice(5)].update(ctxObj(), troot, true); }
    if (!firstRender && focusHeading !== false) {
      window.scrollTo(0, 0);
      var hd = $('#app h1');
      if (hd) { if (!hd.hasAttribute('tabindex')) hd.setAttribute('tabindex', '-1'); try { hd.focus({ preventScroll: true }); } catch (e) { hd.focus(); } }
    }
    firstRender = false;
  }
  window.addEventListener('hashchange', function () { closeSheet(true); render(true); });

  /* ===================== sheets (pop-up panels) ===================== */
  var sheetRoot = $('#sheet-root'), lastFocus = null;
  function openSheet(title, inner, opts) {
    opts = opts || {};
    lastFocus = document.activeElement;
    sheetRoot.innerHTML = '<div class="sheet-backdrop" data-backdrop><div class="sheet' + (opts.dark ? ' dark' : '') + '" role="dialog" aria-modal="true" aria-labelledby="sheet-title">' +
      '<div class="sheet-head"><h2 id="sheet-title" tabindex="-1" style="font-size:var(--step-3)">' + title + '</h2><button type="button" class="sheet-close" data-action="close-sheet" aria-label="Close">&times;</button></div>' +
      inner + '</div></div>';
    var t = $('#sheet-title'); if (t) t.focus();
  }
  function closeSheet(silent) {
    if (!sheetRoot.innerHTML) return;
    sheetRoot.innerHTML = '';
    if (!silent && lastFocus && document.contains(lastFocus)) lastFocus.focus();
  }
  function openCrisis() {
    openSheet('Need to talk now?', '<p class="muted">Veterans Crisis Line: free, confidential, 24/7, for veterans, service members and families.</p>' + crisisContacts() +
      '<p class="small muted">In immediate danger? Call 911.</p><a href="#help" data-action="close-sheet-go">More support lines and resources</a>', { dark: true });
  }
  function openReading() {
    openSheet('Reading settings', readingControlsHTML() + '<div class="btn-row"><button type="button" class="btn btn-primary" data-action="close-sheet">Done</button></div>');
  }
  function openTerm(id) {
    var g = termById[id]; if (!g) return;
    openSheet(esc(g.term), '<p style="font-size:var(--step-1)">' + esc(g.def) + '</p><div class="btn-row"><button type="button" class="btn btn-primary" data-action="close-sheet">Got it</button>' +
      '<a class="btn btn-ghost" href="#glossary" data-action="close-sheet-go">All terms</a></div>');
  }

  /* ===================== read-aloud ===================== */
  var ttsRate = 1, ttsState = 'idle', ttsChunks = [], ttsIdx = 0, ttsToken = 0;
  function ttsSupported() { return 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window; }
  function ttsMark(el) {
    $$('.speaking').forEach(function (x) { x.classList.remove('speaking'); });
    if (el) { el.classList.add('speaking'); try { el.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' }); } catch (e) { /* older browsers */ } }
  }
  function ttsUI() {
    var main = $('#tts-main'), stop = $('#tts-stop');
    if (!main) return;
    main.innerHTML = ttsState === 'playing' ? ICON.pause + '<span>Pause</span>' : ICON.speaker + '<span>' + (ttsState === 'paused' ? 'Resume' : 'Listen') + '</span>';
    if (stop) stop.hidden = ttsState === 'idle';
  }
  function ttsSpeak() {
    if (ttsIdx >= ttsChunks.length) { ttsStop(); return; }
    var token = ++ttsToken, c = ttsChunks[ttsIdx];
    ttsMark(c.el);
    var u = new SpeechSynthesisUtterance(c.text);
    u.rate = ttsRate; u.lang = 'en-US';
    u.onend = function () { if (token !== ttsToken || ttsState !== 'playing') return; ttsIdx++; ttsSpeak(); };
    u.onerror = function (e) { if (token !== ttsToken || ttsState !== 'playing') return; if (e && (e.error === 'interrupted' || e.error === 'canceled')) return; ttsIdx++; ttsSpeak(); };
    window.speechSynthesis.speak(u);
  }
  function ttsPlay() {
    if (!ttsSupported()) return;
    if (ttsState === 'idle') {
      ttsChunks = $$('#guide-body [data-say]').map(function (el) { return { el: el, text: el.textContent.replace(/\s+/g, ' ').trim() }; }).filter(function (c) { return c.text; });
      ttsIdx = 0;
    }
    ttsState = 'playing';
    window.speechSynthesis.cancel();
    ttsSpeak(); ttsUI();
  }
  function ttsPause() { ttsState = 'paused'; ttsToken++; window.speechSynthesis.cancel(); ttsUI(); }
  function ttsStop() {
    if (ttsState === 'idle' && !ttsChunks.length) return;
    ttsState = 'idle'; ttsToken++; ttsChunks = []; ttsIdx = 0;
    try { window.speechSynthesis.cancel(); } catch (e) { /* not supported */ }
    ttsMark(null); ttsUI();
  }

  /* ===================== toast & copy ===================== */
  var toastEl = $('#toast'), toastTimer = null;
  function toast(msg) { toastEl.textContent = msg; clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.textContent = ''; }, 2800); }
  function copyText(text, btn) {
    function fallback() {
      var box = btn && btn.closest('.contact, .contact-light');
      var el = box && box.querySelector('.contact-num');
      if (el) { var r = document.createRange(); r.selectNodeContents(el); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); }
      toast('Number selected: ' + text);
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { toast('Copied ' + text); }, fallback);
      else fallback();
    } catch (e) { fallback(); }
  }

  /* ===================== events ===================== */
  function updateProgressInPlace() {
    var pr = progress();
    $$('.progress').forEach(function (box) {
      var nums = box.querySelectorAll('.num'); if (nums.length >= 2) { nums[0].textContent = pr.done; nums[1].textContent = pr.total; }
      var bar = box.querySelector('[role="progressbar"]'); if (bar) bar.setAttribute('aria-valuenow', pr.pct);
      var fill = box.querySelector('.bar > span'); if (fill) fill.style.width = pr.pct + '%';
    });
  }

  document.addEventListener('click', function (e) {
    var term = e.target.closest('.term');
    if (term) { e.preventDefault(); openTerm(term.getAttribute('data-term')); return; }
    if (e.target.hasAttribute && e.target.hasAttribute('data-backdrop')) { closeSheet(); return; }
    var ta = e.target.closest('[data-tool-action]');
    if (ta) {
      var troot = ta.closest('[data-tool]'), tl = troot && toolById[troot.getAttribute('data-tool')];
      if (tl && tl.action) { e.preventDefault(); tl.action(ctxObj(), troot, ta.getAttribute('data-tool-action'), ta); }
      return;
    }
    var el = e.target.closest('[data-action]');
    if (!el) return;
    var a = el.getAttribute('data-action');
    switch (a) {
      case 'skip': var m = $('#main'); if (m) m.focus(); break;
      case 'open-crisis': openCrisis(); break;
      case 'open-reading': openReading(); break;
      case 'close-sheet': closeSheet(); break;
      case 'close-sheet-go': closeSheet(true); break; // the link itself navigates
      case 'set-size': S.prefs.size = +el.getAttribute('data-size'); save(); applyPrefs(); syncReadingControls(); break;
      case 'set-theme': S.prefs.theme = el.getAttribute('data-theme-choice'); save(); applyPrefs(); syncReadingControls(); break;
      case 'copy': copyText(el.getAttribute('data-copy'), el); break;
      case 'edit-q':
        e.preventDefault();
        if (S.profile) startQuiz(+el.getAttribute('data-step'), true); else startQuiz(0, false);
        if (location.hash === '#start') render(true); else location.hash = 'start';
        break;
      case 'redo-quiz':
        e.preventDefault(); startQuiz(0, false);
        if (location.hash === '#start') render(true); else location.hash = 'start';
        break;
      case 'quiz-next': quizAdvance(true); break;
      case 'quiz-skip': quizAdvance(false); break;
      case 'quiz-back':
        if (quiz && quiz.editing) { var back = quiz.returnTo || 'me'; quiz = null; location.hash = back; }
        else if (quiz && quiz.step > 0) { quiz.step--; render(true); }
        else { quiz = null; location.hash = 'home'; }
        break;
      case 'res-topic': resState.topic = el.getAttribute('data-topic');
        $$('[data-action="res-topic"]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === el)); }); renderResList(); break;
      case 'res-clear': resState.q = ''; var rs = $('#res-search'); if (rs) { rs.value = ''; rs.focus(); } renderResList(); break;
      case 'reset-ask': resetAsk = true; render(false); var c = $('[data-action="reset-confirm"]'); if (c) c.focus(); break;
      case 'reset-cancel': resetAsk = false; render(false); break;
      case 'reset-confirm':
        S.profile = null; S.done = {}; S.showAll = false; S.prefs = Object.assign({}, DEFAULT_PREFS); S.results = {}; S.tools = {};
        try { if (storageOK) localStorage.removeItem(KEY); } catch (err) { /* ignore */ }
        resetAsk = false; applyPrefs(); toast('Your data was erased from this device.'); location.hash = 'home'; render(true); break;
      case 'tts-toggle': if (ttsState === 'playing') ttsPause(); else ttsPlay(); break;
      case 'tts-stop': ttsStop(); break;
      case 'print': ttsStop(); try { window.print(); } catch (err) { toast('Printing isn\'t available here.'); } break;
      case 'tts-rate':
        ttsRate = +el.getAttribute('data-rate');
        $$('[data-action="tts-rate"]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === el)); });
        if (ttsState === 'playing') { ttsToken++; window.speechSynthesis.cancel(); ttsSpeak(); }
        break;
    }
  });

  function isChoice(t) { return t.tagName === 'SELECT' || t.type === 'radio' || t.type === 'checkbox'; }
  document.addEventListener('change', function (e) {
    var t = e.target;
    var troot = t.closest && t.closest('[data-tool]');
    if (troot) {
      var tl = toolById[troot.getAttribute('data-tool')];
      if (tl && isChoice(t)) tl.update(ctxObj(), troot, false);
      return;
    }
    if (t.classList.contains('task-check')) {
      var id = t.getAttribute('data-id');
      if (t.checked) S.done[id] = true; else delete S.done[id];
      save();
      $$('.task-check[data-id="' + id + '"]').forEach(function (x) { x.checked = t.checked; var row = x.closest('.task'); if (row) row.classList.toggle('is-done', t.checked); });
      updateProgressInPlace();
      if (t.checked) toast('Done. Nice work.');
      return;
    }
    var a = t.getAttribute('data-action');
    if (a === 'toggle-showall') { S.showAll = t.checked; save(); render(false); var sw = $('#show-all'); if (sw) sw.focus(); return; }
    if (a === 'toggle-font') { S.prefs.font = t.checked ? 'easy' : 'standard'; save(); applyPrefs(); syncReadingControls(); return; }
    if (a === 'toggle-contrast') { S.prefs.contrast = t.checked ? 'high' : 'normal'; save(); applyPrefs(); syncReadingControls(); return; }
    if (t.name === 'q' && t.type === 'checkbox') {
      var ex = t.getAttribute('data-exclusive');
      if (ex && t.checked) {
        $$('#q-opts input').forEach(function (x) { if (x !== t && (t.value === ex || x.value === ex)) x.checked = false; });
      }
    }
  });

  document.addEventListener('input', function (e) {
    var troot = e.target.closest && e.target.closest('[data-tool]');
    if (troot) {
      var tl = toolById[troot.getAttribute('data-tool')];
      if (tl && !isChoice(e.target)) tl.update(ctxObj(), troot, false);
      return;
    }
    if (e.target.id === 'res-search') { resState.q = e.target.value; renderResList(); }
    if (e.target.id === 'gloss-search') { glossQ = e.target.value; renderGlossList(); }
  });

  document.addEventListener('keydown', function (e) {
    if (!sheetRoot.innerHTML) {
      if (e.key === 'Enter' && quiz && currentRoute() === 'start' && e.target && e.target.matches && e.target.matches('#q-date, #q-state')) { e.preventDefault(); quizAdvance(true); }
      return;
    }
    if (e.key === 'Escape') { e.preventDefault(); closeSheet(); return; }
    if (e.key === 'Tab') {
      var f = $$('.sheet a[href], .sheet button, .sheet input, .sheet [tabindex="-1"]').filter(function (x) { return !x.hidden; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  window.addEventListener('pagehide', function () { try { window.speechSynthesis.cancel(); } catch (e) { /* ignore */ } });

  /* ===================== start ===================== */
  applyPrefs();
  if (window.NM_TOOLS_SET_CTX) window.NM_TOOLS_SET_CTX(ctxObj());
  render(false);
})();
