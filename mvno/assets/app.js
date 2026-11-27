(function () {
  var S = window.STR, C = window.MvnoCalc;
  var BUCKETS = { xs: [0, 3], m: [5, 15], l: [20, 30] };
  var CHEAP_MAX = 10000;
  var UNLIM_MIN_KBPS = 1000; // 소진 후 1Mbps 이상만 '무제한'으로 본다 (400Kbps는 메신저 수준)
  var HOME_PREVIEW = 3;      // 홈에서 목록별로 미리 보여줄 카드 수

  // 모든 페이지가 이 스크립트를 쓴다. 스크립트 위치(/mvno/assets/)로 /mvno/ 루트를 알아낸다
  var ROOT = new URL('../', document.currentScript.src).href;
  var PAGE = document.body.getAttribute('data-page') || 'home';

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
  function pageUrl(page) {
    var t = S.tabs.filter(function (x) { return x.page === page; })[0];
    return ROOT + (t ? t.path : '');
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

  /* ---------- 목록 정의: 랭킹 / 무제한 / 1만원 이하 ---------- */
  var LISTS = {
    rank: function (all) { return all; },
    unlim: function (all) {
      return all.filter(function (r) { return isUnlim(r.plan); })
        .sort(function (a, b) { return kbps(b.plan.after_speed) - kbps(a.plan.after_speed) || a.plan.fee - b.plan.fee; });
    },
    cheap: function (all) {
      return all.filter(function (r) { return r.plan.fee <= CHEAP_MAX; })
        .sort(function (a, b) { return a.plan.fee - b.plan.fee || b.net - a.net; });
    }
  };

  /* ---------- 요금제 카드 (6줄: 통신사·망 / 요금제명 / 데이터·통화·문자 / 월요금 / 구분선 / 사은품) ---------- */
  function planCard(r, pos, opt) {
    opt = opt || {};
    var p = r.plan;
    var sep = '<i class="sep"></i>';
    var dataTxt = p.data_gb + 'GB' + (p.after_speed ? ' + ' + p.after_speed : '');
    var giftDetail = S.giftPoint(S.won10k(p.monthly_point), p.months) +
      (p.usim ? ' · ' + S.giftUsim(S.won10k(p.usim)) : '') +
      (p.extra ? ' · ' + S.excluded + ': ' + p.extra : '');

    return '<a class="plan' + (opt.highlight ? ' hl' : '') + '" rel="noopener" href="' + esc(ctaUrl(p, pos)) + '">' +
      '<div class="c-top">' + (opt.rank ? '<span class="rk">' + opt.rank + '</span>' : '') +
        '<span class="c-carrier">' + [ev.carrier, ev.network, p.is_5g ? '5G' : 'LTE'].map(esc).join(sep) + '</span>' +
        (isUnlim(p) ? '<span class="t-unl">무제한</span>' : '') +
        (p.flag ? '<span class="t-warn">' + esc(S.review) + '</span>' : '') + '</div>' +
      '<div class="c-name">' + esc(p.name) + '</div>' +
      '<div class="c-line">' + [dataTxt, S.voice + ' ' + S.showAmount(p.voice), S.sms + ' ' + S.showAmount(p.sms)]
        .map(function (t) { return '<b>' + esc(t) + '</b>'; }).join(sep) + '</div>' +
      '<div class="c-price">' + esc(S.perMonth) + ' ' + p.fee.toLocaleString('ko-KR') + '원</div>' +
      '<div class="c-foot"><b>🎁 ' + esc(S.giftHead(S.won10k(r.giftTotal))) + '</b><span>' + esc(giftDetail) + '</span></div>' +
      '</a>';
  }

  // 목록 섹션. limit이 있으면 그만큼만 보여주고 '전체보기'로 해당 페이지에 연결
  function renderList(el, key, all, limit) {
    var meta = S.lists[key];
    var rows = LISTS[key](all);
    var shown = limit ? rows.slice(0, limit) : rows;
    var more = limit ? '<a class="more" href="' + esc(pageUrl(key)) + '">' + esc(S.seeAll) + '</a>' : '';
    var head = '<div class="sec-head"><h2>' + esc(meta.t) + '</h2>' + more + '</div><p class="sub">' + esc(meta.sub) + '</p>';
    if (!rows.length) { el.innerHTML = head + '<p class="empty">' + esc(S.emptyAxis) + '</p>'; return; }
    el.innerHTML = head + '<div class="plist">' + shown.map(function (r, i) {
      return planCard(r, key, { rank: key === 'rank' ? i + 1 : 0 });
    }).join('') + '</div>';
  }

  /* ---------- 홈: 히어로 2장 + 두 축 바로가기 ---------- */
  function renderTop(all) {
    var cheapest = all.slice().sort(function (a, b) { return a.plan.fee - b.plan.fee; })[0];
    var biggest = all.slice().sort(function (a, b) { return b.giftTotal - a.giftTotal; })[0];
    var slides = [
      { d: S.heroCheap(cheapest.plan.fee), page: 'cheap', cls: 'h-cheap' },
      { d: S.heroGift(S.won10k(biggest.giftTotal)), page: 'rank', cls: 'h-gift' }
    ];
    $('heroes').innerHTML = slides.map(function (x) {
      return '<a class="hero ' + x.cls + '" href="' + esc(pageUrl(x.page)) + '"><span class="kick">' + esc(x.d.kick) + '</span>' +
        '<div class="t">' + esc(x.d.t) + '</div><div class="s">' + esc(x.d.s) + '</div>' +
        '<span class="go">' + esc(S.heroGo) + ' ›</span></a>';
    }).join('');
    $('axis').innerHTML = S.axis.map(function (a) {
      return '<a href="' + esc(pageUrl(a.page)) + '"><i>' + a.i + '</i><b>' + esc(a.t) + '</b><span>' +
        esc(a.s) + ' · ' + LISTS[a.page](all).length + '개</span></a>';
    }).join('');
  }

  /* ---------- 홈: 맞춤 추천 ---------- */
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

  /* ---------- 홈: 전체 표 ---------- */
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

  /* ---------- 공통: 상단 바 · 하단 탭바 · 문구 ---------- */
  function renderChrome() {
    $('brand').innerHTML = '<a href="' + esc(ROOT) + '"><b>H</b>' + esc(S.brand) + '</a>';
    $('disclaimer').textContent = S.disclaimer;
    var nav = $('tabbar');
    nav.innerHTML = S.tabs.map(function (t) {
      return '<a href="' + esc(ROOT + t.path) + '"' + (t.page === PAGE ? ' class="on" aria-current="page"' : '') +
        '><i>' + t.i + '</i>' + esc(t.t) + '</a>';
    }).join('');
    nav.hidden = false;
  }

  function showEmpty() {
    $('empty').hidden = false;
    $('empty').textContent = S.noEvent;
  }

  /* ---------- 페이지별 렌더 ---------- */
  var PAGES = {
    home: function (all) {
      renderTop(all);
      renderList($('sec-rank'), 'rank', all, HOME_PREVIEW);
      renderList($('sec-unlim'), 'unlim', all, HOME_PREVIEW);
      renderList($('sec-cheap'), 'cheap', all, HOME_PREVIEW);
      renderQuiz(); renderResult(); renderTable();
      $('moreTitle').textContent = S.moreTitle;
      $('only5gLabel').textContent = S.fiveGOnly;
      $('quiz').addEventListener('change', function (e) {
        if (e.target.name) { state[e.target.name] = e.target.value; renderResult(); renderTable(); }
      });
      $('only5g').addEventListener('change', function (e) { state.only5g = e.target.checked; renderTable(); });
    },
    rank: function (all) { renderList($('list'), 'rank', all); },
    unlim: function (all) { renderList($('list'), 'unlim', all); },
    cheap: function (all) { renderList($('list'), 'cheap', all); }
  };

  function init(json) {
    today = todayKST();
    var live = (json.events || []).filter(function (e) {
      return e.review && e.review.status === 'approved' && !C.isEnded(e, today);
    });
    if (!live.length) { showEmpty(); return; }
    ev = live[0];
    $('app').hidden = false;
    PAGES[PAGE](C.rank(ev, null));
  }

  renderChrome();

  if (PAGE === 'my') {
    $('my').innerHTML = '<div class="sec-head"><h2>' + esc(S.myTitle) + '</h2></div>' +
      '<div class="empty"><b>' + esc(S.mySoon) + '</b><br>' + esc(S.mySoonSub) + '</div>';
    return;
  }

  fetch(ROOT + 'data/events.json', { cache: 'no-cache' })
    .then(function (r) { return r.json(); })
    .then(init)
    .catch(showEmpty);
})();
