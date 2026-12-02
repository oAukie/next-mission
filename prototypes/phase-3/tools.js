/* Next Mission: Phase 2 tools (calculators and finders).
   Each tool: id, topic, name, blurb, intro, source(ctx), render(ctx) -> HTML, update(ctx, root, initial), action(ctx, root, name, el).
   ctx is handed in by app.js. Inputs and results are saved only in this browser. */
(function () {
  'use strict';
  var RATES = window.NM_RATES || {};
  var STATES = window.NM_STATES || [];
  var FIELDS = window.NM_FIELDS || [];
  var JOBS = window.NM_JOBS || [];
  var RESUME = window.NM_RESUME || [];
  var COOL = window.NM_COOL || {};
  var SRC = window.NM_STATE_SOURCES || {};
  var stateBy = {}; STATES.forEach(function (s) { stateBy[s.code] = s; });
  var fieldBy = {}; FIELDS.forEach(function (f) { fieldBy[f.id] = f; });
  var BRANCH = { army: 'Army', navy: 'Navy', airforce: 'Air Force', marines: 'Marine Corps', spaceforce: 'Space Force', coastguard: 'Coast Guard' };
  var C = null; // current ctx

  /* ---------- small helpers ---------- */
  var usd2 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
  var usd0 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  function money(x) { return usd2.format(x || 0); }
  function money0(x) { return usd0.format(Math.round(x || 0)); }
  function num(v) { var x = parseFloat(String(v == null ? '' : v).replace(/[^0-9.\-]/g, '')); return isFinite(x) ? x : 0; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(root, sel) { return root.querySelector(sel); }
  function val(root, id) { var el = root.querySelector('#' + id); return el ? el.value : ''; }
  function radioVal(root, name) { var c = root.querySelector('input[name="' + name + '"]:checked'); return c ? c.value : ''; }
  function ext(url, label) { return '<a href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(label) + C.ICON.ext + '<span class="sr-only"> (opens a new tab)</span></a>'; }
  function resLink(id, label) { var r = C.resById[id]; return r ? ext(r.url, label || r.name) : ''; }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }

  function field(id, label, control, hint) {
    return '<div class="field"><label for="' + id + '">' + label + '</label>' + control + (hint ? '<p class="hint" id="' + id + '-hint">' + hint + '</p>' : '') + '</div>';
  }
  function plain(x) { if (x === '' || x == null) return ''; var n = Math.round(num(x) * 100) / 100; return String(n); }
  function moneyField(id, label, value, hint) {
    return field(id, label, '<div class="money"><span aria-hidden="true">$</span><input class="input" type="text" inputmode="decimal" id="' + id + '" value="' + esc(plain(value)) + '" autocomplete="off"' + (hint ? ' aria-describedby="' + id + '-hint"' : '') + '></div>', hint);
  }
  function numField(id, label, value, hint, suffix) {
    return field(id, label, '<div class="money suffix"><input class="input" type="text" inputmode="decimal" id="' + id + '" value="' + esc(plain(value)) + '" autocomplete="off"' + (hint ? ' aria-describedby="' + id + '-hint"' : '') + '>' + (suffix ? '<span aria-hidden="true">' + suffix + '</span>' : '') + '</div>', hint);
  }
  function options(list, value) {
    return list.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(value) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('');
  }
  function selectField(id, label, list, value, hint) { return field(id, label, '<select class="input" id="' + id + '">' + options(list, value) + '</select>', hint); }
  function radios(name, legend, list, value, hint) {
    return '<fieldset class="radio-seg"><legend>' + legend + '</legend><div class="seg-wrap">' + list.map(function (o, i) {
      return '<label class="seg-opt" for="' + name + '-' + i + '"><input type="radio" name="' + name + '" id="' + name + '-' + i + '" value="' + esc(o[0]) + '"' + (o[0] === value ? ' checked' : '') + '><span>' + esc(o[1]) + '</span></label>';
    }).join('') + '</div>' + (hint ? '<p class="hint">' + hint + '</p>' : '') + '</fieldset>';
  }
  function exampleNote(st) { return '<p class="ex-note"' + (st.example ? '' : ' hidden') + '><strong>Example numbers.</strong> Replace them with yours. Nothing is saved until you change something.</p>'; }
  function hideExample(root) { var n = $(root, '.ex-note'); if (n) n.hidden = true; }
  function bigResult(label, value, sub) {
    return '<div class="result-hero"><span class="result-label">' + label + '</span><span class="result-big num">' + value + '</span>' + (sub ? '<span class="result-sub">' + sub + '</span>' : '') + '</div>';
  }
  function lines(rows) {
    return '<dl class="result-lines">' + rows.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd class="num">' + r[1] + '</dd></div>'; }).join('') + '</dl>';
  }
  function savedNote(key) { return '<p class="saved-note small">' + C.ICON.check + 'Saved to your dashboard.</p>'; }

  function getState(id, defaults) {
    C.S.tools = C.S.tools || {};
    if (C.S.tools[id]) return C.S.tools[id];
    var d = JSON.parse(JSON.stringify(typeof defaults === 'function' ? defaults() : defaults));
    d.example = true;
    return d;
  }
  function putState(id, st) { st.example = false; C.S.tools = C.S.tools || {}; C.S.tools[id] = st; C.save(); }

  /* =====================================================================
     1. VA disability pay calculator
     ===================================================================== */
  var VA_DEFAULT = { rows: [{ r: 50, b: false }, { r: 30, b: false }] };
  function vaRowsHTML(rows) {
    var opts = []; for (var i = 0; i <= 100; i += 10) opts.push([i, i + '%']);
    return rows.map(function (row, i) {
      return '<div class="va-row" data-i="' + i + '">' + selectField('va-r-' + i, 'Condition ' + (i + 1), opts, row.r) +
        '<label class="check" for="va-b-' + i + '"><input type="checkbox" id="va-b-' + i + '"' + (row.b ? ' checked' : '') + '> Affects both arms or both legs</label>' +
        (rows.length > 1 ? '<button type="button" class="btn-link" data-tool-action="remove" data-i="' + i + '" aria-label="Remove condition ' + (i + 1) + '">Remove</button>' : '') + '</div>';
    }).join('');
  }
  function combineList(list) {
    var sorted = list.slice().sort(function (a, b) { return b - a; }), c = 0, steps = [];
    sorted.forEach(function (v, i) {
      if (i === 0) { c = v; steps.push('Start with the highest rating, ' + v + '%. That leaves ' + (100 - v) + '% "able."'); }
      else {
        var left = 100 - c, take = left * v / 100, next = Math.round(c + take);
        steps.push(v + '% of the remaining ' + left + ' is ' + (Math.round(take * 10) / 10) + '. Combined value is now ' + next + '.');
        c = next;
      }
    });
    return { value: c, steps: steps };
  }
  function vaCombine(rows) {
    var vals = rows.filter(function (r) { return r.r > 0; });
    if (!vals.length) return { combined: 0, rating: 0, steps: [], bilateral: null };
    if (vals.some(function (r) { return r.r >= 100; })) return { combined: 100, rating: 100, steps: ['A 100% rating on any one condition makes the combined rating 100%.'], bilateral: null };
    var bil = vals.filter(function (r) { return r.b; }).map(function (r) { return r.r; });
    var other = vals.filter(function (r) { return !r.b; }).map(function (r) { return r.r; });
    var bilInfo = null;
    if (bil.length >= 2) {
      var bc = combineList(bil).value, adj = Math.round(bc * 1.1);
      bilInfo = { list: bil, combined: bc, adjusted: adj };
      other = other.concat([adj]);
    } else { other = other.concat(bil); }
    var res = combineList(other);
    return { combined: res.value, rating: Math.min(100, Math.round(res.value / 10) * 10), steps: res.steps, bilateral: bilInfo };
  }
  var vaTool = {
    id: 'va', topic: 'benefits', name: 'VA disability pay calculator',
    blurb: 'Combine your ratings the way VA does and see the monthly payment.',
    intro: 'VA doesn\'t add ratings together. Each rating applies to what\'s left. Enter each condition to see your combined rating and monthly tax-free payment.',
    source: function () { return 'Payment rates effective ' + RATES.va.effective + ' (veteran alone), from VA.gov. VA usually posts new rates each December 1. This is an estimate; VA makes the final decision.'; },
    render: function () {
      var st = getState('va', VA_DEFAULT);
      return '<div class="tool-form">' + exampleNote(st) + '<div id="va-rows" class="va-rows">' + vaRowsHTML(st.rows) + '</div>' +
        '<div class="btn-row"><button type="button" class="btn btn-ghost" data-tool-action="add">+ Add a condition</button></div>' +
        '<p class="hint">Check "both arms or both legs" for conditions on both sides of the body, like both knees. VA adds a small bonus (the bilateral factor) for those.</p></div>' +
        '<aside class="tool-result" aria-live="polite" aria-label="Result"></aside>';
    },
    read: function (root) {
      return $$(root, '.va-row').map(function (row) {
        var i = row.getAttribute('data-i');
        return { r: num(val(root, 'va-r-' + i)), b: !!($(root, '#va-b-' + i) || {}).checked };
      });
    },
    update: function (ctx, root, initial) {
      var st = getState('va', VA_DEFAULT);
      st.rows = this.read(root);
      if (!initial) { putState('va', st); hideExample(root); }
      var r = vaCombine(st.rows), monthly = RATES.va.alone[r.rating] || 0;
      var html = bigResult('Combined rating', r.rating + '%', r.rating === r.combined ? '' : 'Combined value ' + r.combined + ' rounds to ' + r.rating + '%');
      if (r.rating === 0) {
        html += '<p>A 0% rating has no monthly payment, but it still counts. It can open VA health care and other benefits.</p>';
      } else {
        html += '<div class="result-money"><span class="num">' + money(monthly) + '</span> a month</div>' +
          '<p class="small muted">' + money(monthly * 12) + ' a year, tax-free. Veteran alone, rates effective ' + esc(RATES.va.effective) + '.</p>';
      }
      if (r.rating >= 30) html += '<p class="small">Married, or have kids or dependent parents? At 30% and above you get more each month. ' + ext(RATES.va.url, 'See VA\'s full rate table') + '</p>';
      var steps = r.steps.slice();
      if (r.bilateral) steps.unshift('Both-sides conditions (' + r.bilateral.list.join('% and ') + '%) combine to ' + r.bilateral.combined + '. VA adds 10% of that as the bilateral factor: ' + r.bilateral.adjusted + '.');
      if (steps.length) steps.push('VA rounds the final value to the nearest 10 (5 rounds up): ' + r.rating + '%.');
      if (steps.length) html += '<details class="how"><summary>How VA math got there</summary><ol class="small">' + steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol></details>';
      if (!st.example) { ctx.saveResult('va', { rating: r.rating, monthly: monthly, combined: r.combined }); html += savedNote(); }
      $(root, '.tool-result').innerHTML = html;
    },
    action: function (ctx, root, name, el) {
      var st = getState('va', VA_DEFAULT);
      st.rows = this.read(root);
      if (name === 'add') st.rows.push({ r: 10, b: false });
      if (name === 'remove') st.rows.splice(+el.getAttribute('data-i'), 1);
      $(root, '#va-rows').innerHTML = vaRowsHTML(st.rows);
      putState('va', st); hideExample(root);
      this.update(ctx, root, false);
      var focusId = name === 'add' ? 'va-r-' + (st.rows.length - 1) : 'va-r-0';
      var f = $(root, '#' + focusId); if (f) f.focus();
    }
  };
  function $$(root, sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); }

  /* =====================================================================
     2. GI Bill estimator
     ===================================================================== */
  var GB_DEFAULT = { tier: 't100', school: 'public', tuition: 11000, mode: 'inperson', bah: 2300, pursuit: 'full', credits: 24, months: 9 };
  var gibillTool = {
    id: 'gibill', topic: 'career', name: 'GI Bill estimator',
    blurb: 'See what the Post-9/11 GI Bill would pay for a school year.',
    intro: 'Estimate tuition, the monthly housing allowance and book money for one school year under the Post-9/11 GI Bill.',
    source: function () { return 'Post-9/11 GI Bill rates for ' + RATES.gibill.year + ', from VA.gov. For exact numbers for a school, use VA\'s GI Bill Comparison Tool.'; },
    render: function () {
      var st = getState('gibill', GB_DEFAULT), g = RATES.gibill;
      var compare = C.resById['gi-compare'];
      return '<div class="tool-form">' + exampleNote(st) +
        selectField('gb-tier', 'Active-duty time after Sept 10, 2001', g.tiers.map(function (t) { return [t.id, t.label + ' (' + t.pct + '%)']; }), st.tier) +
        radios('gb-school', 'Type of school', [['public', 'Public (in-state tuition)'], ['private', 'Private or foreign']], st.school) +
        moneyField('gb-tuition', 'Yearly tuition and fees', st.tuition, 'What the school charges you for one year.') +
        radios('gb-mode', 'How you\'ll take classes', [['inperson', 'In person or hybrid'], ['online', 'Online only']], st.mode) +
        '<div id="gb-bah-wrap">' + moneyField('gb-bah', 'Monthly housing rate for the school\'s ZIP code', st.bah,
          'Use the BAH for an E-5 with dependents at the school\'s ZIP. Find it in the ' + ext(compare.url, 'GI Bill Comparison Tool') + ' or the ' + ext(RATES.bahLookup, 'DoD BAH calculator') + '.') + '</div>' +
        selectField('gb-pursuit', 'Course load', [['full', 'Full time'], ['tq', 'Three-quarter time'], ['over', 'A little over half time'], ['half', 'Half time or less']], st.pursuit) +
        '<div class="field-pair">' + numField('gb-credits', 'Credits per year', st.credits) + numField('gb-months', 'Months in class per year', st.months) + '</div>' +
        '</div><aside class="tool-result" aria-live="polite" aria-label="Result"></aside>';
    },
    update: function (ctx, root, initial) {
      var st = getState('gibill', GB_DEFAULT), g = RATES.gibill;
      st.tier = val(root, 'gb-tier'); st.school = radioVal(root, 'gb-school'); st.tuition = num(val(root, 'gb-tuition'));
      st.mode = radioVal(root, 'gb-mode'); st.bah = num(val(root, 'gb-bah')); st.pursuit = val(root, 'gb-pursuit');
      st.credits = num(val(root, 'gb-credits')); st.months = Math.min(12, num(val(root, 'gb-months')));
      if (!initial) { putState('gibill', st); hideExample(root); }
      $(root, '#gb-bah-wrap').hidden = st.mode === 'online';
      var tier = g.tiers.filter(function (t) { return t.id === st.tier; })[0] || g.tiers[0], pct = tier.pct / 100;
      var tuitionPaid = st.school === 'private' ? Math.min(st.tuition, g.privateCap) * pct : st.tuition * pct;
      var over = st.school === 'private' && st.tuition > g.privateCap ? st.tuition - g.privateCap : 0;
      var factor = { full: 1, tq: 0.8, over: 0.6, half: 0 }[st.pursuit];
      if (factor == null) factor = 1;
      var base = st.mode === 'online' ? g.onlineMHA : st.bah;
      var mha = base * pct * factor;
      var books = Math.min(Math.min(st.credits, 24) * g.perCredit, g.booksMax) * pct;
      var total = tuitionPaid + mha * st.months + books;
      var notes = [];
      if (over > 0) notes.push('Tuition is ' + money0(over) + ' over the yearly cap of ' + money0(g.privateCap) + '. Ask whether the school is in the Yellow Ribbon program, which can cover some or all of the gap.');
      if (factor === 0) notes.push('Half time or less gets no housing allowance. Tuition and books are still covered.');
      if (st.mode === 'online') notes.push('Online-only students get half the national average housing rate: up to ' + money(g.onlineMHA) + ' a month before your percentage. Take at least one in-person class to get the local rate.');
      if (pct < 1) notes.push('At ' + tier.pct + '% eligibility, every amount is cut to ' + tier.pct + '%.');
      notes.push('Housing is paid only for the days you\'re in class, so breaks between terms aren\'t paid.');
      $(root, '.tool-result').innerHTML = bigResult('This school year, about', money0(total), 'at ' + tier.pct + '% eligibility') +
        lines([['Tuition and fees (paid to the school)', money0(tuitionPaid)], ['Housing allowance', money0(mha) + ' a month'],
          ['Housing for ' + plural(st.months, 'month'), money0(mha * st.months)], ['Books and supplies', 'up to ' + money0(books)]]) +
        '<ul class="result-notes small">' + notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>' +
        '<p class="small">' + ext(g.url, 'VA\'s current GI Bill rates') + '</p>';
    }
  };

  /* =====================================================================
     3. Health care chooser
     ===================================================================== */
  function hcDefaults() {
    var p = C.prof();
    return { retire: p.sepType === 'retire' ? 'yes' : 'no', comp: p.component || 'active', tamp: 'unsure', job: 'no', sc: p.claim === 'no' ? 'no' : 'yes', family: C.hasFamily(p) === false ? 'no' : 'yes' };
  }
  var healthTool = {
    id: 'health', topic: 'health', name: 'Health care chooser',
    blurb: 'Answer six questions and see your coverage options in order.',
    intro: 'Answer a few questions and get your health coverage options in the order that usually makes sense, with the deadline for each.',
    source: function () { return 'Based on TRICARE, VA and HealthCare.gov rules checked 30 Nov 2026. Your service decides TAMP eligibility; VA decides VA health care eligibility.'; },
    render: function () {
      var st = getState('health', hcDefaults);
      return '<div class="tool-form">' +
        radios('hc-retire', 'Are you retiring (20+ years, or medical retirement)?', [['yes', 'Yes'], ['no', 'No']], st.retire) +
        radios('hc-comp', 'Active duty, Guard or Reserve?', [['active', 'Active duty'], ['guard', 'Guard'], ['reserve', 'Reserve']], st.comp) +
        radios('hc-tamp', 'Do you qualify for TAMP (free transitional TRICARE)?', [['yes', 'Yes'], ['no', 'No'], ['unsure', 'Not sure']], st.tamp, 'Your eligibility shows in ' + resLink('milconnect', 'milConnect') + '.') +
        radios('hc-job', 'Will a civilian job give you health insurance?', [['now', 'Yes, right away'], ['wait', 'Yes, after a wait'], ['no', 'No or not sure']], st.job) +
        radios('hc-sc', 'Service-connected condition, or deployed to a combat zone?', [['yes', 'Yes'], ['no', 'No']], st.sc) +
        radios('hc-family', 'Family members who need coverage?', [['yes', 'Yes'], ['no', 'No']], st.family) +
        '</div><aside class="tool-result" aria-live="polite" aria-label="Result"></aside>';
    },
    update: function (ctx, root, initial) {
      var st = getState('health', hcDefaults);
      ['retire', 'comp', 'tamp', 'job', 'sc', 'family'].forEach(function (k) { var v = radioVal(root, 'hc-' + k); if (v) st[k] = v; });
      if (!initial) putState('health', st);
      var out = [], retiree = st.retire === 'yes', active = st.comp === 'active';
      function add(o) { out.push(o); }
      if (retiree && active) add({ name: 'TRICARE retiree plan (Prime or Select)', why: 'Retirees keep TRICARE for themselves and their families.', cost: 'Yearly enrollment fees', when: 'Enroll within 90 days of retirement.', res: 'tricare-retire' });
      if (retiree && !active) add({ name: 'TRICARE Retired Reserve (TRR)', why: 'Coverage for gray area retirees until age 60. At 60 you move to regular retiree TRICARE.', cost: 'Monthly premiums', when: 'Buy it soon after you retire to avoid a gap.', res: 'tricare-gr-retire' });
      if (!retiree && !active) add({ name: 'TRICARE Reserve Select (TRS)', why: 'If you\'ll keep drilling, TRS covers you and your family.', cost: 'Monthly premiums', when: 'Ends when you leave the Selected Reserve.', res: 'trs' });
      if (!retiree && st.tamp !== 'no') add({ name: 'TAMP', why: st.tamp === 'yes' ? '180 days of free TRICARE after separation, for you and your family.' : 'You might get 180 days of free TRICARE. Check your eligibility before you get out.', cost: 'Free', when: 'Starts the day after separation.', res: 'tamp' });
      if (st.job === 'now') add({ name: 'Your new employer\'s plan', why: 'Usually the best long-term option. Ask HR what family coverage costs.', cost: 'Shared premiums', when: 'Sign up in your first days on the job.' });
      if (st.sc === 'yes') add({ name: 'VA health care', why: 'With a service-connected condition or combat service, you\'re likely eligible, often at low or no cost. Combat veterans get extra years of enhanced eligibility.', cost: 'Free to low cost for most', when: 'Apply after separation.', res: 'va-health-apply' });
      if (!retiree && st.job !== 'now') add({ name: 'CHCBP (bridge coverage)', why: 'Paid TRICARE-like coverage for up to 18 months (36 for some family members). Good for a gap between jobs.', cost: 'Premiums every 3 months', when: 'Enroll within 60 days of losing TRICARE or TAMP. Miss it and the option is gone.', res: 'chcbp' });
      if (st.job === 'wait') add({ name: 'Your new employer\'s plan', why: 'Once the waiting period ends. Use TAMP or CHCBP to cover the gap.', cost: 'Shared premiums', when: 'Ask HR for the exact start date.' });
      if (st.job !== 'now' && !retiree) add({ name: 'HealthCare.gov marketplace', why: 'Losing military coverage lets you sign up outside open enrollment. You may get help paying premiums based on income.', cost: 'Premiums, often reduced', when: 'Apply within 60 days of losing coverage.', res: 'healthcare-gov' });
      if (st.sc !== 'yes') add({ name: 'VA health care', why: 'Many veterans qualify based on service, disability or income. Apply even if you have other insurance.', cost: 'Free to low cost for most', when: 'Apply after separation.', res: 'va-health-apply' });
      var html = '<h2 class="result-h">Your options, in order</h2><ol class="rank">' + out.map(function (o) {
        return '<li><strong>' + esc(o.name) + '</strong><span>' + esc(o.why) + '</span><span class="small muted">Cost: ' + esc(o.cost) + '. ' + esc(o.when) + '</span>' + (o.res ? '<span class="small">' + resLink(o.res, 'Official page') + '</span>' : '') + '</li>';
      }).join('') + '</ol>';
      if (st.family === 'yes') html += '<div class="callout small"><strong>For your family:</strong> VA health care covers the veteran only. Family options are TAMP, CHCBP, a retiree or employer family plan, or the marketplace. If you\'re later rated permanently and totally disabled, ' + resLink('champva', 'CHAMPVA') + ' may cover them.</div>';
      html += '<p class="small muted">Dental: you may get one-time ' + resLink('va-dental', 'VA dental care') + ' if you apply within 180 days. Retirees can buy dental and vision through ' + resLink('benefeds', 'FEDVIP') + '.</p>';
      $(root, '.tool-result').innerHTML = html;
    }
  };

  /* =====================================================================
     4. State benefits finder
     ===================================================================== */
  var MIL_LABEL = { none: 'No state income tax', exempt: 'Not taxed', partial: 'Partly taxed', taxed: 'Taxed' };
  var MIL_TONE = { none: 'ok', exempt: 'ok', partial: 'warn', taxed: 'bad' };
  function colText(x) { var d = Math.round((x - 100) * 10) / 10; return d === 0 ? 'Same as the U.S. average' : Math.abs(d) + '% ' + (d < 0 ? 'below' : 'above') + ' the U.S. average'; }
  function colBar(x) { var w = Math.min(100, x / 2); return '<span class="col-bar" aria-hidden="true"><span style="width:' + w + '%"></span><i style="left:50%"></i></span>'; }
  function stDefaults() { var p = C.prof(); return { code: stateBy[p.state] ? p.state : 'TX', filter: 'all', sort: 'name' }; }
  function stateCard(s) {
    return '<div class="state-card"><div class="state-top"><h2 class="result-h">' + esc(s.name) + '</h2><span class="chip ' + MIL_TONE[s.mil] + '">Military retired pay: ' + MIL_LABEL[s.mil] + '</span></div>' +
      lines([['State income tax', s.mil === 'none' ? 'None' : 'Yes'], ['Military retired pay', MIL_LABEL[s.mil]], ['Cost of living', s.col.toFixed(1)], ['Housing costs', s.housing.toFixed(1)]]) +
      (s.note ? '<p class="small">' + esc(s.note) + '</p>' : '') +
      '<p class="small muted">' + colBar(s.col) + colText(s.col) + '.</p>' +
      '<p>' + ext(s.url, s.name + ' veterans office') + '</p>' +
      '<p class="small"><strong>Ask them about:</strong> property tax breaks for disabled veterans, tuition help for you and your family, hunting, fishing and park passes, veteran license plates and IDs, and state hiring preference.</p></div>';
  }
  function stateTable(st) {
    var list = STATES.filter(function (s) {
      if (st.filter === 'none') return s.mil === 'none';
      if (st.filter === 'notax') return s.mil === 'none' || s.mil === 'exempt';
      return true;
    }).slice();
    if (st.sort === 'col') list.sort(function (a, b) { return a.col - b.col; }); else list.sort(function (a, b) { return a.name.localeCompare(b.name); });
    return '<div class="table-wrap"><table class="data"><thead><tr><th scope="col">State</th><th scope="col">Military retired pay</th><th scope="col" class="r">Cost of living</th></tr></thead><tbody>' +
      list.map(function (s) {
        return '<tr' + (s.code === st.code ? ' class="is-sel"' : '') + '><th scope="row"><button type="button" class="link-btn" data-tool-action="pick" data-code="' + s.code + '">' + esc(s.name) + '</button></th>' +
          '<td><span class="chip ' + MIL_TONE[s.mil] + '">' + MIL_LABEL[s.mil] + '</span></td><td class="r num">' + s.col.toFixed(1) + '</td></tr>';
      }).join('') + '</tbody></table></div><p class="small muted">' + plural(list.length, 'state') + ' shown. Tap a state to see its details above.</p>';
  }
  var stateOpts = STATES.map(function (s) { return [s.code, s.name]; });
  var statesTool = {
    id: 'states', topic: 'benefits', name: 'State benefits finder',
    blurb: 'Taxes on military retired pay, cost of living and the official veterans office for every state.',
    intro: 'Pick a state to see how it taxes military retired pay, what it costs to live there, and where to find its veterans office.',
    source: function () { return esc(SRC.tax) + ' ' + esc(SRC.col) + ' Tax rules change, so confirm with the state before you decide.'; },
    render: function () {
      var st = getState('states', stDefaults);
      return '<div class="tool-form">' + selectField('st-code', 'State', stateOpts, st.code) + '</div>' +
        '<aside class="tool-result" aria-live="polite" aria-label="Result"></aside>' +
        '<section class="tool-wide stack" aria-labelledby="st-all-h"><h2 id="st-all-h">Compare all states</h2>' +
        '<div class="chip-row" role="group" aria-label="Filter states">' + [['all', 'All 50 + DC'], ['notax', 'Retired pay not taxed'], ['none', 'No income tax']].map(function (f) {
          return '<button type="button" class="chip-btn" data-tool-action="filter" data-f="' + f[0] + '" aria-pressed="' + (st.filter === f[0]) + '">' + f[1] + '</button>';
        }).join('') + '<button type="button" class="chip-btn" data-tool-action="sort" aria-pressed="' + (st.sort === 'col') + '">Cheapest first</button></div>' +
        '<div id="st-table"></div></section>';
    },
    update: function (ctx, root, initial) {
      var st = getState('states', stDefaults);
      st.code = val(root, 'st-code') || st.code;
      if (!initial) putState('states', st);
      var s = stateBy[st.code];
      $(root, '.tool-result').innerHTML = s ? stateCard(s) : '';
      $(root, '#st-table').innerHTML = stateTable(st);
    },
    action: function (ctx, root, name, el) {
      var st = getState('states', stDefaults);
      if (name === 'filter') { st.filter = el.getAttribute('data-f'); $$(root, '[data-tool-action="filter"]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === el)); }); }
      if (name === 'sort') { st.sort = st.sort === 'col' ? 'name' : 'col'; el.setAttribute('aria-pressed', String(st.sort === 'col')); }
      if (name === 'pick') { st.code = el.getAttribute('data-code'); var sel = $(root, '#st-code'); if (sel) sel.value = st.code; }
      putState('states', st);
      this.update(ctx, root, false);
      if (name === 'pick') { var res = $(root, '.tool-result'); if (res) { try { res.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) { /* older browsers */ } var h = $(root, '.result-h'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } } }
    }
  };

  /* =====================================================================
     5. Where to live: compare up to 3 states
     ===================================================================== */
  function cmpDefaults() { var p = C.prof(); return { a: stateBy[p.state] ? p.state : 'TX', b: 'VA', c: 'FL', salary: 60000 }; }
  var compareTool = {
    id: 'compare', topic: 'money', name: 'Where to live',
    blurb: 'Compare up to three states on taxes and cost of living.',
    intro: 'Line up two or three states side by side: taxes on military retired pay, cost of living, and what a salary is worth in each.',
    source: function () { return esc(SRC.tax) + ' ' + esc(SRC.col) + ' Costs vary a lot within a state; cities cost more than rural areas.'; },
    render: function () {
      var st = getState('compare', cmpDefaults), none = [['', 'None']].concat(stateOpts);
      return '<div class="tool-form">' + exampleNote(st) +
        '<div class="field-pair">' + selectField('cm-a', 'State 1', stateOpts, st.a) + selectField('cm-b', 'State 2', stateOpts, st.b) + '</div>' +
        selectField('cm-c', 'State 3 (optional)', none, st.c) +
        moneyField('cm-salary', 'A yearly salary to compare', st.salary, 'Shows what the same paycheck buys in each state.') +
        '</div><aside class="tool-result wide" aria-live="polite" aria-label="Result"></aside>';
    },
    update: function (ctx, root, initial) {
      var st = getState('compare', cmpDefaults);
      st.a = val(root, 'cm-a'); st.b = val(root, 'cm-b'); st.c = val(root, 'cm-c'); st.salary = num(val(root, 'cm-salary'));
      if (!initial) { putState('compare', st); hideExample(root); }
      var picks = [st.a, st.b, st.c].filter(function (c, i, arr) { return c && stateBy[c] && arr.indexOf(c) === i; }).map(function (c) { return stateBy[c]; });
      if (!picks.length) { $(root, '.tool-result').innerHTML = ''; return; }
      var first = picks[0], cheapest = picks.slice().sort(function (x, y) { return x.col - y.col; })[0];
      var html = (st.salary > 0 && picks.length > 1 ? '<p class="small muted">Salary row: what you\'d need in each state to match ' + money0(st.salary) + ' in ' + esc(first.name) + '.</p>' : '') +
        '<div class="cmp-grid">' + picks.map(function (s) {
          return '<section class="cmp-col" aria-label="' + esc(s.name) + '"><h3>' + esc(s.name) + (s === cheapest && picks.length > 1 ? ' <span class="chip ok">Lowest cost</span>' : '') + '</h3>' +
            '<span class="chip ' + MIL_TONE[s.mil] + '">Retired pay: ' + MIL_LABEL[s.mil] + '</span>' +
            lines([['State income tax', s.mil === 'none' ? 'None' : 'Yes'], ['Cost of living', s.col.toFixed(1)], ['Housing costs', s.housing.toFixed(1)]]
              .concat(st.salary > 0 ? [['Salary to match', money0(st.salary * s.col / first.col)]] : [])) +
            '<p class="small">' + ext(s.url, 'Veterans office') + '</p></section>';
        }).join('') + '</div>';
      var notes = picks.filter(function (s) { return s.note; }).map(function (s) { return '<li><strong>' + esc(s.name) + ':</strong> ' + esc(s.note) + '</li>'; }).join('');
      if (notes) html += '<ul class="result-notes small">' + notes + '</ul>';
      html += '<p class="small">Look for VA hospitals and clinics near each place with ' + resLink('va-locations', 'VA\'s location finder') + '.</p>';
      $(root, '.tool-result').innerHTML = html;
    }
  };

  /* =====================================================================
     6. Military-to-civilian job translator
     ===================================================================== */
  function jbDefaults() { var p = C.prof(); return { q: '', branch: p.branch || 'all' }; }
  function mnm(code) { return 'https://www.mynextmove.org/vets/find/military?s=' + encodeURIComponent(code); }
  function jobCard(j) {
    var f = fieldBy[j.field];
    var kind = j.kind === 'officer' ? '<span class="chip info">Officer</span>' : (j.kind === 'warrant' ? '<span class="chip info">Warrant officer</span>' : '');
    return '<article class="job"><div class="job-top"><span class="chip code">' + esc(j.code) + '</span>' + kind + '<span class="small muted">' + esc(BRANCH[j.branch]) + '</span></div>' +
      '<h3>' + esc(j.title) + '</h3><div class="job-cols"><div><p class="small muted">Civilian jobs to look at</p><ul>' + j.civ.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul></div>' +
      (f ? '<div><p class="small muted">Certifications that often fit</p><ul>' + f.certs.slice(0, 3).map(function (c) { return '<li>' + esc(c[0]) + '</li>'; }).join('') + '</ul></div>' : '') + '</div>' +
      '<div class="dl-actions">' + ext(mnm(j.code), 'Pay and outlook on My Next Move') + (COOL[j.branch] ? ext(COOL[j.branch], BRANCH[j.branch] + ' COOL') : '') + '</div></article>';
  }
  var jobsTool = {
    id: 'jobs', topic: 'career', name: 'Military-to-civilian job translator',
    blurb: 'Type your MOS, AFSC or rating and see civilian jobs and certifications.',
    intro: 'Type your job code or title. You\'ll see civilian jobs to look at, certifications that often fit, and a link to real pay data.',
    source: function () { return JOBS.length + ' common enlisted, officer and warrant officer jobs. For any other code, My Next Move for Veterans (U.S. Department of Labor) has the full list with pay and outlook.'; },
    render: function () {
      var st = getState('jobs', jbDefaults);
      return '<div class="tool-form">' +
        field('jb-q', 'Job code or title', '<input class="input" type="search" id="jb-q" value="' + esc(st.q) + '" placeholder="Like 25B, HM, 3D0X2 or medic" autocomplete="off">') +
        selectField('jb-branch', 'Branch', [['all', 'All branches']].concat(Object.keys(BRANCH).map(function (k) { return [k, BRANCH[k]]; })), st.branch) +
        '</div><aside class="tool-result wide" aria-live="polite" aria-label="Results"></aside>';
    },
    update: function (ctx, root, initial) {
      var st = getState('jobs', jbDefaults);
      st.q = val(root, 'jb-q'); st.branch = val(root, 'jb-branch');
      if (!initial) putState('jobs', st);
      var Q = st.q.trim(), QU = Q.toUpperCase().replace(/\s+/g, ''), QL = Q.toLowerCase();
      var pool = JOBS.filter(function (j) { return st.branch === 'all' || j.branch === st.branch; });
      var html;
      if (!Q) {
        var all = st.branch === 'all', shown = all ? pool.filter(function (j) { return !j.kind; }).slice(0, 24) : pool;
        html = '<p class="small muted">' + (all ? 'A few common jobs are below. Pick your branch above to see all of its jobs, including officer and warrant officer jobs, or type your code.' : 'Tap a job to see civilian matches, or type your own code above.') + '</p><div class="pick-grid">' + shown.map(function (j) {
          return '<button type="button" class="pick" data-tool-action="pick" data-code="' + esc(j.code) + '" data-branch="' + j.branch + '"><span class="chip code">' + esc(j.code) + '</span><span>' + esc(j.title) + '</span></button>';
        }).join('') + '</div>';
      } else {
        function find(list) {
          var h = list.filter(function (j) { return j.code.toUpperCase() === QU; });
          if (!h.length) h = list.filter(function (j) { return j.code.toUpperCase().indexOf(QU) === 0 || j.title.toLowerCase().indexOf(QL) >= 0 || j.civ.join(' ').toLowerCase().indexOf(QL) >= 0; });
          return h;
        }
        var hits = find(pool), other = false;
        if (!hits.length && st.branch !== 'all') { hits = find(JOBS); other = hits.length > 0; }
        html = (other ? '<p class="small muted">No match in ' + esc(BRANCH[st.branch]) + ', so here are matches from other branches.</p>' : '') +
          (hits.length ? hits.slice(0, 8).map(jobCard).join('') : '');
        html += '<div class="empty small">' + (hits.length ? 'Want the full list with pay data? ' : 'That one isn\'t in our quick list yet. ') + ext(mnm(Q), 'Search "' + Q + '" on My Next Move') + '</div>';
      }
      $(root, '.tool-result').innerHTML = html;
    },
    action: function (ctx, root, name, el) {
      if (name !== 'pick') return;
      var inp = $(root, '#jb-q'); inp.value = el.getAttribute('data-code');
      var br = $(root, '#jb-branch'); if (br && br.value !== 'all') br.value = el.getAttribute('data-branch');
      this.update(ctx, root, false);
      var first = $(root, '.job h3'); if (first) { first.setAttribute('tabindex', '-1'); first.focus(); }
    }
  };

  /* =====================================================================
     7. Resume bullet translator
     ===================================================================== */
  var RS_DEFAULT = { text: 'NCOIC of a 12-person team. Conducted PMCS on 8 HMMWVs and maintained hand receipts for $2M of MTOE equipment. Deployed to Kuwait and supported 40+ missions with zero safety incidents.' };
  var ACRONYM_OK = ['US', 'USA', 'IT', 'HR', 'CEO', 'COO', 'CFO', 'PMP', 'OSHA', 'CDL', 'EMT', 'CPR', 'GPS', 'SQL', 'AI', 'UN', 'NATO', 'PDF', 'TS', 'SCI', 'EMS', 'HVAC', 'EPA', 'FAA', 'VA', 'LLC', 'CPA', 'MBA', 'BA', 'BS', 'ASE', 'NCCER', 'NREMT', 'CNA', 'RN', 'LPN', 'ID', 'KPI', 'ROI', 'QA', 'QC', 'IV', 'ER', 'ICU', 'AWS', 'CISSP', 'CCNA', 'SHRM', 'DOD', 'DHS', 'FBI', 'CIA', 'NSA', 'ATF', 'DEA', 'AM', 'PM', 'SECRET', 'TOP'];
  function translate(text) {
    var changes = [], seen = {}, out = text;
    RESUME.forEach(function (rule) {
      var re;
      try { re = new RegExp(rule[0], rule[2]); } catch (e) { return; }
      out = out.replace(re, function (m, offset, str) {
        var rep = rule[1];
        var before = str.slice(0, offset).replace(/[\s\u0001\u0002]+$/, '');
        if (!before || /[.!?:;]$/.test(before)) rep = rep.charAt(0).toUpperCase() + rep.slice(1);
        var key = m.toLowerCase() + '>' + rule[1];
        if (!seen[key]) { seen[key] = true; changes.push([m, rule[1], rule[3]]); }
        return '\u0001' + rep + '\u0002';
      });
    });
    var plainOut = out.replace(/[\u0001\u0002]/g, '');
    var leftovers = {}, bare = out.replace(/\u0001[^\u0002]*\u0002/g, ' ');
    (bare.match(/\b[A-Z][A-Z0-9]{1,}\b/g) || []).forEach(function (a) { if (ACRONYM_OK.indexOf(a) < 0) leftovers[a] = true; });
    return { html: esc(out).replace(/\u0001/g, '<mark>').replace(/\u0002/g, '</mark>'), plain: plainOut, changes: changes, leftovers: Object.keys(leftovers) };
  }
  var resumeTool = {
    id: 'resume', topic: 'career', name: 'Resume bullet translator',
    blurb: 'Paste a military bullet and get civilian wording plus tips.',
    intro: 'Paste a bullet from your evals or resume. Military terms get swapped for words civilian hiring managers use, and leftover jargon gets flagged.',
    source: function () { return 'Rule-based suggestions, not AI. Nothing you type leaves this device. Always read the draft and smooth it out.'; },
    render: function () {
      var st = getState('resume', RS_DEFAULT);
      return '<div class="tool-form">' + exampleNote(st) +
        field('rs-text', 'Your bullet or paragraph', '<textarea class="input textarea" id="rs-text" rows="6">' + esc(st.text) + '</textarea>') +
        '</div><aside class="tool-result" aria-live="polite" aria-label="Result"></aside>';
    },
    update: function (ctx, root, initial) {
      var st = getState('resume', RS_DEFAULT);
      st.text = val(root, 'rs-text');
      if (!initial) { putState('resume', st); hideExample(root); }
      if (!st.text.trim()) { $(root, '.tool-result').innerHTML = '<div class="empty small">Paste a bullet to see the civilian version.</div>'; return; }
      var t = translate(st.text), tips = [];
      if (!/\d/.test(st.text)) tips.push('Add numbers: how many people, how much money or equipment, how often, and what improved.');
      if (/^\s*(responsible for|duties included|assisted|helped|tasked with)/i.test(st.text)) tips.push('Start with a strong action verb: Led, Managed, Trained, Built, Cut, Improved.');
      if (/secret|clearance|TS\/SCI/i.test(st.text)) tips.push('Keep your security clearance on your resume. Many employers pay more for it.');
      if (t.leftovers.length) tips.push('Spell out or cut these terms a civilian may not know: ' + t.leftovers.join(', ') + '.');
      tips.push('This is a first draft. Read it out loud and smooth the wording.');
      var html = '<h2 class="result-h">Civilian draft</h2><div class="draft">' + t.html + '</div>';
      if (t.changes.length) html += '<details class="how" open><summary>What changed (' + t.changes.length + ')</summary><ul class="small">' + t.changes.map(function (c) {
        return '<li><span class="strike">' + esc(c[0]) + '</span> to <strong>' + esc(c[1]) + '</strong>' + (c[2] ? '. ' + esc(c[2]) + '.' : '') + '</li>';
      }).join('') + '</ul></details>';
      html += '<h3 class="small-h">Tips</h3><ul class="result-notes small">' + tips.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
      $(root, '.tool-result').innerHTML = html;
    }
  };

  /* =====================================================================
     8. SkillBridge and certifications finder
     ===================================================================== */
  function sbDefaults() { var p = C.prof(); return { date: p.sepDate || '', branch: p.branch || 'army', comp: p.component || 'active', pay: 'e5', field: 'it' }; }
  var NAVY_DAYS = { e5: 180, e9: 120, o4: 120, o5: 90 };
  var skillTool = {
    id: 'skillbridge', topic: 'career', name: 'SkillBridge and certifications',
    blurb: 'See when your SkillBridge window opens and which certifications fit your field.',
    intro: 'Find out when your SkillBridge window opens and which civilian certifications fit the work you want.',
    source: function () { return 'DoD allows SkillBridge in the last 180 days of service with commander approval. Each branch sets its own rules, so check your branch\'s current instruction.'; },
    render: function () {
      var st = getState('skillbridge', sbDefaults);
      return '<div class="tool-form">' +
        field('sb-date', 'Separation date', '<input class="input" type="date" id="sb-date" value="' + esc(st.date) + '">') +
        '<div class="field-pair">' + selectField('sb-branch', 'Branch', Object.keys(BRANCH).map(function (k) { return [k, BRANCH[k]]; }), st.branch) +
        selectField('sb-comp', 'Component', [['active', 'Active duty'], ['guard', 'Guard'], ['reserve', 'Reserve']], st.comp) + '</div>' +
        '<div id="sb-pay-wrap">' + selectField('sb-pay', 'Navy paygrade', [['e5', 'E-5 and below'], ['e9', 'E-6 to E-9'], ['o4', 'O-4 and below'], ['o5', 'O-5 and above']], st.pay) + '</div>' +
        selectField('sb-field', 'Work you\'re interested in', FIELDS.map(function (f) { return [f.id, f.name]; }), st.field) +
        '</div><aside class="tool-result" aria-live="polite" aria-label="Result"></aside>';
    },
    update: function (ctx, root, initial) {
      var st = getState('skillbridge', sbDefaults);
      st.date = val(root, 'sb-date'); st.branch = val(root, 'sb-branch'); st.comp = val(root, 'sb-comp'); st.pay = val(root, 'sb-pay'); st.field = val(root, 'sb-field');
      if (!initial) putState('skillbridge', st);
      var navy = st.branch === 'navy';
      $(root, '#sb-pay-wrap').hidden = !navy;
      var days = navy ? (NAVY_DAYS[st.pay] || 180) : 180;
      var sep = ctx.parseYMD(st.date), t0 = ctx.today(), html = '<h2 class="result-h">Your SkillBridge window</h2>';
      if (ctx.prof().role === 'veteran') {
        html += '<p>SkillBridge is only for people still serving. Look at ' + resLink('apprenticeship', 'apprenticeships') + ', ' + resLink('vre', 'VR&E') + ' or ' + resLink('hoh', 'Hiring Our Heroes') + ' instead.</p>';
      } else if (!sep) {
        html += '<p>Add your separation date to see when your window opens.</p>';
      } else {
        var open = ctx.addDays(sep, -days), du = ctx.diffDays(sep, t0), dOpen = ctx.diffDays(open, t0);
        if (du <= 0) html += '<p><span class="chip">Closed</span></p><p>Your separation date has passed. Look at apprenticeships, VR&E or Hiring Our Heroes programs instead.</p>';
        else if (dOpen > 0) {
          html += '<p><span class="chip info">Opens in ' + plural(dOpen, 'day') + '</span></p>' +
            lines([['Window opens', ctx.fmt(open)], ['Last day of service', ctx.fmt(sep)], ['Length', plural(days, 'day')]]) +
            '<ol class="steps small"><li><span>Talk to your supervisor and command now. Approval can take months.</span></li>' +
            '<li><span>' + (ctx.diffDays(ctx.addDays(open, -120), t0) > 0 ? 'Pick a program and apply by about ' + ctx.fmt(ctx.addDays(open, -120)) + '.' : 'Pick a program and apply now. Most take a few months to approve.') + '</span></li>' +
            '<li><span>Submit your request through your branch\'s process, and finish the required TAP steps.</span></li></ol>';
        } else html += '<p><span class="chip now">Open now</span></p><p>You\'re inside your window. It closes on ' + ctx.fmt(sep) + '. Talk to your command today; programs need time to approve.</p>';
        if (st.comp !== 'active') html += '<p class="small">SkillBridge is mainly for active duty. Some Guard and Reserve members on Title 10 orders can take part; ask your unit.</p>';
        if (navy) html += '<p class="small muted">The Navy limits SkillBridge days by paygrade. Check the current NAVADMIN for your exact limit.</p>';
      }
      var f = fieldBy[st.field];
      if (f) html += '<h3 class="small-h">Certifications: ' + esc(f.name) + '</h3><ul class="cert-list">' + f.certs.map(function (c) { return '<li><strong>' + esc(c[0]) + '</strong><span class="small muted">' + esc(c[1]) + '</span></li>'; }).join('') + '</ul>' +
        '<p class="small">While you\'re serving, your branch may pay for the test. Check ' + (COOL[st.branch] ? ext(COOL[st.branch], BRANCH[st.branch] + ' COOL') : resLink('cool', 'COOL')) + '.</p>';
      html += '<div class="dl-actions">' + resLink('skillbridge', 'Find SkillBridge programs') + resLink('skillbridge-mos', 'SkillBridge guide') + resLink('hoh', 'Hiring Our Heroes') + '</div>';
      $(root, '.tool-result').innerHTML = html;
    }
  };

  /* =====================================================================
     9. Salary you need (break-even civilian salary)
     ===================================================================== */
  function salDefaults() { var p = C.prof(); var s = stateBy[p.state]; return { base: 3600, bah: 2100, bas: 480, other: 0, fed: '12', st: (s && s.mil === 'none') ? 0 : 4, health: 450 }; }
  var salaryTool = {
    id: 'salary', topic: 'money', name: 'Salary you need',
    blurb: 'Find the civilian salary that matches your military pay and benefits.',
    intro: 'Military pay is worth more than it looks: housing and food allowances aren\'t taxed, and health care is nearly free. Enter your numbers from your LES to see the civilian salary that keeps you even.',
    source: function () { return 'Tax advantage uses your federal bracket, your state rate and 7.65% Social Security and Medicare, because allowances skip all three. This is an estimate, not tax advice.'; },
    render: function () {
      var st = getState('salary', salDefaults);
      return '<div class="tool-form">' + exampleNote(st) +
        '<fieldset class="group"><legend>From your LES (monthly)</legend>' +
        moneyField('sl-base', 'Base pay', st.base) + moneyField('sl-bah', 'Housing allowance (BAH)', st.bah) + moneyField('sl-bas', 'Food allowance (BAS)', st.bas) +
        moneyField('sl-other', 'Other taxable pay', st.other, 'Special pays or bonuses you get every month. Leave 0 if none.') + '</fieldset>' +
        '<fieldset class="group"><legend>Taxes and health care</legend>' +
        selectField('sl-fed', 'Your federal tax bracket', [['10', '10%'], ['12', '12%'], ['22', '22%'], ['24', '24%'], ['32', '32%']], st.fed, 'Most junior enlisted are in the 10% or 12% bracket. Senior NCOs and officers are often 22%.') +
        numField('sl-st', 'State income tax rate', st.st, 'Use 0 if your new state has no income tax.', '%') +
        moneyField('sl-health', 'What civilian health coverage would cost you each month', st.health, 'Your share of premiums plus typical out-of-pocket costs.') + '</fieldset>' +
        '</div><aside class="tool-result" aria-live="polite" aria-label="Result"></aside>';
    },
    update: function (ctx, root, initial) {
      var st = getState('salary', salDefaults);
      st.base = num(val(root, 'sl-base')); st.bah = num(val(root, 'sl-bah')); st.bas = num(val(root, 'sl-bas')); st.other = num(val(root, 'sl-other'));
      st.fed = val(root, 'sl-fed'); st.st = Math.min(15, num(val(root, 'sl-st'))); st.health = num(val(root, 'sl-health'));
      if (!initial) { putState('salary', st); hideExample(root); }
      var rate = (num(st.fed) + st.st) / 100 + 0.0765;
      var taxable = (st.base + st.other) * 12, allow = (st.bah + st.bas) * 12;
      var adv = rate < 1 ? allow * rate / (1 - rate) : 0, hv = st.health * 12, need = taxable + allow + adv + hv;
      var parts = [['Base and other taxable pay', taxable], ['Housing and food allowances', allow], ['Tax advantage (allowances aren\'t taxed)', adv], ['Health care value', hv]];
      var html = bigResult('Civilian salary to break even', money0(need), 'a year, before taxes') +
        '<div class="bars">' + parts.map(function (p) {
          var w = need > 0 ? Math.max(1, p[1] / need * 100) : 0;
          return '<div class="bar-row"><div class="bar-label"><span>' + esc(p[0]) + '</span><span class="num">' + money0(p[1]) + '</span></div><div class="bar thin"><span style="width:' + w.toFixed(1) + '%"></span></div></div>';
        }).join('') + '</div>' +
        '<p class="small muted">Not counted: military retirement pay, TSP matching, commissary savings and paid leave differences. A job offer near this number keeps you about even; below it is a pay cut.</p>';
      if (!st.example) { ctx.saveResult('salary', { needed: Math.round(need) }); html += savedNote(); }
      $(root, '.tool-result').innerHTML = html;
    }
  };

  /* =====================================================================
     10. Transition budget planner
     ===================================================================== */
  function budDefaults() {
    var va = C.S.results && C.S.results.va ? C.S.results.va.monthly : 0;
    var ret = C.S.results && C.S.results.retirement ? C.S.results.retirement.net : 0;
    return { savings: 12000, finalPay: 4000, gap: 2, job: 4800, va: va, retired: ret, gibill: 0, spouse: 0, otherInc: 0,
      housing: 1800, utilities: 250, food: 700, transport: 500, health: 300, debt: 400, childcare: 0, otherCost: 300 };
  }
  var BUD_IN = [['va', 'VA disability pay'], ['retired', 'Military retired pay'], ['gibill', 'GI Bill housing allowance'], ['spouse', 'Spouse or partner take-home pay'], ['otherInc', 'Other income']];
  var BUD_COST = [['housing', 'Rent or mortgage'], ['utilities', 'Utilities and phone'], ['food', 'Groceries and eating out'], ['transport', 'Car, gas and insurance'], ['health', 'Health insurance and care'], ['debt', 'Debt payments'], ['childcare', 'Childcare'], ['otherCost', 'Everything else']];
  var budgetTool = {
    id: 'budget', topic: 'money', name: 'Transition budget',
    blurb: 'See how long your cash lasts between your last military paycheck and your first civilian one.',
    intro: 'Plan the gap between your last military paycheck and steady civilian income. See how many months your cash lasts and where you stand once the new job starts.',
    source: function () { return 'Use take-home (after-tax) amounts. The planner looks ahead up to 5 years. Military OneSource offers free financial counseling for a year after you get out.'; },
    render: function () {
      var st = getState('budget', budDefaults);
      return '<div class="tool-form">' + exampleNote(st) +
        '<fieldset class="group"><legend>Cash you\'ll have</legend>' + moneyField('bd-savings', 'Savings you can use', st.savings) +
        moneyField('bd-finalPay', 'Final paycheck and leave sell-back', st.finalPay, 'Your best guess after taxes and any debts.') + '</fieldset>' +
        '<fieldset class="group"><legend>Monthly income after you get out</legend>' +
        moneyField('bd-job', 'New job take-home pay', st.job) + numField('bd-gap', 'Months until that job pays', st.gap, 'Count the months with no job paycheck.') +
        BUD_IN.map(function (x) { return moneyField('bd-' + x[0], x[1], st[x[0]]); }).join('') + '</fieldset>' +
        '<fieldset class="group"><legend>Monthly costs</legend>' + BUD_COST.map(function (x) { return moneyField('bd-' + x[0], x[1], st[x[0]]); }).join('') + '</fieldset>' +
        '</div><aside class="tool-result" aria-live="polite" aria-label="Result"></aside>';
    },
    update: function (ctx, root, initial) {
      var st = getState('budget', budDefaults);
      ['savings', 'finalPay', 'job', 'gap'].concat(BUD_IN.map(function (x) { return x[0]; }), BUD_COST.map(function (x) { return x[0]; })).forEach(function (k) { st[k] = num(val(root, 'bd-' + k)); });
      st.gap = Math.max(0, Math.min(36, Math.round(st.gap)));
      if (!initial) { putState('budget', st); hideExample(root); }
      var need = BUD_COST.reduce(function (s, x) { return s + st[x[0]]; }, 0);
      var incNoJob = BUD_IN.reduce(function (s, x) { return s + st[x[0]]; }, 0), incAll = incNoJob + st.job;
      var bal = st.savings + st.finalPay, start = bal, low = bal, lowM = 0, runout = null, months = null;
      for (var m = 1; m <= 60; m++) {
        var prev = bal, net = (m <= st.gap ? incNoJob : incAll) - need;
        bal += net;
        if (bal < low) { low = bal; lowM = m; }
        if (bal < 0) { runout = m; months = (m - 1) + (net < 0 ? prev / -net : 0); break; }
      }
      var after = incAll - need, gapShort = need - incNoJob, html;
      if (runout === null) {
        html = bigResult('Your cash', 'Covered', after >= 0 ? 'Once the job starts, you add ' + money0(after) + ' a month.' : 'Lasts more than 5 years at this rate.');
      } else {
        var whole = Math.floor(months), sep = ctx.sepDate();
        var sub = whole < 1 ? 'Less than a month of cushion.' : (sep ? 'Runs out around ' + ctx.fmt(ctx.addDays(sep, Math.round(months * 30.4))) + '.' : '');
        html = bigResult('Your cash lasts about', whole < 1 ? 'Under 1 month' : plural(whole, 'month'), sub);
      }
      html += lines([['Monthly costs', money0(need)], ['Income while job hunting', money0(incNoJob) + ' a month'],
        ['Shortfall while job hunting', gapShort > 0 ? money0(gapShort) + ' a month' : 'None'], ['Once the job starts', (after >= 0 ? '+' : '') + money0(after) + ' a month'],
        ['Starting cash', money0(start)], runout === null ? ['Lowest point', money0(low) + (lowM ? ' (month ' + lowM + ')' : '')] : ['Cash runs out in', 'month ' + runout]]);
      var tips = [];
      if (after < 0) tips.push('Even with the new job, costs are higher than income. Look at housing and debt first; they\'re usually the biggest levers.');
      if (st.health === 0) tips.push('Health insurance shows $0. If you won\'t have TRICARE, TAMP or an employer plan, add premiums.');
      if (st.va === 0 && ctx.prof().claim !== 'no') tips.push('If you\'re filing a VA claim, try the VA pay calculator and add the estimate here once you have a rating.');
      tips.push('Free money coaching: ' + (C.resById['mos-finance'] ? C.resById['mos-finance'].name : 'Military OneSource') + '.');
      html += '<ul class="result-notes small">' + tips.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
      if (!st.example) { ctx.saveResult('budget', { covered: runout === null, months: runout === null ? null : Math.floor(months), after: Math.round(after) }); html += savedNote(); }
      $(root, '.tool-result').innerHTML = html;
    }
  };

  /* =====================================================================
     11. Retirement pay estimator (Phase 3)
     ===================================================================== */
  function rtDefaults() {
    var p = C.prof();
    return { plan: 'high3', comp: (p.component === 'guard' || p.component === 'reserve') ? 'reserve' : 'active', years: 20, points: 4500, high3: 5600, age: 60, sbp: 'full', base: 1500 };
  }
  var retirementTool = {
    id: 'retirement', topic: 'money', name: 'Retirement pay estimator',
    blurb: 'Estimate your monthly military retired pay and what the Survivor Benefit Plan costs.',
    intro: 'Estimate your monthly retired pay under High-3 or the Blended Retirement System (BRS), including Guard and Reserve retirement points, and see what Survivor Benefit Plan coverage costs and pays.',
    source: function () { return 'Formulas from DoD (militarypay.defense.gov) and DFAS, checked 30 Nov 2026. Retired pay rises each year with inflation. This is an estimate before taxes; DFAS (or the Coast Guard Pay and Personnel Center) sets your actual pay.'; },
    render: function () {
      var st = getState('retirement', rtDefaults);
      return '<div class="tool-form">' + exampleNote(st) +
        radios('rt-plan', 'Retirement plan', [['high3', 'High-3 (2.5% a year)'], ['brs', 'Blended Retirement System (2.0% a year)']], st.plan,
          'You\'re under High-3 if you joined before 2018 and didn\'t opt in to BRS.') +
        radios('rt-comp', 'Component', [['active', 'Active duty'], ['reserve', 'Guard or Reserve']], st.comp) +
        '<div id="rt-years-wrap">' + numField('rt-years', 'Years of service', st.years, 'Count partial years too, like 22.5.') + '</div>' +
        '<div id="rt-points-wrap">' + numField('rt-points', 'Total retirement points', st.points, 'From your points statement. Points ÷ 360 = years of service for the formula.') +
        numField('rt-age', 'Age when retired pay starts', st.age, 'Usually 60. It can start earlier (not before 50) if you served qualifying active duty after Jan 28, 2008.') + '</div>' +
        moneyField('rt-high3', 'Your High-3: average monthly base pay', st.high3, 'The average of your highest 36 months of base pay. Your LES and the DFAS pay tables have the numbers.') +
        selectField('rt-sbp', 'Survivor Benefit Plan coverage for your spouse', [['full', 'Full coverage (based on full retired pay)'], ['partial', 'Partial coverage (pick a base amount)'], ['none', 'No coverage']], st.sbp,
          'Anything less than full coverage needs your spouse\'s notarized written consent.') +
        '<div id="rt-base-wrap">' + moneyField('rt-base', 'SBP base amount (monthly)', st.base, 'Can be as low as $300 or as high as your full retired pay.') + '</div>' +
        '</div><aside class="tool-result" aria-live="polite" aria-label="Result"></aside>';
    },
    update: function (ctx, root, initial) {
      var st = getState('retirement', rtDefaults);
      st.plan = radioVal(root, 'rt-plan') || st.plan; st.comp = radioVal(root, 'rt-comp') || st.comp;
      st.years = num(val(root, 'rt-years')); st.points = num(val(root, 'rt-points')); st.age = num(val(root, 'rt-age'));
      st.high3 = num(val(root, 'rt-high3')); st.sbp = val(root, 'rt-sbp'); st.base = num(val(root, 'rt-base'));
      if (!initial) { putState('retirement', st); hideExample(root); }
      var reserve = st.comp === 'reserve';
      $(root, '#rt-years-wrap').hidden = reserve;
      $(root, '#rt-points-wrap').hidden = !reserve;
      $(root, '#rt-base-wrap').hidden = st.sbp !== 'partial';
      var mult = st.plan === 'brs' ? 2.0 : 2.5;
      var years = Math.min(40, reserve ? st.points / 360 : st.years);
      var pct = Math.round(years * mult * 100) / 100;
      var gross = st.high3 * pct / 100;
      var base = st.sbp === 'full' ? gross : (st.sbp === 'partial' ? Math.min(Math.max(st.base, 300), gross) : 0);
      var cost = base * 0.065, annuity = base * 0.55, net = gross - cost;
      var html = bigResult('Estimated retired pay', money0(gross) + '/mo', pct + '% of your High-3 (' + (Math.round(years * 100) / 100) + ' years × ' + mult.toFixed(1) + '%)') +
        lines([['Retired pay a year', money0(gross * 12)], ['SBP cost', st.sbp === 'none' ? 'None' : money0(cost) + ' a month'],
          ['After SBP, before taxes', money0(net) + ' a month'], ['Your spouse would receive', st.sbp === 'none' ? 'Nothing from SBP' : money0(annuity) + ' a month']]);
      var notes = [];
      if (reserve) notes.push('Guard and Reserve retired pay usually starts at age ' + (st.age && st.age < 60 ? st.age + ' in your case' : '60') + '. You must apply for it; it doesn\'t start on its own. Before then, it pays nothing.');
      if (!reserve && st.years < 20) notes.push('Active-duty retired pay generally needs 20 years of service (medical retirements follow different rules).');
      if (st.plan === 'brs') notes.push('BRS lets you take a lump sum of 25% or 50% of the value of your retired pay, in exchange for smaller monthly checks until full Social Security age. Decide at least 90 days before you retire, and get free financial counseling first.');
      if (st.sbp !== 'none') notes.push('SBP costs 6.5% of the base amount (slightly less for small base amounts). Premiums stop after 30 years of payments and age 70. Since 2023, survivors can receive SBP and VA DIC in full.');
      if (st.sbp === 'none' || st.sbp === 'partial') notes.push('Less than full coverage needs your spouse\'s notarized consent, and the choice is very hard to change later.');
      notes.push('Retired pay is taxed federally. Check your state with the ' + 'State benefits finder' + '.');
      html += '<ul class="result-notes small">' + notes.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
        '<p class="small"><a href="#tool-states">Open the state benefits finder</a> · <a href="#guide-retirement">Read the retirement guide</a></p>';
      if (!st.example) { ctx.saveResult('retirement', { gross: Math.round(gross), net: Math.round(net), pct: pct, plan: st.plan }); html += savedNote(); }
      $(root, '.tool-result').innerHTML = html;
    }
  };

  window.NM_TOOLS = [vaTool, gibillTool, healthTool, statesTool, jobsTool, resumeTool, skillTool, salaryTool, budgetTool, compareTool, retirementTool];
  window.NM_TOOLS_SET_CTX = function (ctx) { C = ctx; };
})();
