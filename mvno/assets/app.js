(function () {
  var S = window.STR, C = window.MvnoCalc;
  var BUCKETS = { xs: [0, 3], m: [5, 15], l: [20, 30] };
  var CHEAP_MAX = 10000;
  var UNLIM_MIN_KBPS = 1000; // 소진 후 1Mbps 이상만 '무제한'으로 본다 (400Kbps는 메신저 수준)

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
  function ctaUrl(plan, pos) {
    var u = new URL(ev.source_url);
    u.searchParams.set('utm_source', 'hotlink');
    u.searchParams.set('utm_medium', 'referral');
    u.searchParams.set('utm_campaign', 'mvno');
    u.searchParams.set('utm_content', plan.slug + '_' + pos);
    return u.toString();
  }
  // "1Mbps" → 1000, "400Kbps" → 400 (정렬용)
  function kbps(s) {
    var m = /([\d.]+)\s*(M|K)bps/i.exec(s || '');
    return m ? Number(m[1]) * (m[2].toUpperCase() === 'M' ? 1000 : 1) : 0;
  }
  function isUnlim(p) { return kbps(p.after_speed) >= UNLIM_MIN_KBPS; }

  var state = { data: 'm', voice: 'mid', keep: 'all', only5g: false };
  var ev, today;

  function keepMonths() { return state.keep === 'all' ? null : Number(state.keep); }

  /* ---------- 요금제 카드: 요금제 설명이 먼저, 사은품은 그 아래 ---------- */
  function planCard(r, pos, opt) {
    opt = opt || {};
    var p = r.plan;
    var data = esc(p.data_gb + 'GB') + (p.after_speed ? ' <em>+ ' + esc(S.dataAfter(p.after_speed)) + '</em>' : '');
    var voice = esc(p.voice) + (p.voice_extra ? ' <small>(+' + esc(p.voice_extra) + ')</small>' : '');
    var gifts = [S.giftPoint(S.won10k(p.monthly_point), p.months)];
    if (p.usim) gifts.push(S.giftUsim(S.won10k(p.usim)));
    return '<article class="plan' + (opt.highlight ? ' hl' : '') + '">' +
      '<div class="p-tags">' + (opt.rank ? '<span class="rk">' + opt.rank + '</span>' : '') +
        '<span>' + esc(ev.carrier) + '</span><span>' + esc(ev.network) + '</span><span>' + (p.is_5g ? '5G' : 'LTE') + '</span>' +
        (isUnlim(p) ? '<span class="t-unl">무제한</span>' : '') +
        (p.flag ? '<span class="t-warn">' + esc(S.review) + '</span>' : '') + '</div>' +
      '<h3 class="p-name">' + esc(p.name) + '</h3>' +
      '<ul class="p-spec"><li><b>데이터</b>' + data + '</li><li><b>' + esc(S.voice) + '</b>' + voice +
        '</li><li><b>' + esc(S.sms) + '</b>' + esc(p.sms) + '</li></ul>' +
      (p.data_note ? '<p class="p-note">' + esc(p.data_note) + '</p>' : '') +
      '<div class="p-fee"><span>' + esc(S.perMonth) + '</span> ' + p.fee.toLocaleString('ko-KR') + '<span>원</span></div>' +
      '<div class="p-gift"><div class="g-head">' + esc(S.giftHead(S.won10k(r.giftTotal))) +
        '<span class="dd">' + esc(S.daysLeft(C.daysLeft(ev, today))) + '</span></div>' +
        '<div class="g-items">' + gifts.map(esc).join(' · ') + '</div>' +
        '<div class="g-net">' + esc(S.netLine(r.hold, r.net)) + '</div>' +
        '<div class="g-eff">' + esc(S.effLine(r.effectiveMonthly)) + '</div></div>' +
      (p.extra ? '<p class="p-note">' + esc(S.excluded) + ': ' + esc(p.extra) + '</p>' : '') +
      (p.flag ? '<p class="p-note warn">' + esc(p.flag) + '</p>' : '') +
      '<a class="btn" rel="noopener" href="' + esc(ctaUrl(p, pos)) + '">' + esc(S.cta) + '</a>' +
      '</article>';
  }

  /* ---------- 히어로 2장 + 두 축 바로가기 ---------- */
  function renderTop(all) {
    var cheapest = all.slice().sort(function (a, b) { return a.plan.fee - b.plan.fee; })[0];
    var biggest = all.slice().sort(function (a, b) { return b.giftTotal - a.giftTotal; })[0];
    var slides = [
      { d: S.heroCheap(cheapest.plan.fee), href: '#sec-cheap', cls: 'h-cheap' },
      { d: S.heroGift(S.won10k(biggest.giftTotal)), href: '#sec-rank', cls: 'h-gift' }
    ];
    $('heroes').innerHTML = slides.map(function (x) {
      return '<a class="hero ' + x.cls + '" href="' + x.href + '"><span class="kick">' + esc(x.d.kick) + '</span>' +
        '<div class="t">' + esc(x.d.t) + '</div><div class="s">' + esc(x.d.s) + '</div>' +
        '<span class="go">' + esc(S.heroGo) + ' ›</span></a>';
    }).join('');

    var counts = [cheapList(all).length, unlimList(all).length];
    $('axis').innerHTML = S.axis.map(function (a, i) {
      return '<a href="' + a.href + '"><i>' + a.i + '</i><b>' + esc(a.t) + '</b><span>' + esc(a.s) + ' · ' + counts[i] + '개</span></a>';
    }).join('');
  }

  function cheapList(all) {
    return all.filter(function (r) { return r.plan.fee <= CHEAP_MAX; })
      .sort(function (a, b) { return a.plan.fee - b.plan.fee || b.net - a.net; });
  }
  function unlimList(all) {
    return all.filter(function (r) { return isUnlim(r.plan); })
      .sort(function (a, b) { return kbps(b.plan.after_speed) - kbps(a.plan.after_speed) || a.plan.fee - b.plan.fee; });
  }

  /* ---------- 섹션(랭킹 · 가성비 · 무제한) ---------- */
  function renderSection(id, title, sub, rows, limit, ranked) {
    var el = $(id);
    var head = '<div class="sec-head"><h2>' + esc(title) + '</h2></div><p class="sub">' + esc(sub) + '</p>';
    if (!rows.length) { el.innerHTML = head + '<p class="empty">' + esc(S.emptyAxis) + '</p>'; return; }
    var cards = rows.map(function (r, i) {
      return '<div class="pwrap' + (limit && i >= limit ? ' more-item' : '') + '">' +
        planCard(r, id.replace('sec-', ''), { rank: ranked ? i + 1 : 0 }) + '</div>';
    }).join('');
    var toggle = limit && rows.length > limit
      ? '<button type="button" class="more-btn" aria-expanded="false">' + esc(S.showAll(rows.length)) + '</button>' : '';
    el.innerHTML = head + '<div class="plist collapsed">' + cards + '</div>' + toggle;
    var btn = el.querySelector('.more-btn');
    if (btn) btn.addEventListener('click', function () {
      var list = el.querySelector('.plist');
      var open = list.classList.toggle('collapsed') === false;
      btn.setAttribute('aria-expanded', open);
      btn.textContent = open ? S.showLess : S.showAll(rows.length);
    });
  }

  /* ---------- 맞춤 추천 ---------- */
  function chips(name, opts) {
    return opts.map(function (o) {
      return '<label><input type="radio" name="' + name + '" value="' + esc(o.v) + '"' +
        (state[name] === o.v ? ' checked' : '') + '><span>' + esc(o.t) + '</span></label>';
    }).join('');
  }

  function renderQuiz() {
    $('quizTitle').textContent = S.quizTitle;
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
    var inB;
    if (state.data === 'xl') {
      inB = list.filter(function (r) { return isUnlim(r.plan); });
      if (!inB.length) {
        notes.push(S.noUnlimited);
        var max = Math.max.apply(null, list.map(function (r) { return r.plan.data_gb; }));
        inB = list.filter(function (r) { return r.plan.data_gb === max; });
      }
    } else {
      var b = BUCKETS[state.data];
      inB = list.filter(function (r) { return r.plan.data_gb >= b[0] && r.plan.data_gb <= b[1]; });
    }
    if (inB.length) list = inB;
    var out = list.slice(0, 3);
    ranked.forEach(function (r) { if (out.length < 3 && out.indexOf(r) < 0) out.push(r); });
    return { top: out[0], alts: out.slice(1, 3), notes: notes };
  }

  function renderResult() {
    var res = pick();
    var html = res.notes.map(function (n) { return '<div class="notice">' + esc(n) + '</div>'; }).join('');
    html += '<div class="res-label">' + esc(S.top) + '</div>' + planCard(res.top, 'quiz-top', { highlight: true }) +
      '<div class="steps-box"><h3>' + esc(S.stepsTitle) + '</h3>' +
      S.steps(ev).map(function (s, i) { return '<div class="step"><span class="stepno">' + (i + 1) + '</span>' + esc(s) + '</div>'; }).join('') +
      '</div>';
    if (res.alts.length) {
      html += '<div class="res-label">' + esc(S.alt) + '</div><div class="alt-grid">' + res.alts.map(function (r, i) {
        return '<a class="alt" rel="noopener" href="' + esc(ctaUrl(r.plan, 'quiz-alt' + (i + 1))) + '"><b>' + esc(r.plan.name) + '</b>' +
          '<span>' + esc(S.perMonth) + ' ' + won(r.plan.fee) + '</span><span class="pos">' + esc(signed(r.net)) + '</span></a>';
      }).join('') + '</div>';
    }
    $('result').innerHTML = html;
  }

  /* ---------- 일정 · 체크리스트 · 표 · 출처 ---------- */
  function renderAfter() {
    var last = C.payouts(ev.plans[0], ev).reduce(function (m, p) { return Math.max(m, p.idx); }, 0);
    $('sec-after').innerHTML = '<div class="sec-head"><h2>' + esc(S.afterTitle) + '</h2></div>' +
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
      ev.conditions.map(function (c) {
        return '<li><label><input type="checkbox"><span>' + esc(c) + '</span></label></li>';
      }).join('') + '</ul>';
  }

  function renderTable() {
    var rows = C.rank(ev, keepMonths()).filter(function (r) { return !state.only5g || r.plan.is_5g; });
    var th = S.th;
    $('tbl').innerHTML = '<thead><tr><th>' + th.rank + '</th><th>' + th.plan + '</th><th>' + th.fee +
      '</th><th>' + th.gift + '</th><th>' + th.net + '</th></tr></thead><tbody>' +
      rows.map(function (r, i) {
        return '<tr><td>' + (i + 1) + '</td><td>' + esc(r.plan.name) +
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

  /* ---------- 하단 탭바 ---------- */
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
    }, { rootMargin: '-30% 0px -65% 0px' });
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
    $('moreTitle').textContent = S.moreTitle;
    $('only5gLabel').textContent = S.fiveGOnly;
    $('app').hidden = false;

    var all = C.rank(ev, null);
    renderTop(all);
    renderSection('sec-rank', S.rankTitle, S.rankSub, all, 3, true);
    renderSection('sec-cheap', S.cheapTitle, S.cheapSub, cheapList(all), 0, false);
    renderSection('sec-unlim', S.unlimTitle, S.unlimSub, unlimList(all), 0, false);
    renderQuiz(); renderResult();
    renderAfter(); renderGuide(); renderTable(); renderTrust();
    initTabbar();

    $('quiz').addEventListener('change', function (e) {
      if (e.target.name) { state[e.target.name] = e.target.value; renderResult(); renderTable(); }
    });
    $('only5g').addEventListener('change', function (e) { state.only5g = e.target.checked; renderTable(); });
  }

  fetch('data/events.json', { cache: 'no-cache' })
    .then(function (r) { return r.json(); })
    .then(init)
    .catch(function () { $('empty').hidden = false; $('empty').textContent = S.noEvent; });
})();
