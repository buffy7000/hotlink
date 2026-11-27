(function () {
  var S = window.STR, C = window.MvnoCalc;
  var BUCKETS = { xs: [0, 3], m: [5, 15], l: [20, 30], xl: [31, Infinity] };

  function $(id) { return document.getElementById(id); }
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function won(n) { return n.toLocaleString('ko-KR') + '원'; }
  function todayKST() {
    return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());
  }
  function ctaUrl(ev, plan, pos) {
    var u = new URL(ev.source_url);
    u.searchParams.set('utm_source', 'hotlink');
    u.searchParams.set('utm_medium', 'referral');
    u.searchParams.set('utm_campaign', 'mvno');
    u.searchParams.set('utm_content', plan.slug + '_' + pos);
    return u.toString();
  }

  var state = { data: 'm', voice: 'mid', keep: 'all', only5g: false };
  var ev, today;

  function chips(name, opts) {
    return opts.map(function (o) {
      return '<label><input type="radio" name="' + name + '" value="' + esc(o.v) + '"' +
        (state[name] === o.v ? ' checked' : '') + '><span>' + esc(o.t) + '</span></label>';
    }).join('');
  }

  function renderQuiz() {
    $('quiz').innerHTML =
      '<fieldset class="q"><legend>' + esc(S.q.data) + '</legend><div class="chips">' + chips('data', S.dataOpts) + '</div></fieldset>' +
      '<fieldset class="q"><legend>' + esc(S.q.voice) + '</legend><div class="chips">' + chips('voice', S.voiceOpts) + '</div></fieldset>' +
      '<fieldset class="q"><legend>' + esc(S.q.keep) + '</legend><div class="chips">' + chips('keep', S.keepOpts) + '</div></fieldset>';
  }

  function keepMonths() { return state.keep === 'all' ? null : Number(state.keep); }

  function pick() {
    var ranked = C.rank(ev, keepMonths());
    var notes = [];
    var list = ranked;
    if (state.voice === 'high') {
      var v = ranked.filter(function (r) { return r.plan.voice_unlimited; });
      if (v.length) list = v; else notes.push(S.noVoice);
    }
    var b = BUCKETS[state.data];
    var inB = list.filter(function (r) { return r.plan.data_gb >= b[0] && r.plan.data_gb <= b[1]; });
    if (inB.length) list = inB;
    else if (state.data === 'xl') {
      notes.push(S.noUnlimited);
      var max = Math.max.apply(null, list.map(function (r) { return r.plan.data_gb; }));
      list = list.filter(function (r) { return r.plan.data_gb === max; });
    }
    var out = list.slice(0, 3);
    ranked.forEach(function (r) { if (out.length < 3 && out.indexOf(r) < 0) out.push(r); });
    return { top: out[0], alts: out.slice(1, 3), notes: notes };
  }

  function giftLines(r) {
    var p = r.plan;
    var lines = ['M마켓포인트 월 ' + won(p.monthly_point) + ' × ' + p.months + '개월'];
    if (p.usim) lines.push('유심혜택 ' + won(p.usim) + ' (바로배송유심/편의점 바로유심 가입 시)');
    return lines;
  }

  function renderResult() {
    var res = pick(), t = res.top, p = t.plan;
    var html = '';
    res.notes.forEach(function (n) { html += '<div class="notice">' + esc(n) + '</div>'; });
    html += '<article class="card top"><span class="badge">' + esc(S.top) + '</span>' +
      '<span class="badge warn">' + esc(S.daysLeft(C.daysLeft(ev, today))) + '</span>' +
      '<div class="name">' + esc(p.name) + '</div>' +
      '<div class="gain">' + esc(S.gain(t.hold, t.net)) + '</div>' +
      '<div>' + esc(S.feePerMonth) + ' ' + won(p.fee) + ' · ' + esc(S.effective(t.effectiveMonthly)) + '</div>' +
      '<h3>' + esc(S.giftTitle) + '</h3><ul class="list">' +
      giftLines(t).map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>' +
      (p.extra ? '<div class="notice">' + esc(S.excluded) + ': ' + esc(p.extra) + '</div>' : '') +
      (p.flag ? '<div class="notice"><b>' + esc(S.review) + '</b> ' + esc(p.flag) + '</div>' : '') +
      '<h3>' + esc(S.stepsTitle) + '</h3><ol class="steps">' +
      S.steps(ev).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>' +
      '<h3>' + esc(S.mustKnow) + '</h3><ul class="list">' +
      ev.conditions.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>' +
      '<a class="btn" rel="noopener" href="' + esc(ctaUrl(ev, p, 'top')) + '">' + esc(S.cta) + '</a>' +
      '</article>';
    if (res.alts.length) {
      html += '<h2>' + esc(S.alt) + '</h2><div class="alt-grid">' + res.alts.map(function (r, i) {
        return '<div class="alt"><b>' + esc(r.plan.name) + '</b>' +
          '<div class="gain">' + esc(S.gain(r.hold, r.net)) + '</div>' +
          '<div class="muted small">' + esc(S.feePerMonth) + ' ' + won(r.plan.fee) + '</div>' +
          '<a class="btn ghost" rel="noopener" href="' + esc(ctaUrl(ev, r.plan, 'alt' + (i + 1))) + '">' + esc(S.cta) + '</a></div>';
      }).join('') + '</div>';
    }
    $('result').innerHTML = html;
  }

  function renderTable() {
    var rows = C.rank(ev, keepMonths()).filter(function (r) { return !state.only5g || r.plan.is_5g; });
    var th = S.th;
    $('tbl').innerHTML = '<thead><tr><th>' + th.rank + '</th><th>' + th.plan + '</th><th>' + th.fee +
      '</th><th>' + th.gift + '</th><th>' + th.net + '</th></tr></thead><tbody>' +
      rows.map(function (r, i) {
        return '<tr><td>' + (i + 1) + '</td><td>' + esc(r.plan.name) + (r.plan.flag ? ' <span class="badge warn">' + esc(S.review) + '</span>' : '') +
          '</td><td>' + won(r.plan.fee) + '</td><td>' + won(r.received) + '</td><td class="pos">' +
          (r.net >= 0 ? '+' : '') + won(r.net) + '</td></tr>';
      }).join('') + '</tbody>';
  }

  function renderAfter() {
    var sched = C.payouts(ev.plans[0], ev);
    var last = sched.reduce(function (m, p) { return Math.max(m, p.idx); }, 0);
    $('after').innerHTML = '<h2>' + esc(S.afterTitle) + '</h2>' +
      '<div class="warnbox">' + esc(S.afterWarn) + '</div>' +
      '<p>' + esc(S.afterHold(last)) + '</p>' +
      '<ul class="tl">' + ev.payout_schedule.map(function (s) {
        var parts = [];
        if (s.event_code) parts.push('이벤트 포인트 ' + won(s.event_code) + '~');
        if (s.usim) parts.push('유심 혜택 ' + won(s.usim));
        return '<li><b>' + esc(s.month) + '</b> · ' + esc(parts.join(' + ')) + '</li>';
      }).join('') + '</ul>' +
      '<p class="muted small">요금제별 금액은 다를 수 있어요. 위는 이벤트 포인트 최대 기준이에요.</p>';
  }

  function renderTrust() {
    $('trust').innerHTML = '<h2>' + esc(S.trustTitle) + '</h2>' +
      '<p>' + esc(S.checkedAt(ev.collected_at)) + ' · ' + esc(ev.event_name) + ' (' + esc(ev.period.start) + ' ~ ' + esc(ev.period.end) + ')</p>' +
      '<a class="btn ghost" rel="noopener" href="' + esc(ev.source_url) + '">' + esc(S.source) + '</a>' +
      '<details><summary>' + esc(S.trustTitle) + '</summary><ul class="list">' +
      S.basis.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul></details>';
  }

  function renderAll() { renderResult(); renderTable(); }

  function init(json) {
    today = todayKST();
    $('headline').textContent = S.headline;
    $('disclaimer').textContent = S.disclaimer;
    var live = (json.events || []).filter(function (e) {
      return e.review && e.review.status === 'approved' && !C.isEnded(e, today);
    });
    if (!live.length) {
      $('empty').hidden = false;
      $('empty').textContent = S.noEvent;
      return;
    }
    ev = live[0];
    $('checked').textContent = S.checkedAt(ev.collected_at);
    $('tableTitle').textContent = S.tableTitle;
    $('only5gLabel').textContent = S.fiveGOnly;
    $('app').hidden = false;
    renderQuiz(); renderAfter(); renderTrust(); renderAll();

    $('quiz').addEventListener('change', function (e) {
      if (e.target.name) { state[e.target.name] = e.target.value; renderAll(); }
    });
    $('only5g').addEventListener('change', function (e) { state.only5g = e.target.checked; renderTable(); });
  }

  fetch('data/events.json', { cache: 'no-cache' })
    .then(function (r) { return r.json(); })
    .then(init)
    .catch(function () { $('headline').textContent = S.headline; $('empty').hidden = false; $('empty').textContent = S.noEvent; });
})();
