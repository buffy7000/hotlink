/* 화면 문구는 모두 이 파일에 모은다. (기본 존댓말, 나중에 반말로 교체 가능) */
window.STR = {
  brand: '핫링크 알뜰',

  /* 하단 탭바 = 페이지 목록 (path는 /mvno/ 기준) */
  tabs: [
    { page: 'home', path: '', t: '홈', i: '🏠' },
    { page: 'rank', path: 'rank/', t: '랭킹', i: '🏆' },
    { page: 'unlim', path: 'unlimited/', t: '무제한', i: '♾️' },
    { page: 'cheap', path: 'cheap/', t: '1만원 이하', i: '💸' },
    { page: 'my', path: 'mypage/', t: '마이페이지', i: '👤' }
  ],

  /* 히어로: 두 축 배너 (최저가 / 최대 혜택) */
  heroCheap: function (fee) { return { kick: '💸 1만원 이하 가성비', t: '최저가 월 ' + fee.toLocaleString('ko-KR') + '원', s: '사은품까지 받으면 더 싸져요' }; },
  heroGift: function (man) { return { kick: '🎁 이번 회차 이벤트', t: '최대 ' + man + ' 혜택', s: '사은품을 현금으로 환산했어요' }; },
  heroGo: '요금제 보기',

  /* 두 축 바로가기 */
  axis: [
    { page: 'cheap', i: '💸', t: '1만원 이하', s: '고정비 확 줄이기' },
    { page: 'unlim', i: '♾️', t: '데이터 무제한', s: '다 써도 계속 쓰기' }
  ],

  /* 목록 섹션 (홈 미리보기 + 각 페이지 공통) */
  lists: {
    rank: { t: '🏆 이번 회차 랭킹', sub: '사은품까지 포함한 실제 부담이 적은 순이에요' },
    unlim: { t: '♾️ 데이터 무제한', sub: '기본 데이터를 다 써도 1Mbps 이상 속도로 계속 쓸 수 있어요' },
    cheap: { t: '💸 1만원 이하 가성비', sub: '월요금이 1만원 이하인 요금제, 싼 순' }
  },
  emptyAxis: '이번 회차에는 해당하는 요금제가 없어요.',
  seeAll: '전체보기 ›',

  /* 요금제 카드 */
  perMonth: '월',
  voice: '통화',
  sms: '문자',
  // 원문 '기본제공'은 화면에서 '무제한'으로 표시 (데이터는 원문 그대로 보관)
  showAmount: function (v) { return v === '기본제공' ? '무제한' : v; },
  giftHead: function (man) { return '사은품 최대 ' + man; },
  giftPoint: function (m, n) { return 'M마켓포인트 ' + m + ' × ' + n + '개월'; },
  giftUsim: function (m) { return '유심 ' + m; },
  excluded: '계산 제외',
  review: '검수 필요',

  /* 맞춤 추천 (홈) */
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

  /* 전체 표 (홈) */
  moreTitle: '📋 전체 요금제 표',
  fiveGOnly: '5G만 보기',
  th: { rank: '순위', plan: '요금제', fee: '월요금', gift: '사은품(현금가치)', net: '순이득' },

  /* 마이페이지 */
  myTitle: '👤 마이페이지',
  mySoon: '마이페이지는 준비 중이에요.',
  mySoonSub: '관심 요금제 저장, 사은품 지급 일정 같은 기능을 준비하고 있어요.',

  noEvent: '지금 진행 중인 이벤트가 없어요. 새 이벤트가 올라오면 이곳에 보여드릴게요.',
  disclaimer: '통신사 혜택은 실시간으로 변동될 수 있습니다. 가입 전 통신사 홈페이지를 참고해주세요.',

  won10k: function (n) {
    var v = Math.round(n / 1000) / 10;
    return (v % 1 === 0 ? v.toFixed(0) : v.toFixed(1)) + '만원';
  }
};
