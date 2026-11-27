/* 화면 문구는 모두 이 파일에 모은다. (기본 존댓말, 나중에 반말로 교체 가능) */
window.STR = {
  headline: '이번 회차, 갈아탈 곳 1분이면 정해드려요',
  checkedAt: function (d) { return '공식 페이지 확인일 ' + d; },
  q: {
    data: '데이터는 얼마나 쓰세요?',
    voice: '통화는 얼마나 하세요?',
    keep: '얼마나 유지할 수 있으세요?'
  },
  dataOpts: [
    { v: 'xs', t: '3GB 이하' },
    { v: 'm', t: '10GB 안팎' },
    { v: 'l', t: '20~30GB' },
    { v: 'xl', t: '무제한' }
  ],
  voiceOpts: [
    { v: 'low', t: '적게' },
    { v: 'mid', t: '보통' },
    { v: 'high', t: '많이 (기본제공 필요)' }
  ],
  keepOpts: [
    { v: '3', t: '3개월' },
    { v: '6', t: '6개월' },
    { v: 'all', t: '끝까지' }
  ],
  noUnlimited: '이번 회차에는 무제한 요금제가 없어서 가장 큰 용량 요금제로 보여드려요.',
  noVoice: '기본제공 통화 요금제가 없어서 전체에서 골랐어요.',
  top: '1등 추천',
  alt: '이런 선택지도 있어요',
  gain: function (m, won) { return m + '개월간 ' + (won >= 0 ? '+' : '') + won.toLocaleString('ko-KR') + '원'; },
  feePerMonth: '월요금',
  effective: function (v) {
    return v < 0 ? '매달 ' + Math.abs(v).toLocaleString('ko-KR') + '원 버는 셈' : '실질 월 ' + v.toLocaleString('ko-KR') + '원';
  },
  giftTitle: '사은품 구성',
  stepsTitle: '이 순서대로 하세요',
  steps: function (ev) {
    return [
      '바로배송유심 또는 편의점 바로유심을 준비하세요. (유심 혜택 2만원 조건)',
      'KT엠모바일 다이렉트몰에서 셀프개통하세요. 이벤트코드 "' + ev.event_code + '"를 꼭 확인하세요.',
      '지급이 끝날 때까지 요금제 변경·해지·정지·명의변경을 하지 마세요.'
    ];
  },
  mustKnow: '놓치면 안 되는 조건',
  cta: '가입하러 가기',
  daysLeft: function (d) { return d === 0 ? '오늘 마감' : 'D-' + d; },
  ended: '종료된 이벤트예요',
  noEvent: '지금 진행 중인 이벤트가 없어요. 새 이벤트가 올라오면 이곳에 보여드릴게요.',
  tableTitle: '전체 요금제 한눈에 보기',
  fiveGOnly: '5G만 보기',
  th: { rank: '순위', plan: '요금제', fee: '월요금', gift: '사은품(현금가치)', net: '순이득' },
  afterTitle: '받은 뒤 할 일',
  afterWarn: '해지하면 M마켓 포인트가 사라져요. 갈아타기 전에 반드시 포인트를 먼저 전환하세요.',
  afterHold: function (m) { return '혜택을 모두 받으려면 ' + m + '개월 유지가 필요해요 (개통 다음 달부터).'; },
  trustTitle: '데이터 출처와 계산 기준',
  source: '공식 이벤트 원문 보기',
  basis: [
    '순이득 = 사은품 현금가치 − 월요금 × 유지 개월',
    '유지 개월은 개통 다음 달부터 마지막 지급월까지이며, 개통 첫 달 일할 요금은 계산에서 뺐어요.',
    'M마켓 포인트·유심 혜택은 1원 = 1원으로 계산했어요.',
    '지급 조건이나 기간이 적혀 있지 않은 혜택은 계산에서 뺐어요.',
    '유지 개월을 줄이면 그 기간까지 실제로 받는 금액만 계산해요.'
  ],
  excluded: '계산 제외',
  review: '검수 필요',
  disclaimer: '이 페이지는 공식 이벤트 안내를 정리한 것이며 통신사와 무관해요. 실제 혜택은 공식 페이지의 조건을 꼭 확인하세요.',
  ad: '광고 영역',

  /* 홈 구성(카드고릴라식 멀티 섹션) */
  brand: '핫링크 알뜰',
  tabs: [
    { id: 'sec-home', t: '홈', i: '🏠' },
    { id: 'sec-quiz', t: '추천', i: '🎯' },
    { id: 'sec-chart', t: '차트', i: '📊' },
    { id: 'sec-after', t: '일정', i: '📅' },
    { id: 'sec-guide', t: '가이드', i: '✅' }
  ],
  tickerLabel: '실시간 이득 순위',
  heroKicker: function (ev, d) { return ev.event_code + ' · ' + (d === 0 ? '오늘 마감' : 'D-' + d); },
  heroTitle: function (hold, man) { return hold + '개월간 최대 ' + man + ' 이득'; },
  heroSub: function (ev) { return ev.carrier + ' 다이렉트몰 셀프개통 · 사은품을 현금으로 환산했어요'; },
  heroCta: '내게 맞는 요금제 찾기',
  circleTitle: function (man) { return '🏆 최대 ' + man + ' 받기'; },
  circleAll: '전체보기',
  circleGet: function (man) { return '최대 ' + man + ' 받기'; },
  quizTitle: '🎯 1분 맞춤 추천',
  carousels: [
    { id: 'net', t: '💰 순이득 TOP 요금제', sub: '사은품에서 요금을 뺀 실제 이득순' },
    { id: 'cheap', t: '🪙 월요금 1만원 이하', sub: '고정비 부담이 작은 요금제' },
    { id: 'call', t: '📞 통화 맘껏 포함', sub: '통화 걱정 없이 쓰는 요금제' }
  ],
  chartTitle: '📊 이득 차트',
  chartSub: '유지 기간에 따라 순위가 바뀌어요',
  guideTitle: '✅ 가입 전 체크리스트',
  guideSub: '하나라도 놓치면 혜택이 줄어요',
  moreTitle: '📋 전체 요금제 표',
  trustShort: '출처·계산 기준',
  won10k: function (n) {
    var v = Math.round(n / 1000) / 10;
    return (v % 1 === 0 ? v.toFixed(0) : v.toFixed(1)) + '만원';
  }
};
