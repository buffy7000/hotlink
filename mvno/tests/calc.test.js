// 실행: node --test mvno/tests
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const C = require('../assets/calc.js');

const ev = JSON.parse(fs.readFileSync(path.join(__dirname, '../fixtures/ktm_lastpang_poc.json'), 'utf8'));

test('1위는 5G 통화 맘껏 30GB, 순이득 138,200원', () => {
  const r = C.rank(ev);
  assert.strictEqual(r[0].plan.name, '5G 통화 맘껏 30GB');
  assert.strictEqual(r[0].net, 138200);
  assert.strictEqual(r[0].hold, 7);
});

test('모든 요금제가 시드의 순이득·실질 월요금과 일치', () => {
  C.rank(ev).forEach((r) => {
    assert.strictEqual(r.net, r.plan.net_benefit, r.plan.name);
    assert.strictEqual(r.effectiveMonthly, r.plan.effective_monthly, r.plan.name);
    assert.strictEqual(r.rank, r.plan.rank, r.plan.name);
  });
});

test('3개월만 유지하면 그때까지 받는 금액만 계산', () => {
  const plan = ev.plans[0];
  const r = C.evaluate(plan, ev, 3);
  // 1월·2월 포인트만 수령 (3월 지급분은 4개월째)
  assert.strictEqual(r.received, 80000);
  assert.strictEqual(r.cost, 17400 * 3);
  assert.strictEqual(r.net, 80000 - 52200);
});

test('19만원/17만원 불일치 요금제를 검증이 플래그로 잡는다', () => {
  const flags = C.validate(ev);
  assert.ok(flags.some((f) => f.includes('모두다 맘껏 안심 2.5GB+')));
});

test('종료 이벤트 판정과 D-day', () => {
  assert.strictEqual(C.isEnded(ev, '2026-11-30'), false);
  assert.strictEqual(C.isEnded(ev, '2026-12-01'), true);
  assert.strictEqual(C.daysLeft(ev, '2026-11-27'), 3);
});

test('종료일이 시작일보다 앞서면 플래그', () => {
  const bad = JSON.parse(JSON.stringify(ev));
  bad.period = { start: '2026-12-01', end: '2026-11-30' };
  assert.ok(C.validate(bad).some((f) => f.includes('종료일')));
});
