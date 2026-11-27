(function () {
  var S = window.STR, C = window.MvnoCalc;
  var BUCKETS = { xs: [0, 3], m: [5, 15], l: [20, 30], xl: [31, Infinity] };
  var COLORS = ['#2563eb', '#0891b2', '#7c3aed', '#db2777', '#ea580c', '#475569'];

  function $(id) { return document.getElementById(id); }
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function won(n) { return n.toLocaleString('ko-KR') + '원'; }
  function signed(n) { return (n >= 0 ? '+' : '') + won(n); }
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

  function keepMonths() { return state.keep === 'all' ? null : Number(state.keep); }

  /* ---------- 상단: 티커 · 히어로 · 원형 ---------- */
  var tickerTimer = null;
  function renderTicker() {
    var r = C.rank(ev, null).slice(0, 3), i = 0;
    function show() {
      var x = r[i % r.length];
      $('ticker').innerHTML = '<span class="rk">' + x.rank + '</span><span class="nm">' + esc(x.plan.name) +
        '</span><span class="nt">' + esc(signed(x.net)) + '</span>';
      i++;
    }
    show();
    clearInterval(tickerTimer);
    tickerTimer = setInterval(show, 3000);
  }

  function renderHero() {
    var best = C.rank(ev, null)[0];
    $('hero').innerHTML = '<span class="kick">' + esc(S.heroKicker(ev, C.daysLeft(ev, today))) + '</span>' +
      '<div class="t">' + esc(S.heroTitle(best.hold, S.won10k(best.net))) + '</div>' +
      '<div class="s">' + esc(S.heroSub(ev)) + '</div>' +
      '<a class="go" href="#sec-quiz">' + esc(S.heroCta) + ' ›</a>';
  }

  function shortName(n) { return n.replace(/^5G\s*/, '').replace(/\(.*\)/, ''); }

  function renderCircles() {
    var rows = C.rank(ev, null);
    $('circleTitle').textContent = S.circleTitle(S.won10k(rows[0].net));
    $('circleAll').textContent = S.circleAll + ' ›';
    $('circles').innerHTML = rows.map(function (r, i) {
      var gb = r.plan.data_gb;
      return '<a class="circle" href="#sec-quiz" data-plan="' + esc(r.plan.slug) + '">' +
        '<div class="ic" style="background:' + COLORS[i % COLORS.length] + '"><b>' + esc(gb) + 'GB</b><i>' + (r.plan.is_5g ? '5G' : 'LTE') + '</i></div>' +
        '<div class="c1">' + esc(S.circleGet(S.won10k(r.net))) + '</div>' +
        '<div class="c2">' + esc(shortName(r.plan.name)) + '</div></a>';
    }).join('');
  }

  /* ---------- 퀴즈 + 결과 ---------- */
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

  function renderResult() {
    var res = pick(), t = res.top, p = t.plan;
    var html = '';
    res.notes.forEach(function (n) { html += '<div class="notice">' + esc(n) + '</div>'; });
    html += '<article class="top"><span class="badge">' + esc(S.top) + '</span>' +
      '<span class="badge warn">' + esc(S.daysLeft(C.daysLeft(ev, today))) + '</span>' +
      '<div class="name">' + esc(p.name) + '</div>' +
      '<div class="gain">' + esc(S.gain(t.hold, t.net)) + '</div>' +
      '<div>' + esc(S.feePerMonth) + ' ' + won(p.fee) + ' · ' + esc(S.effective(t.effectiveMonthly)) + '</div>' +
      '<h3>' + esc(S.giftTitle) + '</h3><ul class="list">' +
      ['M마켓포인트 월 ' + won(p.monthly_point) + ' × ' + p.months + '개월']
        .concat(p.usim ? ['유심혜택 ' + won(p.usim) + ' (바로배송유심/편의점 바로유심 가입 시)'] : [])
        .map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>' +
      (p.extra ? '<div class="notice">' + esc(S.excluded) + ': ' + esc(p.extra) + '</div>' : '') +
      (p.flag ? '<div class="notice"><b>' + esc(S.review) + '</b> ' + esc(p.flag) + '</div>' : '') +
      '<h3>' + esc(S.stepsTitle) + '</h3>' +
      S.steps(ev).map(function (s, i) { return '<div class="step"><span class="stepno">' + (i + 1) + '</span>' + esc(s) + '</div>'; }).join('') +
      '<a class="btn" rel="noopener" href="' + esc(ctaUrl(ev, p, 'top')) + '">' + esc(S.cta) + '</a></article>';
    if (res.alts.length) {
      html += '<h3 class="alt-title">' + esc(S.alt) + '</h3><div class="alt-grid">' + res.alts.map(function (r, i) {
        return '<div class="alt"><b>' + esc(r.plan.name) + '</b>' +
          '<div class="gain">' + esc(S.gain(r.hold, r.net)) + '</div>' +
          '<div class="muted small">' + esc(S.feePerMonth) + ' ' + won(r.plan.fee) + '</div>' +
          '<a class="btn ghost" rel="noopener" href="' + esc(ctaUrl(ev, r.plan, 'alt' + (i + 1))) + '">' + esc(S.cta) + '</a></div>';
      }).join('') + '</div>';
    }
    $('result').innerHTML = html;
  }

  /* ---------- 테마 캐러셀 ---------- */
  function renderCarousels() {
    var ranked = C.rank(ev, keepMonths());
    var sets = {
      net: ranked.slice(0, 6),
      cheap: ranked.filter(function (r) { return r.plan.fee <= 10400; }),
      call: ranked.filter(function (r) { return r.plan.voice_unlimited; })
    };
    $('carousels').innerHTML = S.carousels.map(function (c) {
      var rows = sets[c.id];
      if (!rows.length) return '';
      return '<div class="gap"></div><section class="sec"><div class="sec-head"><h2>' + esc(c.t) + '</h2></div>' +
        '<p class="sub">' + esc(c.sub) + '</p><div class="hscroll">' + rows.map(function (r) {
          return '<a class="cs-card" rel="noopener" href="' + esc(ctaUrl(ev, r.plan, 'cs-' + c.id)) + '">' +
            '<span class="tag' + (r.plan.flag ? ' warn' : '') + '">' + esc(r.plan.flag ? S.review : (r.plan.is_5g ? '5G' : 'LTE')) + '</span>' +
            '<div class="nm">' + esc(r.plan.name) + '</div>' +
            '<div class="fee">' + esc(S.feePerMonth) + ' ' + won(r.plan.fee) + '</div>' +
            '<div class="net">' + esc(signed(r.net)) + '</div></a>';
        }).join('') + '</div></section>';
    }).join('');
  }

  /* ---------- 이득 차트 ---------- */
  function renderChart() {
    $('chartTitle').textContent = S.chartTitle;
    $('chartSub').textContent = S.chartSub;
    var rows = C.rank(ev, keepMonths());
    var max = Math.max.apply(null, rows.map(function (r) { return Math.max(r.net, 0); })) || 1;
    $('chart').innerHTML = rows.map(function (r) {
      return '<li><span class="n">' + r.rank + '</span><span class="nm">' + esc(r.plan.name) + '</span>' +
        '<span class="v">' + esc(signed(r.net)) + '</span>' +
        '<span class="bar"><i style="width:' + Math.round(Math.max(r.net, 0) / max * 100) + '%"></i></span></li>';
    }).join('');
  }

  /* ---------- 일정 · 체크리스트 · 표 · 출처 ---------- */
  function renderAfter() {
    var last = C.payouts(ev.plans[0], ev).reduce(function (m, p) { return Math.max(m, p.idx); }, 0);
    $('sec-after').innerHTML = '<div class="sec-head"><h2>📅 ' + esc(S.afterTitle) + '</h2></div>' +
      '<div class="warnbox">⚠️ ' + esc(S.afterWarn) + '</div>' +
      '<p>' + esc(S.afterHold(last)) + '</p>' +
      '<ul class="tl">' + ev.payout_schedule.map(function (s) {
        var parts = [];
        if (s.event_code) parts.push('이벤트 포인트 ' + won(s.event_code) + '~');
        if (s.usim) parts.push('유심 혜택 ' + won(s.usim));
        return '<li><b>' + esc(s.month) + '</b> · ' + esc(parts.join(' + ')) + '</li>';
      }).join('') + '</ul>' +
      '<p class="muted small">요금제별 금액은 다를 수 있어요. 위는 이벤트 포인트 최대 기준이에요.</p>';
  }

  function renderGuide() {
    $('sec-guide').innerHTML = '<div class="sec-head"><h2>' + esc(S.guideTitle) + '</h2></div>' +
      '<p class="sub">' + esc(S.guideSub) + '</p><ul class="check">' +
      ev.conditions.map(function (c, i) {
        return '<li><label><input type="checkbox" data-i="' + i + '"><span>' + esc(c) + '</span></label></li>';
      }).join('') + '</ul>';
  }

  function renderTable() {
    var rows = C.rank(ev, keepMonths()).filter(function (r) { return !state.only5g || r.plan.is_5g; });
    var th = S.th;
    $('tbl').innerHTML = '<thead><tr><th>' + th.rank + '</th><th>' + th.plan + '</th><th>' + th.fee +
      '</th><th>' + th.gift + '</th><th>' + th.net + '</th></tr></thead><tbody>' +
      rows.map(function (r, i) {
        return '<tr><td>' + (i + 1) + '</td><td>' + esc(r.plan.name) + (r.plan.flag ? ' <span class="badge warn">' + esc(S.review) + '</span>' : '') +
          '</td><td>' + won(r.plan.fee) + '</td><td>' + won(r.received) + '</td><td class="pos">' + esc(signed(r.net)) + '</td></tr>';
      }).join('') + '</tbody>';
  }

  function renderTrust() {
    $('trust').innerHTML = '<div class="sec-head"><h2>' + esc(S.trustShort) + '</h2></div>' +
      '<p>' + esc(S.checkedAt(ev.collected_at)) + ' · ' + esc(ev.event_name) + ' (' + esc(ev.period.start) + ' ~ ' + esc(ev.period.end) + ')</p>' +
      '<a class="btn ghost" rel="noopener" href="' + esc(ev.source_url) + '">' + esc(S.source) + '</a>' +
      '<details><summary>' + esc(S.trustTitle) + '</summary><ul class="list">' +
      S.basis.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul></details>';
  }

  function renderDynamic() { renderResult(); renderCarousels(); renderChart(); renderTable(); }

  /* ---------- 하단 탭바 + 스크롤 감지 ---------- */
  function initTabbar() {
    var nav = $('tabbar');
    nav.innerHTML = S.tabs.map(function (t) {
      return '<a href="#' + t.id + '" data-id="' + t.id + '"><i>' + t.i + '</i>' + esc(t.t) + '</a>';
    }).join('');
    nav.hidden = false;
    function mark(id) {
      [].forEach.call(nav.querySelectorAll('a'), function (a) { a.classList.toggle('on', a.dataset.id === id); });
    }
    mark(S.tabs[0].id);
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) mark(e.target.id); });
    }, { rootMargin: '-35% 0px -60% 0px' });
    S.tabs.forEach(function (t) { var el = $(t.id); if (el) io.observe(el); });
  }

  function init(json) {
    today = todayKST();
    $('brand').innerHTML = '<b>H</b>' + esc(S.brand);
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
    $('quizTitle').textContent = S.quizTitle;
    $('moreTitle').textContent = S.moreTitle;
    $('only5gLabel').textContent = S.fiveGOnly;
    $('app').hidden = false;
    renderTicker(); renderHero(); renderCircles(); renderQuiz();
    renderAfter(); renderGuide(); renderTrust(); renderDynamic(); initTabbar();

    $('quiz').addEventListener('change', function (e) {
      if (e.target.name) { state[e.target.name] = e.target.value; renderDynamic(); }
    });
    $('only5g').addEventListener('change', function (e) { state.only5g = e.target.checked; renderTable(); });
  }

  fetch('data/events.json', { cache: 'no-cache' })
    .then(function (r) { return r.json(); })
    .then(init)
    .catch(function () { $('empty').hidden = false; $('empty').textContent = S.noEvent; });
})();
