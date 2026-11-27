/* 화면 문구는 모두 이 파일에 모은다. (기본 존댓말, 나중에 반말로 교체 가능) */
window.STR = {
  brand: '핫링크 알뜰',
  checkedAt: function (d) { return '공식 페이지 확인일 ' + d; },

  /* 히어로: 두 축 배너 (최저가 / 최대 혜택) */
  heroCheap: function (fee) { return { kick: '💸 1만원 이하 가성비', t: '최저가 월 ' + fee.toLocaleString('ko-KR') + '원', s: '사은품까지 받으면 더 싸져요' }; },
  heroGift: function (man) { return { kick: '🎁 이번 회차 이벤트', t: '최대 ' + man + ' 혜택', s: '사은품을 현금으로 환산했어요' }; },
  heroGo: '요금제 보기',

  /* 두 축 바로가기 */
  axis: [
    { href: '#sec-cheap', i: '💸', t: '1만원 이하', s: '고정비 확 줄이기' },
    { href: '#sec-unlim', i: '♾️', t: '데이터 무제한', s: '다 써도 계속 쓰기' }
  ],

  /* 섹션 */
  rankTitle: '🏆 이번 회차 랭킹',
  rankSub: '사은품까지 포함한 실제 부담이 적은 순이에요',
  cheapTitle: '💸 1만원 이하 가성비',
  cheapSub: '월요금이 1만원 이하인 요금제, 싼 순',
  unlimTitle: '♾️ 데이터 무제한',
  unlimSub: '기본 데이터를 다 써도 1Mbps 이상 속도로 계속 쓸 수 있어요',
  emptyAxis: '이번 회차에는 해당하는 요금제가 없어요.',
  showAll: function (n) { return '전체 ' + n + '개 보기'; },
  showLess: '접기',

  /* 요금제 카드 */
  perMonth: '월',
  dataAfter: function (sp) { return '소진 후 최대 ' + sp; },
  voice: '통화',
  // 원문 '기본제공'은 화면에서 '무제한'으로 표시 (데이터는 원문 그대로 보관)
  showAmount: function (v) { return v === '기본제공' ? '무제한' : v; },
  sms: '문자',
  giftHead: function (man) { return '사은품 최대 ' + man; },
  giftBadge: function (man) { return '사은품 ' + man; },
  giftPoint: function (m, n) { return 'M마켓포인트 ' + m + ' × ' + n + '개월'; },
  giftUsim: function (m) { return '유심 ' + m; },
  netLine: function (hold, net) { return hold + '개월 유지 시 실제 이득 ' + (net >= 0 ? '+' : '') + net.toLocaleString('ko-KR') + '원'; },
  effLine: function (v) {
    return v < 0 ? '요금 빼고도 매달 ' + Math.abs(v).toLocaleString('ko-KR') + '원 남아요' : '사은품 반영 시 월 ' + v.toLocaleString('ko-KR') + '원';
  },
  cta: '자세히 보기',
  excluded: '계산 제외',
  review: '검수 필요',
  daysLeft: function (d) { return d === 0 ? '오늘 마감' : 'D-' + d; },

  /* 맞춤 추천 */
  quizTitle: '🎯 1분 맞춤 추천',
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
  stepsTitle: '이 순서대로 하세요',
  steps: function (ev) {
    return [
      '바로배송유심 또는 편의점 바로유심을 준비하세요. (유심 혜택 2만원 조건)',
      'KT엠모바일 다이렉트몰에서 셀프개통하세요. 이벤트코드 "' + ev.event_code + '"를 꼭 확인하세요.',
      '지급이 끝날 때까지 요금제 변경·해지·정지·명의변경을 하지 마세요.'
    ];
  },

  /* 일정 · 체크리스트 · 표 · 출처 */
  afterTitle: '📅 받은 뒤 할 일',
  afterWarn: '해지하면 M마켓 포인트가 사라져요. 갈아타기 전에 반드시 포인트를 먼저 전환하세요.',
  afterHold: function (m) { return '혜택을 모두 받으려면 ' + m + '개월 유지가 필요해요 (개통 다음 달부터).'; },
  guideTitle: '✅ 가입 전 체크리스트',
  guideSub: '하나라도 놓치면 혜택이 줄어요',
  moreTitle: '📋 전체 요금제 표',
  fiveGOnly: '5G만 보기',
  th: { rank: '순위', plan: '요금제', fee: '월요금', gift: '사은품(현금가치)', net: '순이득' },
  trustShort: '출처·계산 기준',
  trustTitle: '데이터 출처와 계산 기준',
  source: '공식 이벤트 원문 보기',
  basis: [
    '요금제 스펙(데이터·통화·문자·소진 후 속도)은 공식 이벤트 상세 원문에서 옮겼어요.',
    '통화·문자 "무제한"은 원문의 "기본제공"을 뜻해요. 영상통화·부가통화는 요금제별 한도가 따로 있어요.',
    '랭킹은 사은품까지 반영한 실제 부담(순이득)이 큰 순이에요. 인기순이 아니에요.',
    '순이득 = 사은품 현금가치 − 월요금 × 유지 개월',
    '유지 개월은 개통 다음 달부터 마지막 지급월까지이며, 개통 첫 달 일할 요금은 계산에서 뺐어요.',
    'M마켓 포인트·유심 혜택은 1원 = 1원으로 계산했어요.',
    '지급 조건이나 기간이 적혀 있지 않은 혜택은 계산에서 뺐어요.'
  ],
  noEvent: '지금 진행 중인 이벤트가 없어요. 새 이벤트가 올라오면 이곳에 보여드릴게요.',
  disclaimer: '이 페이지는 공식 이벤트 안내를 정리한 것이며 통신사와 무관해요. 실제 혜택은 공식 페이지의 조건을 꼭 확인하세요.',

  /* 하단 탭바 */
  tabs: [
    { id: 'sec-home', t: '홈', i: '🏠' },
    { id: 'sec-rank', t: '랭킹', i: '🏆' },
    { id: 'sec-cheap', t: '1만원↓', i: '💸' },
    { id: 'sec-unlim', t: '무제한', i: '♾️' },
    { id: 'sec-quiz', t: '추천', i: '🎯' }
  ],

  won10k: function (n) {
    var v = Math.round(n / 1000) / 10;
    return (v % 1 === 0 ? v.toFixed(0) : v.toFixed(1)) + '만원';
  }
};
