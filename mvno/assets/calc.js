/* 사은품 순이득 계산 (MD 7장). 브라우저와 node 양쪽에서 쓴다. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MvnoCalc = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  function ym(s) {
    var p = String(s).slice(0, 7).split('-');
    return Number(p[0]) * 12 + (Number(p[1]) - 1);
  }

  // 개통월 = 이벤트 종료일이 속한 달 (개통 첫 달 일할 요금은 제외)
  function activationMonth(ev) {
    return ym(ev.period.end);
  }

  // 요금제별 월별 지급 내역. idx = 개통 다음 달이 1
  function payouts(plan, ev) {
    var sched = ev.payout_schedule || [];
    var act = activationMonth(ev);
    var usimSum = sched.reduce(function (a, s) { return a + (s.usim || 0); }, 0);
    return sched.map(function (s, i) {
      var usimPart = usimSum > 0
        ? plan.usim * (s.usim || 0) / usimSum
        : (i === sched.length - 1 ? plan.usim : 0);
      return {
        month: s.month,
        idx: ym(s.month) - act,
        amount: Math.round((s.event_code > 0 ? plan.monthly_point : 0) + usimPart)
      };
    });
  }

  // keepMonths: 사용자가 유지할 수 있는 개월 수 (생략하면 끝까지)
  function evaluate(plan, ev, keepMonths) {
    var list = payouts(plan, ev);
    var lastIdx = list.reduce(function (m, p) { return Math.max(m, p.idx); }, 0);
    var hold = Math.min(keepMonths == null ? lastIdx : keepMonths, lastIdx);
    var received = list.filter(function (p) { return p.idx <= hold; })
      .reduce(function (a, p) { return a + p.amount; }, 0);
    var cost = plan.fee * hold;
    return {
      hold: hold,
      giftTotal: list.reduce(function (a, p) { return a + p.amount; }, 0),
      received: received,
      cost: cost,
      net: received - cost,
      effectiveMonthly: hold > 0 ? Math.round((cost - received) / hold) : 0
    };
  }

  function rank(ev, keepMonths) {
    return ev.plans.map(function (p) {
      var r = evaluate(p, ev, keepMonths);
      r.plan = p;
      return r;
    }).sort(function (a, b) {
      return b.net - a.net || a.plan.fee - b.plan.fee;
    }).map(function (r, i) { r.rank = i + 1; return r; });
  }

  // 자동 검증: 수집 데이터의 불일치를 플래그로 돌려준다
  function validate(ev) {
    var flags = [];
    var p = ev.period || {};
    if (!p.start || !p.end) flags.push('기간이 비어 있음');
    else if (p.end < p.start) flags.push('종료일이 시작일보다 앞섬');
    (ev.plans || []).forEach(function (plan) {
      if (!plan.fee || !plan.monthly_point || !plan.months) flags.push(plan.name + ': 금액 또는 기간이 비어 있음');
      var calc = plan.monthly_point * plan.months + (plan.usim || 0);
      if (plan.gift_total != null && plan.gift_total !== calc) {
        flags.push(plan.name + ': 사은품 합계 불일치 (계산 ' + calc + ' / 표기 ' + plan.gift_total + ')');
      }
      if (plan.flag) flags.push(plan.name + ': ' + plan.flag);
    });
    return flags;
  }

  function daysLeft(ev, todayStr) {
    return Math.round((Date.parse(ev.period.end) - Date.parse(todayStr)) / 86400000);
  }

  function isEnded(ev, todayStr) {
    return ev.period.end < todayStr;
  }

  return { evaluate: evaluate, rank: rank, payouts: payouts, validate: validate, daysLeft: daysLeft, isEnded: isEnded };
});
