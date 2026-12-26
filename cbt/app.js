/* 머니노트 랩 · 기출 CBT — app.js (3개년 37·36·35회 + 공인중개사 2차 3개년 + 사회복지사 1급 3개년 + 주택관리사보 1차 3개년 + 세무사 1차 3개년 + 공인노무사 1차 3개년)
 * 정적 SPA (바닐라 JS). 서버 없음. 응시기록·오답노트는 localStorage.
 * 공인중개사 1차·감정평가사 1차 37회 데이터는 data.js(즉시 로드), 36·35회는 data-36.js / data-35.js,
 * 공인중개사 2차 37·36·35회는 data-r2-37.js / data-r2-36.js / data-r2-35.js,
 * 사회복지사 1급 24·23·22회는 data-sw-24.js / data-sw-23.js / data-sw-22.js,
 * 주택관리사보 1차 29·28·27회는 data-hm-29.js / data-hm-28.js / data-hm-27.js,
 * 세무사 1차 63·62·61회는 data-cta-63.js / data-cta-62.js / data-cta-61.js,
 * 공인노무사 1차 35·34·33회는 data-cpla-35.js / data-cpla-34.js / data-cpla-33.js,
 * 행정사 1차 14·13·12회는 data-adm-14.js / data-adm-13.js / data-adm-12.js,
 * 청소년상담사 2급 25·24·23회는 data-yc2-25.js / data-yc2-24.js / data-yc2-23.js,
 * 청소년상담사 3급 25·24·23회는 data-yc3-25.js / data-yc3-24.js / data-yc3-23.js,
 * 산업안전지도사 1차 16·15·14회는 data-isa-16.js / data-isa-15.js / data-isa-14.js,
 * 물류관리사 30·29·28회는 data-log-26.js / data-log-25.js / data-log-24.js,
 * 경비지도사 1차 28·27·26회는 data-gd-28.js / data-gd-27.js / data-gd-26.js,
 * 경영지도사 1차 41·40·39회는 data-biz-41.js / data-biz-40.js / data-biz-39.js,
 * 손해평가사 1차 12·11·10회는 data-dmg-12.js / data-dmg-11.js / data-dmg-10.js,
 * 소방시설관리사 1차 26·25·24회는 data-fsm-26.js / data-fsm-25.js / data-fsm-24.js,
 * 관세사 1차 43·42·41회는 data-cus-43.js / data-cus-42.js / data-cus-41.js,
 * 변리사 1차 63·62·61회는 data-pat-63.js / data-pat-62.js / data-pat-61.js,
 * 농산물품질관리사 1차 23·22·21회는 data-agq-23.js / data-agq-22.js / data-agq-21.js,
 * 관광통역안내사 1차 26·25·24회는 data-tga-26.js / data-tga-25.js / data-tga-24.js 를 필요할 때 지연 로드.
 */
(function () {
  'use strict';

  var MARK = ['①', '②', '③', '④', '⑤'];

  var LS_ATTEMPTS = 'mn_cbt_attempts_v1';
  var LS_WRONG = 'mn_cbt_wrong_v1';
  var LS_PREF = 'mn_cbt_pref_v1';

  /* ---------- round / kind registry ---------- */
  var ROUNDS = [
    { no: 37, label: '2026년 제37회', short: '2026 제37회', file: null, varName: 'CBT_DATA', r2File: 'data-r2-37.js', r2Var: 'CBT_DATA_R2_37' },
    { no: 36, label: '2025년 제36회', short: '2025 제36회', file: 'data-36.js', varName: 'CBT_DATA_36', r2File: 'data-r2-36.js', r2Var: 'CBT_DATA_R2_36' },
    { no: 35, label: '2024년 제35회', short: '2024 제35회', file: 'data-35.js', varName: 'CBT_DATA_35', r2File: 'data-r2-35.js', r2Var: 'CBT_DATA_R2_35' }
  ];
  var ROUNDS_SW = [
    { no: 24, label: '2026년 제24회', short: '2026 제24회', file: 'data-sw-24.js', varName: 'CBT_DATA_SW_24' },
    { no: 23, label: '2025년 제23회', short: '2025 제23회', file: 'data-sw-23.js', varName: 'CBT_DATA_SW_23' },
    { no: 22, label: '2024년 제22회', short: '2024 제22회', file: 'data-sw-22.js', varName: 'CBT_DATA_SW_22' }
  ];
  var ROUNDS_HM = [
    { no: 29, label: '2026년 제29회', short: '2026 제29회', file: 'data-hm-29.js', varName: 'CBT_DATA_HM_29' },
    { no: 28, label: '2025년 제28회', short: '2025 제28회', file: 'data-hm-28.js', varName: 'CBT_DATA_HM_28' },
    { no: 27, label: '2024년 제27회', short: '2024 제27회', file: 'data-hm-27.js', varName: 'CBT_DATA_HM_27' }
  ];
  var ROUNDS_CTA = [
    { no: 63, label: '2026년 제63회', short: '2026 제63회', file: 'data-cta-63.js', varName: 'CBT_DATA_CTA_63' },
    { no: 62, label: '2025년 제62회', short: '2025 제62회', file: 'data-cta-62.js', varName: 'CBT_DATA_CTA_62' },
    { no: 61, label: '2024년 제61회', short: '2024 제61회', file: 'data-cta-61.js', varName: 'CBT_DATA_CTA_61' }
  ];
  var ROUNDS_CPLA = [
    { no: 35, label: '2026년 제35회', short: '2026 제35회', file: 'data-cpla-35.js', varName: 'CBT_DATA_CPLA_35' },
    { no: 34, label: '2025년 제34회', short: '2025 제34회', file: 'data-cpla-34.js', varName: 'CBT_DATA_CPLA_34' },
    { no: 33, label: '2024년 제33회', short: '2024 제33회', file: 'data-cpla-33.js', varName: 'CBT_DATA_CPLA_33' }
  ];
  var ROUNDS_ADM = [
    { no: 14, label: '2026년 제14회', short: '2026 제14회', file: 'data-adm-14.js', varName: 'CBT_DATA_ADM_14' },
    { no: 13, label: '2025년 제13회', short: '2025 제13회', file: 'data-adm-13.js', varName: 'CBT_DATA_ADM_13' },
    { no: 12, label: '2024년 제12회', short: '2024 제12회', file: 'data-adm-12.js', varName: 'CBT_DATA_ADM_12' }
  ];
  var ROUNDS_YC2 = [
    { no: 25, label: '2026년 제25회', short: '2026 제25회', file: 'data-yc2-25.js', varName: 'CBT_DATA_YC2_25' },
    { no: 24, label: '2025년 제24회', short: '2025 제24회', file: 'data-yc2-24.js', varName: 'CBT_DATA_YC2_24' },
    { no: 23, label: '2024년 제23회', short: '2024 제23회', file: 'data-yc2-23.js', varName: 'CBT_DATA_YC2_23' }
  ];
  var ROUNDS_YC3 = [
    { no: 25, label: '2026년 제25회', short: '2026 제25회', file: 'data-yc3-25.js', varName: 'CBT_DATA_YC3_25' },
    { no: 24, label: '2025년 제24회', short: '2025 제24회', file: 'data-yc3-24.js', varName: 'CBT_DATA_YC3_24' },
    { no: 23, label: '2024년 제23회', short: '2024 제23회', file: 'data-yc3-23.js', varName: 'CBT_DATA_YC3_23' }
  ];
  var ROUNDS_ISA = [
    { no: 16, label: '2026년 제16회', short: '2026 제16회', file: 'data-isa-16.js', varName: 'CBT_DATA_ISA_16' },
    { no: 15, label: '2025년 제15회', short: '2025 제15회', file: 'data-isa-15.js', varName: 'CBT_DATA_ISA_15' },
    { no: 14, label: '2024년 제14회', short: '2024 제14회', file: 'data-isa-14.js', varName: 'CBT_DATA_ISA_14' }
  ];
  var ROUNDS_LOG = [
    { no: 30, label: '2026년 제30회', short: '2026 제30회', file: 'data-log-26.js', varName: 'CBT_DATA_LOG_26' },
    { no: 29, label: '2025년 제29회', short: '2025 제29회', file: 'data-log-25.js', varName: 'CBT_DATA_LOG_25' },
    { no: 28, label: '2024년 제28회', short: '2024 제28회', file: 'data-log-24.js', varName: 'CBT_DATA_LOG_24' }
  ];
  var ROUNDS_GD = [
    { no: 28, label: '2026년 제28회', short: '2026 제28회', file: 'data-gd-28.js', varName: 'CBT_DATA_GD_28' },
    { no: 27, label: '2025년 제27회', short: '2025 제27회', file: 'data-gd-27.js', varName: 'CBT_DATA_GD_27' },
    { no: 26, label: '2024년 제26회', short: '2024 제26회', file: 'data-gd-26.js', varName: 'CBT_DATA_GD_26' }
  ];
  var ROUNDS_BIZ = [
    { no: 41, label: '2026년 제41회', short: '2026 제41회', file: 'data-biz-41.js', varName: 'CBT_DATA_BIZ_41' },
    { no: 40, label: '2025년 제40회', short: '2025 제40회', file: 'data-biz-40.js', varName: 'CBT_DATA_BIZ_40' },
    { no: 39, label: '2024년 제39회', short: '2024 제39회', file: 'data-biz-39.js', varName: 'CBT_DATA_BIZ_39' }
  ];
  var ROUNDS_DMG = [
    { no: 12, label: '2026년 제12회', short: '2026 제12회', file: 'data-dmg-12.js', varName: 'CBT_DATA_DMG_12' },
    { no: 11, label: '2025년 제11회', short: '2025 제11회', file: 'data-dmg-11.js', varName: 'CBT_DATA_DMG_11' },
    { no: 10, label: '2024년 제10회', short: '2024 제10회', file: 'data-dmg-10.js', varName: 'CBT_DATA_DMG_10' }
  ];
  var ROUNDS_FSM = [
    { no: 26, label: '2026년 제26회', short: '2026 제26회', file: 'data-fsm-26.js', varName: 'CBT_DATA_FSM_26' },
    { no: 25, label: '2025년 제25회', short: '2025 제25회', file: 'data-fsm-25.js', varName: 'CBT_DATA_FSM_25' },
    { no: 24, label: '2024년 제24회', short: '2024 제24회', file: 'data-fsm-24.js', varName: 'CBT_DATA_FSM_24' }
  ];
  var ROUNDS_CUS = [
    { no: 43, label: '2026년 제43회', short: '2026 제43회', file: 'data-cus-43.js', varName: 'CBT_DATA_CUS_43' },
    { no: 42, label: '2025년 제42회', short: '2025 제42회', file: 'data-cus-42.js', varName: 'CBT_DATA_CUS_42' },
    { no: 41, label: '2024년 제41회', short: '2024 제41회', file: 'data-cus-41.js', varName: 'CBT_DATA_CUS_41' }
  ];
  var ROUNDS_PAT = [
    { no: 63, label: '2026년 제63회', short: '2026 제63회', file: 'data-pat-63.js', varName: 'CBT_DATA_PAT_63' },
    { no: 62, label: '2025년 제62회', short: '2025 제62회', file: 'data-pat-62.js', varName: 'CBT_DATA_PAT_62' },
    { no: 61, label: '2024년 제61회', short: '2024 제61회', file: 'data-pat-61.js', varName: 'CBT_DATA_PAT_61' }
  ];
  var ROUNDS_AGQ = [
    { no: 23, label: '2026년 제23회', short: '2026 제23회', file: 'data-agq-23.js', varName: 'CBT_DATA_AGQ_23' },
    { no: 22, label: '2025년 제22회', short: '2025 제22회', file: 'data-agq-22.js', varName: 'CBT_DATA_AGQ_22' },
    { no: 21, label: '2024년 제21회', short: '2024 제21회', file: 'data-agq-21.js', varName: 'CBT_DATA_AGQ_21' }
  ];
  var ROUNDS_TGA = [
    { no: 26, label: '2026년 제26회', short: '2026 제26회', file: 'data-tga-26.js', varName: 'CBT_DATA_TGA_26' },
    { no: 25, label: '2025년 제25회', short: '2025 제25회', file: 'data-tga-25.js', varName: 'CBT_DATA_TGA_25' },
    { no: 24, label: '2024년 제24회', short: '2024 제24회', file: 'data-tga-24.js', varName: 'CBT_DATA_TGA_24' }
  ];
  function roundsForKind(kind) { return kind === 'sw' ? ROUNDS_SW : (kind === 'hm' ? ROUNDS_HM : (kind === 'cta' ? ROUNDS_CTA : (kind === 'cpla' ? ROUNDS_CPLA : (kind === 'adm' ? ROUNDS_ADM : (kind === 'yc2' ? ROUNDS_YC2 : (kind === 'yc3' ? ROUNDS_YC3 : (kind === 'isa' ? ROUNDS_ISA : (kind === 'log' ? ROUNDS_LOG : (kind === 'gd' ? ROUNDS_GD : (kind === 'biz' ? ROUNDS_BIZ : (kind === 'dmg' ? ROUNDS_DMG : (kind === 'fsm' ? ROUNDS_FSM : (kind === 'cus' ? ROUNDS_CUS : (kind === 'pat' ? ROUNDS_PAT : (kind === 'agq' ? ROUNDS_AGQ : (kind === 'tga' ? ROUNDS_TGA : ROUNDS)))))))))))))))); }
  function roundEntry(kind, no) {
    var arr = roundsForKind(kind);
    for (var i = 0; i < arr.length; i++) { if (String(arr[i].no) === String(no)) return arr[i]; }
    return null;
  }
  // 회차 번호는 시험 종류별로 다를 수 있다(공인노무사 제35회 ≠ 공인중개사 제35회) → 로딩 키는 종류를 포함한다.
  function loadedKey(kind, no) { return (kind === 'sw' || kind === 'hm' || kind === 'cta' || kind === 'cpla' || kind === 'adm' || kind === 'yc2' || kind === 'yc3' || kind === 'isa' || kind === 'log' || kind === 'gd' || kind === 'biz' || kind === 'dmg' || kind === 'fsm' || kind === 'cus' || kind === 'pat' || kind === 'agq' || kind === 'tga') ? (kind + '_' + no) : ('base_' + no); }

  var KINDS = {
    realtor: {
      id: 'realtor', name: '공인중개사 1차', minutes: 100, passRule: '매 과목 40점 이상 · 전 과목 평균 60점 이상',
      subjects: [
        { id: 're1', name: '부동산학개론', range: [1, 40] },
        { id: 're2', name: '민법 및 민사특별법', range: [41, 80] }
      ],
      sessions: null
    },
    realtor2: {
      id: 'realtor2', name: '공인중개사 2차', minutes: 150, passRule: '매 과목 40점 이상 · 전 과목 평균 60점 이상',
      subjects: [
        { id: 'r2a', name: '공인중개사법령 및 중개실무', session: 1, start: 1 },
        { id: 'r2b', name: '부동산공법', session: 1, start: 41 },
        { id: 'r2c', name: '부동산공시법령 및 부동산세법', session: 2, start: 81 }
      ],
      sessions: [
        { id: 1, name: '1교시', minutes: 100, subjects: ['공인중개사법령 및 중개실무', '부동산공법'], noRange: [1, 80] },
        { id: 2, name: '2교시', minutes: 50, subjects: ['부동산공시법령 및 부동산세법'], noRange: [81, 120] }
      ]
    },
    appraiser: {
      id: 'appraiser', name: '감정평가사 1차', minutes: 200, passRule: '매 과목 40점 이상 · 전 과목 평균 60점 이상',
      subjects: [
        { id: 'ap1', name: '민법', session: 1, start: 1 },
        { id: 'ap2', name: '경제학원론', session: 1, start: 41 },
        { id: 'ap3', name: '부동산학원론', session: 1, start: 81 },
        { id: 'ap4', name: '감정평가관계법규', session: 2, start: 1 },
        { id: 'ap5', name: '회계학', session: 2, start: 41 }
      ],
      sessions: [
        { id: 1, name: '1교시', minutes: 120, subjects: ['민법', '경제학원론', '부동산학원론'], noRange: [1, 120] },
        { id: 2, name: '2교시', minutes: 80, subjects: ['감정평가관계법규', '회계학'], noRange: [121, 200] }
      ]
    },
    sw: {
      id: 'sw', name: '사회복지사 1급', minutes: 200, passRule: '매 과목(교시) 40점 이상 · 전 과목 총점 60점 이상(200점 중 120점)',
      subjects: [
        { id: 'sw1', name: '인간행동과 사회환경', session: 1, start: 1 },
        { id: 'sw2', name: '사회복지조사론', session: 1, start: 26 },
        { id: 'sw3', name: '사회복지실천론', session: 2, start: 1 },
        { id: 'sw4', name: '사회복지실천기술론', session: 2, start: 26 },
        { id: 'sw5', name: '지역사회복지론', session: 2, start: 51 },
        { id: 'sw6', name: '사회복지정책론', session: 3, start: 1 },
        { id: 'sw7', name: '사회복지행정론', session: 3, start: 26 },
        { id: 'sw8', name: '사회복지법제론', session: 3, start: 51 }
      ],
      sessions: [
        { id: 1, name: '1교시', minutes: 50, subjects: ['인간행동과 사회환경', '사회복지조사론'], noRange: [1, 50], passName: '사회복지기초' },
        { id: 2, name: '2교시', minutes: 75, subjects: ['사회복지실천론', '사회복지실천기술론', '지역사회복지론'], noRange: [51, 125], passName: '사회복지실천' },
        { id: 3, name: '3교시', minutes: 75, subjects: ['사회복지정책론', '사회복지행정론', '사회복지법제론'], noRange: [126, 200], passName: '사회복지정책과 제도' }
      ]
    },
    hm: {
      id: 'hm', name: '주택관리사보 1차', minutes: 150, passRule: '매 과목 40점 이상 · 전 과목 평균 60점 이상',
      subjects: [
        { id: 'hm1', name: '회계원리', session: 1, start: 1 },
        { id: 'hm2', name: '공동주택시설개론', session: 1, start: 41 },
        { id: 'hm3', name: '민법', session: 2, start: 1 }
      ],
      sessions: [
        { id: 1, name: '1교시', minutes: 100, subjects: ['회계원리', '공동주택시설개론'], noRange: [1, 80] },
        { id: 2, name: '2교시', minutes: 50, subjects: ['민법'], noRange: [81, 120] }
      ]
    },
    cta: {
      id: 'cta', name: '세무사 1차', minutes: 160, passRule: '매 과목 40점 이상 · 전 과목 평균 60점 이상',
      electives: ['상법', '민법', '행정소송법'],
      subjects: [
        { id: 'cta1', name: '재정학', session: 1, start: 1 },
        { id: 'cta2', name: '세법학개론', session: 1, start: 41 },
        { id: 'cta3', name: '회계학개론', session: 2, start: 1 },
        { id: 'cta4', name: '상법', session: 2, start: 41, elective: true },
        { id: 'cta5', name: '민법', session: 2, start: 41, elective: true },
        { id: 'cta6', name: '행정소송법', session: 2, start: 41, elective: true }
      ],
      sessions: [
        { id: 1, name: '1교시', minutes: 80, subjects: ['재정학', '세법학개론'], noRange: [1, 80] },
        { id: 2, name: '2교시', minutes: 80, subjects: ['회계학개론', '선택법'], noRange: [81, 160] }
      ]
    },
    cpla: {
      id: 'cpla', name: '공인노무사 1차', minutes: 200, passRule: '매 과목 40점 이상 · 전 과목 평균 60점 이상',
      electives: ['경제학원론', '경영학개론'],
      subjects: [
        { id: 'cp1', name: '노동법(1)', session: 1, start: 1 },
        { id: 'cp2', name: '노동법(2)', session: 1, start: 41 },
        { id: 'cp3', name: '민법', session: 2, start: 1 },
        { id: 'cp4', name: '사회보험법', session: 2, start: 41 },
        { id: 'cp5', name: '경제학원론', session: 2, start: 81, elective: true },
        { id: 'cp6', name: '경영학개론', session: 2, start: 81, elective: true }
      ],
      sessions: [
        { id: 1, name: '1교시', minutes: 80, subjects: ['노동법(1)', '노동법(2)'], noRange: [1, 80] },
        { id: 2, name: '2교시', minutes: 120, subjects: ['민법', '사회보험법', '선택과목'], noRange: [81, 200] }
      ]
    },
    adm: {
      id: 'adm', name: '행정사 1차', minutes: 75, passRule: '매 과목 40점 이상 · 전 과목 평균 60점 이상',
      subjects: [
        { id: 'adm1', name: '민법(총칙)', range: [1, 25] },
        { id: 'adm2', name: '행정법', range: [26, 50] },
        { id: 'adm3', name: '행정학개론', range: [51, 75] }
      ],
      sessions: null
    },
    isa: {
      id: 'isa', name: '산업안전지도사 1차', minutes: 90, passRule: '매 과목 40점 이상 · 전 과목 평균 60점 이상',
      fields: ['건설안전', '기계안전', '전기안전', '화공안전'],
      subjects: [
        { id: 'isa1', name: '산업안전보건법령', range: [1, 25] },
        { id: 'isa2', name: '산업안전일반', range: [26, 50] },
        { id: 'isa3', name: '기업진단ㆍ지도', range: [51, 75] }
      ],
      sessions: null
    },
    log: {
      id: 'log', name: '물류관리사', minutes: 200, passRule: '매 과목 40점 이상 · 전 과목 평균 60점 이상',
      subjects: [
        { id: 'log1', name: '물류관리론', session: 1, start: 1 },
        { id: 'log2', name: '화물운송론', session: 1, start: 41 },
        { id: 'log3', name: '국제물류론', session: 1, start: 81 },
        { id: 'log4', name: '보관하역론', session: 2, start: 1 },
        { id: 'log5', name: '물류관련법규', session: 2, start: 41 }
      ],
      sessions: [
        { id: 1, name: '1교시', minutes: 120, subjects: ['물류관리론', '화물운송론', '국제물류론'], noRange: [1, 120] },
        { id: 2, name: '2교시', minutes: 80, subjects: ['보관하역론', '물류관련법규'], noRange: [121, 200] }
      ]
    },
    gd: {
      id: 'gd', name: '경비지도사 1차', minutes: 80, passRule: '매 과목 40점 이상 · 전 과목 평균 60점 이상',
      tracks: ['일반경비지도사', '기계경비지도사'],
      subjects: [
        { id: 'gd1', name: '법학개론', session: 1, start: 1 },
        { id: 'gd2', name: '민간경비론', session: 1, start: 41 }
      ],
      sessions: null
    },
    biz: {
      id: 'biz', name: '경영지도사 1차', minutes: 125, passRule: '매 과목 40점 이상 · 전 과목 평균 60점 이상',
      subjects: [
        { id: 'biz1', name: '중소기업관계법령', range: [1, 25] },
        { id: 'biz2', name: '회계학개론', range: [26, 50] },
        { id: 'biz3', name: '경영학', range: [51, 75] },
        { id: 'biz4', name: '기업진단론', range: [76, 100] },
        { id: 'biz5', name: '조사방법론', range: [101, 125] }
      ],
      sessions: null
    },
    dmg: {
      id: 'dmg', name: '손해평가사 1차', minutes: 90, passRule: '매 과목 40점 이상 · 전 과목 평균 60점 이상',
      subjects: [
        { id: 'dmg1', name: '상법(보험편)', range: [1, 25] },
        { id: 'dmg2', name: '농어업재해보험법령', range: [26, 50] },
        { id: 'dmg3', name: '재배학 및 원예작물학', range: [51, 75] }
      ],
      sessions: null
    },
    fsm: {
      id: 'fsm', name: '소방시설관리사 1차', minutes: 125, passRule: '매 과목 40점 이상 · 전 과목 평균 60점 이상',
      subjects: [
        { id: 'fsm1', name: '소방안전관리론 및 화재역학', range: [1, 25] },
        { id: 'fsm2', name: '소방수리학·약제화학 및 소방전기', range: [26, 50] },
        { id: 'fsm3', name: '소방관련법령', range: [51, 75] },
        { id: 'fsm4', name: '위험물의 성질·상태 및 시설기준', range: [76, 100] },
        { id: 'fsm5', name: '소방시설의 구조원리', range: [101, 125] }
      ],
      sessions: null
    },
    cus: {
      id: 'cus', name: '관세사 1차', minutes: 160, passRule: '매 과목 40점 이상 · 전 과목 평균 60점 이상',
      subjects: [
        { id: 'cus1', name: '관세법개론', session: 1, start: 1 },
        { id: 'cus2', name: '무역영어', session: 1, start: 41 },
        { id: 'cus3', name: '내국소비세법', session: 2, start: 1 },
        { id: 'cus4', name: '회계학', session: 2, start: 41 }
      ],
      sessions: [
        { id: 1, name: '1교시', minutes: 80, subjects: ['관세법개론', '무역영어'], noRange: [1, 80] },
        { id: 2, name: '2교시', minutes: 80, subjects: ['내국소비세법', '회계학'], noRange: [81, 160] }
      ]
    },
    pat: {
      id: 'pat', name: '변리사 1차', minutes: 200, passRule: '매 과목 40점 이상 · 전 과목 평균 60점 이상 · 영어 기준점수 · 총점 순 상대평가',
      subjects: [
        { id: 'pat1', name: '산업재산권법', session: 1, start: 1 },
        { id: 'pat2', name: '민법개론', session: 2, start: 1 },
        { id: 'pat3', name: '자연과학개론', session: 3, start: 1 }
      ],
      sessions: [
        { id: 1, name: '1교시', minutes: 70, subjects: ['산업재산권법'], noRange: [1, 40] },
        { id: 2, name: '2교시', minutes: 70, subjects: ['민법개론'], noRange: [41, 80] },
        { id: 3, name: '3교시', minutes: 60, subjects: ['자연과학개론'], noRange: [81, 120] }
      ]
    },
    agq: {
      id: 'agq', name: '농산물품질관리사 1차', minutes: 120, passRule: '매 과목 40점 이상 · 전 과목 평균 60점 이상',
      subjects: [
        { id: 'agq1', name: '관계법령', range: [1, 25] },
        { id: 'agq2', name: '원예작물학', range: [26, 50] },
        { id: 'agq3', name: '수확 후 품질관리론', range: [51, 75] },
        { id: 'agq4', name: '농산물유통론', range: [76, 100] }
      ],
      sessions: null
    },
    tga: {
      id: 'tga', name: '관광통역안내사 1차', minutes: 100,
      passRule: '매 과목 40점 이상 · 배점비율 환산 60점 이상(국사 40% · 관광자원해설 20% · 관광법규 20% · 관광학개론 20%)',
      weighted: true,
      subjects: [
        { id: 'tga1', name: '국사', range: [1, 25], weight: 40 },
        { id: 'tga2', name: '관광자원해설', range: [26, 50], weight: 20 },
        { id: 'tga3', name: '관광법규', range: [51, 75], weight: 20 },
        { id: 'tga4', name: '관광학개론', range: [76, 100], weight: 20 }
      ],
      sessions: null
    },
    yc2: {
      id: 'yc2', name: '청소년상담사 2급', minutes: 150, passRule: '매 과목 40점 이상 · 전 과목 평균 60점 이상',
      electives: ['진로상담', '집단상담', '가족상담', '학업상담'],
      electiveCount: 2,
      subjects: [
        { id: 'yc2a', name: '청소년 상담의 이론과 실제', session: 1, start: 1 },
        { id: 'yc2b', name: '상담연구방법론의 기초', session: 1, start: 26 },
        { id: 'yc2c', name: '심리측정 평가의 활용', session: 1, start: 51 },
        { id: 'yc2d', name: '이상심리', session: 1, start: 76 },
        { id: 'yc2e', name: '진로상담', session: 2, start: 1, elective: true },
        { id: 'yc2f', name: '집단상담', session: 2, start: 26, elective: true },
        { id: 'yc2g', name: '가족상담', session: 2, start: 51, elective: true },
        { id: 'yc2h', name: '학업상담', session: 2, start: 76, elective: true }
      ],
      sessions: [
        { id: 1, name: '1교시', minutes: 100, subjects: ['청소년 상담의 이론과 실제', '상담연구방법론의 기초', '심리측정 평가의 활용', '이상심리'], noRange: [1, 100] },
        { id: 2, name: '2교시', minutes: 50, subjects: ['진로상담', '집단상담', '가족상담', '학업상담'], noRange: [101, 200] }
      ]
    },
    yc3: {
      id: 'yc3', name: '청소년상담사 3급', minutes: 150, passRule: '매 과목 40점 이상 · 전 과목 평균 60점 이상',
      electives: ['청소년이해론', '청소년수련활동론'],
      electiveCount: 1,
      subjects: [
        { id: 'yc3a', name: '발달심리', session: 1, start: 1 },
        { id: 'yc3b', name: '집단상담의 기초', session: 1, start: 26 },
        { id: 'yc3c', name: '심리측정 및 평가', session: 1, start: 51 },
        { id: 'yc3d', name: '상담이론', session: 1, start: 76 },
        { id: 'yc3e', name: '학습이론', session: 2, start: 1 },
        { id: 'yc3f', name: '청소년이해론', session: 2, start: 26, elective: true },
        { id: 'yc3g', name: '청소년수련활동론', session: 2, start: 51, elective: true }
      ],
      sessions: [
        { id: 1, name: '1교시', minutes: 100, subjects: ['발달심리', '집단상담의 기초', '심리측정 및 평가', '상담이론'], noRange: [1, 100] },
        { id: 2, name: '2교시', minutes: 50, subjects: ['학습이론', '청소년이해론', '청소년수련활동론'], noRange: [101, 175] }
      ]
    }
  };

  // 로드된 회차의 exam data (questions 포함). 37회는 data.js 로 즉시 채워진다.
  var EXAMS = (window.CBT_DATA && window.CBT_DATA.exams) ? window.CBT_DATA.exams : {};
  var LOADED = {};
  if (window.CBT_DATA && window.CBT_DATA.exams) LOADED[loadedKey('realtor', 37)] = true;
  var LOADING = {};
  function isLoaded(kind, no) { return !!LOADED[loadedKey(kind, no)]; }
  var LOADED_R2 = { 37: false, 36: false, 35: false };
  var LOADING_R2 = {};

  function parseExamId(id) {
    var m = /^(realtor2|realtor|appraiser|sw|hm|cta|cpla|adm|yc2|yc3|isa|log|gd|biz|dmg|fsm|cus|pat|agq|tga)_?(43|42|41|40|39|37|36|35|34|33|32|31|30|29|28|27|26|25|24|23|22|21|63|62|61|16|15|14|13|12|11|10)$/.exec(id || '');
    if (!m) return null;
    var kind = m[1], no = Number(m[2]);
    if (kind === 'sw') { if ([24, 23, 22].indexOf(no) === -1) return null; }
    else if (kind === 'hm') { if ([29, 28, 27].indexOf(no) === -1) return null; }
    else if (kind === 'cta') { if ([63, 62, 61].indexOf(no) === -1) return null; }
    else if (kind === 'cpla') { if ([35, 34, 33].indexOf(no) === -1) return null; }
    else if (kind === 'adm') { if ([14, 13, 12].indexOf(no) === -1) return null; }
    else if (kind === 'yc2' || kind === 'yc3') { if ([25, 24, 23].indexOf(no) === -1) return null; }
    else if (kind === 'isa') { if ([16, 15, 14].indexOf(no) === -1) return null; }
    else if (kind === 'log') { if ([30, 29, 28].indexOf(no) === -1) return null; }
    else if (kind === 'gd') { if ([28, 27, 26].indexOf(no) === -1) return null; }
    else if (kind === 'biz') { if ([41, 40, 39].indexOf(no) === -1) return null; }
    else if (kind === 'dmg') { if ([12, 11, 10].indexOf(no) === -1) return null; }
    else if (kind === 'fsm') { if ([26, 25, 24].indexOf(no) === -1) return null; }
    else if (kind === 'cus') { if ([43, 42, 41].indexOf(no) === -1) return null; }
    else if (kind === 'pat') { if ([63, 62, 61].indexOf(no) === -1) return null; }
    else if (kind === 'agq') { if ([23, 22, 21].indexOf(no) === -1) return null; }
    else if (kind === 'tga') { if ([26, 25, 24].indexOf(no) === -1) return null; }
    else if ([37, 36, 35].indexOf(no) === -1) return null;
    return { kind: kind, no: no };
  }
  function examIdOf(kind, no) { return (kind === 'realtor2' || kind === 'sw' || kind === 'hm' || kind === 'cta' || kind === 'cpla' || kind === 'adm' || kind === 'yc2' || kind === 'yc3' || kind === 'isa' || kind === 'log' || kind === 'gd' || kind === 'biz' || kind === 'dmg' || kind === 'fsm' || kind === 'cus' || kind === 'pat' || kind === 'agq' || kind === 'tga') ? kind + '_' + no : kind + no; }
  function kindFromId(id) {
    if (!id) return null;
    if (id.indexOf('realtor2') === 0) return 'realtor2';
    if (id.indexOf('realtor') === 0) return 'realtor';
    if (id.indexOf('appraiser') === 0) return 'appraiser';
    if (id.indexOf('sw') === 0) return 'sw';
    if (id.indexOf('hm') === 0) return 'hm';
    if (id.indexOf('cta') === 0) return 'cta';
    if (id.indexOf('cpla') === 0) return 'cpla';
    if (id.indexOf('adm') === 0) return 'adm';
    if (id.indexOf('yc2') === 0) return 'yc2';
    if (id.indexOf('yc3') === 0) return 'yc3';
    if (id.indexOf('isa') === 0) return 'isa';
    if (id.indexOf('log') === 0) return 'log';
    if (id.indexOf('gd') === 0) return 'gd';
    if (id.indexOf('biz') === 0) return 'biz';
    if (id.indexOf('dmg') === 0) return 'dmg';
    if (id.indexOf('fsm') === 0) return 'fsm';
    if (id.indexOf('cus') === 0) return 'cus';
    if (id.indexOf('pat') === 0) return 'pat';
    if (id.indexOf('agq') === 0) return 'agq';
    if (id.indexOf('tga') === 0) return 'tga';
    return null;
  }
  function examMeta(id) {
    var p = parseExamId(id);
    if (!p) return null;
    var k = KINDS[p.kind], r = roundEntry(p.kind, p.no);
    return {
      id: id, kind: p.kind, roundNo: p.no, name: k.name, round: r.label, roundShort: r.short,
      minutes: k.minutes, passRule: k.passRule, subjects: k.subjects, sessions: k.sessions,
      loaded: !!EXAMS[id]
    };
  }
  function getExam(id) { return EXAMS[id] || null; }
  function roundNoOfExamId(id) {
    var p = parseExamId(id);
    return p ? p.no : null;
  }
  function roundShortOfExamId(id) {
    var p = parseExamId(id);
    return p ? (p.no + '회') : '';
  }
  function roundLabelOfExamId(id) {
    var p = parseExamId(id);
    var r = p ? roundEntry(p.kind, p.no) : null;
    return r ? r.label : '';
  }

  function loadRound(no, kind) {
    kind = kind || 'realtor';
    var key = loadedKey(kind, no);
    if (LOADED[key]) return Promise.resolve();
    if (LOADING[key]) return LOADING[key];
    var r = roundEntry(kind, no);
    if (!r || !r.file) return Promise.resolve();
    LOADING[key] = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = r.file; s.async = true;
      s.onload = function () {
        var d = window[r.varName];
        if (d && d.exams) {
          Object.keys(d.exams).forEach(function (id) { EXAMS[id] = d.exams[id]; });
          LOADED[key] = true;
          resolve();
        } else {
          LOADING[key] = null;
          reject(new Error('empty data'));
        }
      };
      s.onerror = function () { LOADING[key] = null; reject(new Error('load fail')); };
      document.head.appendChild(s);
    });
    return LOADING[key];
  }
  function loadR2Round(no) {
    if (LOADED_R2[no]) return Promise.resolve();
    if (LOADING_R2[no]) return LOADING_R2[no];
    var r = roundEntry('realtor2', no);
    if (!r || !r.r2File) return Promise.resolve();
    LOADING_R2[no] = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = r.r2File; s.async = true;
      s.onload = function () {
        var d = window[r.r2Var];
        if (d && d.exams) {
          Object.keys(d.exams).forEach(function (id) { EXAMS[id] = d.exams[id]; });
          LOADED_R2[no] = true;
          resolve();
        } else {
          LOADING_R2[no] = null;
          reject(new Error('empty data'));
        }
      };
      s.onerror = function () { LOADING_R2[no] = null; reject(new Error('load fail')); };
      document.head.appendChild(s);
    });
    return LOADING_R2[no];
  }
  function ensureExam(id) {
    var p = parseExamId(id);
    if (!p) return Promise.resolve();
    return p.kind === 'realtor2' ? loadR2Round(p.no) : loadRound(p.no, p.kind);
  }
  function ensureAll() { return Promise.all([loadRound(36), loadRound(35), loadR2Round(37), loadR2Round(36), loadR2Round(35), loadRound(24, 'sw'), loadRound(23, 'sw'), loadRound(22, 'sw'), loadRound(29, 'hm'), loadRound(28, 'hm'), loadRound(27, 'hm'), loadRound(63, 'cta'), loadRound(62, 'cta'), loadRound(61, 'cta'), loadRound(35, 'cpla'), loadRound(34, 'cpla'), loadRound(33, 'cpla'), loadRound(14, 'adm'), loadRound(13, 'adm'), loadRound(12, 'adm'), loadRound(25, 'yc2'), loadRound(24, 'yc2'), loadRound(23, 'yc2'), loadRound(25, 'yc3'), loadRound(24, 'yc3'), loadRound(23, 'yc3'), loadRound(16, 'isa'), loadRound(15, 'isa'), loadRound(14, 'isa'), loadRound(30, 'log'), loadRound(29, 'log'), loadRound(28, 'log'), loadRound(28, 'gd'), loadRound(27, 'gd'), loadRound(26, 'gd'), loadRound(41, 'biz'), loadRound(40, 'biz'), loadRound(39, 'biz'), loadRound(12, 'dmg'), loadRound(11, 'dmg'), loadRound(10, 'dmg'), loadRound(26, 'fsm'), loadRound(25, 'fsm'), loadRound(24, 'fsm'), loadRound(43, 'cus'), loadRound(42, 'cus'), loadRound(41, 'cus'), loadRound(63, 'pat'), loadRound(62, 'pat'), loadRound(61, 'pat'), loadRound(23, 'agq'), loadRound(22, 'agq'), loadRound(21, 'agq'), loadRound(26, 'tga'), loadRound(25, 'tga'), loadRound(24, 'tga')]); }
  function ensureFail(e) { showToast('회차 데이터를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.'); }

  /* ---------- storage helpers ---------- */
  function loadJSON(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; }
    catch (e) { return fallback; }
  }
  function saveJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }
  function getAttempts() { var a = loadJSON(LS_ATTEMPTS, []); return Array.isArray(a) ? a : []; }
  function saveAttempts(a) { saveJSON(LS_ATTEMPTS, a.slice(0, 40)); }
  function getWrong() { var w = loadJSON(LS_WRONG, {}); return (w && typeof w === 'object') ? w : {}; }
  function saveWrong(w) { saveJSON(LS_WRONG, w); updateWrongBadge(); }
  function getPref() {
    var p = loadJSON(LS_PREF, { removeOnCorrect: true });
    if (typeof p.removeOnCorrect !== 'boolean') p.removeOnCorrect = true;
    if (!p.rounds || typeof p.rounds !== 'object') p.rounds = { realtor: '37', realtor2: '37', appraiser: '37', sw: '24', hm: '29', cta: '63', cpla: '35', adm: '14', yc2: '25', yc3: '25', isa: '16', log: '30', gd: '28', biz: '41', dmg: '12', fsm: '26', cus: '43', pat: '63', agq: '23', tga: '26' };
    if (!p.rounds.realtor) p.rounds.realtor = '37';
    if (!p.rounds.realtor2) p.rounds.realtor2 = '37';
    if (!p.rounds.appraiser) p.rounds.appraiser = '37';
    if (!p.rounds.sw) p.rounds.sw = '24';
    if (!p.rounds.hm) p.rounds.hm = '29';
    if (!p.rounds.cta) p.rounds.cta = '63';
    if (!p.rounds.cpla) p.rounds.cpla = '35';
    if (!p.rounds.adm) p.rounds.adm = '14';
    if (!p.rounds.yc2) p.rounds.yc2 = '25';
    if (!p.rounds.yc3) p.rounds.yc3 = '25';
    if (!p.rounds.isa) p.rounds.isa = '16';
    if (!p.rounds.log) p.rounds.log = '30';
    if (!p.rounds.gd) p.rounds.gd = '28';
    if (!p.rounds.biz) p.rounds.biz = '41';
    if (!p.rounds.dmg) p.rounds.dmg = '12';
    if (!p.rounds.fsm) p.rounds.fsm = '26';
    if (!p.rounds.cus) p.rounds.cus = '43';
    if (!p.rounds.pat) p.rounds.pat = '63';
    if (!p.rounds.agq) p.rounds.agq = '23';
    if (!p.rounds.tga) p.rounds.tga = '26';
    if (['일반경비지도사', '기계경비지도사'].indexOf(p.gdTrack) === -1) p.gdTrack = '일반경비지도사';
    if (['건설안전', '기계안전', '전기안전', '화공안전'].indexOf(p.isaField) === -1) p.isaField = '건설안전';
    if (['상법', '민법', '행정소송법'].indexOf(p.ctaElective) === -1) p.ctaElective = '상법';
    if (['경제학원론', '경영학개론'].indexOf(p.cplaElective) === -1) p.cplaElective = '경제학원론';
    if (!Array.isArray(p.yc2Electives) || p.yc2Electives.length !== 2 || p.yc2Electives[0] === p.yc2Electives[1] || p.yc2Electives.some(function (e) { return ['진로상담', '집단상담', '가족상담', '학업상담'].indexOf(e) === -1; })) p.yc2Electives = ['진로상담', '집단상담'];
    if (['청소년이해론', '청소년수련활동론'].indexOf(p.yc3Elective) === -1) p.yc3Elective = '청소년이해론';
    return p;
  }
  function savePref(p) { saveJSON(LS_PREF, p); }

  function updateWrongBadge() {
    var n = Object.keys(getWrong()).length;
    var el = document.getElementById('topWrongCount');
    if (el) { el.textContent = String(n); el.classList.toggle('zero', n === 0); }
  }

  /* ---------- small utilities ---------- */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function fmtDate(iso) {
    try {
      var d = new Date(iso);
      var p = function (n) { return (n < 10 ? '0' : '') + n; };
      return d.getFullYear() + '.' + p(d.getMonth() + 1) + '.' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
    } catch (e) { return ''; }
  }
  function fmtMMSS(sec) {
    sec = Math.max(0, Math.floor(sec));
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function questionsFor(examId) { return getExam(examId).questions; }
  function ctaElective() { return S.ctaElective || '상법'; }
  function cplaElective() { return S.cplaElective || '경제학원론'; }
  function yc2Electives() {
    var a = S.yc2Electives;
    if (!Array.isArray(a) || a.length !== 2 || a[0] === a[1]) return ['진로상담', '집단상담'];
    for (var i = 0; i < 2; i++) { if (KINDS.yc2.electives.indexOf(a[i]) === -1) return ['진로상담', '집단상담']; }
    return a.slice();
  }
  function yc3Elective() { return (KINDS.yc3.electives.indexOf(S.yc3Elective) !== -1) ? S.yc3Elective : '청소년이해론'; }
  function examElective(kind) { return kind === 'cta' ? ctaElective() : (kind === 'cpla' ? cplaElective() : (kind === 'yc3' ? yc3Elective() : null)); }
  function isaField() { return (KINDS.isa.fields.indexOf(S.isaField) !== -1) ? S.isaField : '건설안전'; }
  function isaFieldTabsHtml() {
    var f = isaField();
    return '<div class="cta-elective-row isa-field-row"><span class="small-note">응시 분야 (4개 분야 공통) — ' + esc(f) + '</span><div class="round-tabs" role="tablist" aria-label="산업안전지도사 1차 응시 분야">' +
      KINDS.isa.fields.map(function (x) { return '<button type="button" role="tab" aria-selected="' + (x === f) + '" class="round-tab' + (x === f ? ' active' : '') + '" data-action="set-isa-field" data-field="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') +
      '</div></div>';
  }
  function gdTrack() { return (KINDS.gd.tracks.indexOf(S.gdTrack) !== -1) ? S.gdTrack : '일반경비지도사'; }
  function gdTrackTabsHtml() {
    var t = gdTrack();
    return '<div class="cta-elective-row gd-track-row"><span class="small-note">응시 종목 (1차는 일반·기계 공통) — ' + esc(t) + '</span><div class="round-tabs" role="tablist" aria-label="경비지도사 1차 응시 종목">' +
      KINDS.gd.tracks.map(function (x) { return '<button type="button" role="tab" aria-selected="' + (x === t) + '" class="round-tab' + (x === t ? ' active' : '') + '" data-action="set-gd-track" data-track="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') +
      '</div></div>';
  }
  function gdAnswerNoteHtml(roundNo) {
    if (String(roundNo) === '28') return '※ 2026년 제28회는 <strong>공식 가답안 기준</strong>입니다. 최종정답은 2026-12-31 발표 예정이며, 발표 후 대조·갱신합니다. 2025년 제27회·2024년 제26회는 공식 최종정답 기준입니다.';
    return '※ ' + esc(roundLabelOfExamId(examIdOf('gd', roundNo))) + '는 <strong>공식 최종정답</strong> 기준입니다. 2026년 제28회는 공식 가답안 기준(최종정답 2026-12-31 발표 예정)입니다.';
  }
  function answerSrc(examId) {
    var ex = EXAMS[examId];
    return (ex && ex.answerStatus === '가답안') ? '공식 가답안' : '공식 최종정답';
  }
  function filterElective(qs, kind, elective) {
    var els = KINDS[kind].electives || [];
    if (!els.length) return qs;
    var sel = elective;
    if (sel == null) sel = (kind === 'yc2') ? yc2Electives() : examElective(kind);
    var arr = Array.isArray(sel) ? sel : [sel];
    return qs.filter(function (q) { return els.indexOf(q.subject) === -1 || arr.indexOf(q.subject) !== -1; });
  }
  function filterCtaElective(qs, elective) {
    var el = elective || ctaElective();
    return qs.filter(function (q) { return KINDS.cta.electives.indexOf(q.subject) === -1 || q.subject === el; });
  }
  function sessionQuestions(examId, sessionId, elective) {
    var ex = getExam(examId);
    var list;
    if (sessionId == null || sessionId === 'full') list = ex.questions.slice();
    else {
      var s = ex.sessions && ex.sessions.filter(function (x) { return String(x.id) === String(sessionId); })[0];
      list = s ? ex.questions.filter(function (q) { return q.session === s.id; }) : ex.questions.slice();
    }
    if (ex.kind === 'cta' || ex.kind === 'cpla' || ex.kind === 'yc2' || ex.kind === 'yc3') list = filterElective(list, ex.kind, elective);
    return list;
  }
  function sessionMeta(examId, sessionId, elective) {
    var ex = getExam(examId);
    var meta = examMeta(examId);
    if (ex.kind === 'yc2') {
      var sel2 = (Array.isArray(elective) && elective.length === 2) ? elective : yc2Electives();
      var y1subs = ['청소년 상담의 이론과 실제', '상담연구방법론의 기초', '심리측정 평가의 활용', '이상심리'];
      if (String(sessionId) === '1') return { id: 1, name: ex.name + ' 1교시 실전 모의고사', minutes: 100, subjects: y1subs };
      if (String(sessionId) === '2') return { id: 2, name: ex.name + ' 2교시 실전 모의고사', minutes: 50, subjects: sel2.slice() };
      return { id: 'full', name: ex.name + ' 전체 실전 모의고사', minutes: 150, subjects: y1subs.concat(sel2.slice()) };
    }
    if (ex.kind === 'yc3') {
      var el3 = elective || yc3Elective();
      var y3subs = ['발달심리', '집단상담의 기초', '심리측정 및 평가', '상담이론'];
      if (String(sessionId) === '1') return { id: 1, name: ex.name + ' 1교시 실전 모의고사', minutes: 100, subjects: y3subs };
      if (String(sessionId) === '2') return { id: 2, name: ex.name + ' 2교시 실전 모의고사', minutes: 50, subjects: ['학습이론', el3] };
      return { id: 'full', name: ex.name + ' 전체 실전 모의고사', minutes: 150, subjects: y3subs.concat(['학습이론', el3]) };
    }
    if (ex.kind === 'cta') {
      var el = elective || ctaElective();
      if (String(sessionId) === '1') return { id: 1, name: ex.name + ' 1교시 실전 모의고사', minutes: 80, subjects: ['재정학', '세법학개론'] };
      if (String(sessionId) === '2') return { id: 2, name: ex.name + ' 2교시 실전 모의고사', minutes: 80, subjects: ['회계학개론', el] };
      return { id: 'full', name: ex.name + ' 전체 실전 모의고사', minutes: 160, subjects: ['재정학', '세법학개론', '회계학개론', el] };
    }
    if (ex.kind === 'cpla') {
      var cel = elective || cplaElective();
      if (String(sessionId) === '1') return { id: 1, name: ex.name + ' 1교시 실전 모의고사', minutes: 80, subjects: ['노동법(1)', '노동법(2)'] };
      if (String(sessionId) === '2') return { id: 2, name: ex.name + ' 2교시 실전 모의고사', minutes: 120, subjects: ['민법', '사회보험법', cel] };
      return { id: 'full', name: ex.name + ' 전체 실전 모의고사', minutes: 200, subjects: ['노동법(1)', '노동법(2)', '민법', '사회보험법', cel] };
    }
    if (ex.kind === 'isa') {
      return { id: 'full', name: ex.name + ' 실전 모의고사 (' + isaField() + ')', minutes: ex.minutes, subjects: ex.subjects.map(function (s) { return s.name; }) };
    }
    if (ex.kind === 'gd') {
      return { id: 'full', name: ex.name + ' 실전 모의고사 (' + gdTrack() + ')', minutes: ex.minutes, subjects: ex.subjects.map(function (s) { return s.name; }) };
    }
    if (sessionId == null || sessionId === 'full' || !ex.sessions) {
      return { id: 'full', name: ex.sessions ? meta.name + ' 전체 실전 모의고사' : ex.name + ' 실전 모의고사', minutes: ex.minutes, subjects: ex.subjects.map(function (s) { return s.name; }) };
    }
    var s = ex.sessions.filter(function (x) { return String(x.id) === String(sessionId); })[0];
    return { id: s.id, name: ex.name + ' ' + s.name + ' 실전 모의고사', minutes: s.minutes, subjects: s.subjects.slice() };
  }
  function isCorrect(q, ans) {
    if (ans == null) return false;
    if (q.special === '전원정답') return q.answer.indexOf(ans) !== -1 || q.answer.length === 5;
    return q.answer.indexOf(ans) !== -1;
  }
  function answerLabel(q) {
    if (q.answer.length === 1) return MARK[q.answer[0] - 1];
    if (q.special === '전원정답') return '전원정답(' + MARK[0] + '~' + MARK[q.answer.length - 1] + ' 모두 정답 인정)';
    return q.answer.map(function (a) { return MARK[a - 1]; }).join(', ');
  }
  function subjectNamesIn(items) {
    var names = [];
    items.forEach(function (it) { var n = it.q.subject; if (names.indexOf(n) === -1) names.push(n); });
    return names;
  }
  function isMultiExamSession(sess) {
    if (sess.mode === 'wrong') {
      if (!sess.items || !sess.items.length) return false;
      var first = sess.items[0].examId;
      return sess.items.some(function (it) { return it.examId !== first; });
    }
    return !EXAMS[sess.examId];
  }
  function itemRoundPrefix(it, sess) {
    if (!isMultiExamSession(sess)) return '';
    var p = parseExamId(it.examId);
    return p ? (p.no + '회 ') : '';
  }

  /* ---------- analytics ---------- */
  function track(name, params) {
    if (typeof window.gtag === 'function') {
      try { window.gtag('event', name, params || {}); } catch (e) {}
    }
  }
  function trackPage(title, path) {
    if (typeof window.gtag === 'function') {
      try { window.gtag('event', 'page_view', { page_title: title, page_path: path }); } catch (e) {}
    }
  }

  /* ---------- up-sell CTA (product by exam kind, campaign by round) ---------- */
  var UTM_BASE = 'utm_source=moneynote-lab&utm_medium=cbt&utm_campaign=';
  var PRODUCTS = {
    realtor: {
      label: '공인중개사 1차',
      kmong: {
        id: '917459',
        title: '공인중개사 전과목 요약 47쪽 + D30 암기팩',
        sub: '전자책·템플릿 17,000원 · 크몽',
        base: 'https://kmong.com/gig/917459'
      },
      postype: {
        id: '23869281',
        title: '공인중개사 전과목 핵심 요약 1·2차 합본 (47쪽)',
        sub: '포스타입 3,000P · 시험노트 아카이브',
        base: 'https://www.postype.com/@examnote-archive/post/23869281'
      }
    },
    realtor2: {
      label: '공인중개사 2차',
      kmong: {
        id: '917459',
        title: '공인중개사 전과목 요약 47쪽 + D30 암기팩',
        sub: '전자책·템플릿 17,000원 · 크몽',
        base: 'https://kmong.com/gig/917459'
      },
      postype: {
        id: '23869281',
        title: '공인중개사 전과목 핵심 요약 1·2차 합본 (47쪽)',
        sub: '포스타입 3,000P · 시험노트 아카이브',
        base: 'https://www.postype.com/@examnote-archive/post/23869281'
      }
    },
    appraiser: {
      label: '감정평가사 1차',
      kmong: {
        id: '917307',
        title: '감정평가 3방식 핵심 공식 PDF 15쪽 + 엑셀 계산기 5시트',
        sub: '전자책·템플릿 9,000원 · 크몽',
        base: 'https://kmong.com/gig/917307'
      },
      postype: {
        id: '23868961',
        title: '감정평가 3방식 핵심 요약집 (15쪽 · 예제 9건)',
        sub: '포스타입 1,500P · 시험노트 아카이브',
        base: 'https://www.postype.com/@examnote-archive/post/23868961'
      }
    }
  };
  function campaignOfExamId(id) {
    if (!id) return 'realtor3y';
    if (parseExamId(id)) return id;
    var k = kindFromId(id);
    if (k === 'realtor2') return 'realtor2_3y';
    return (k || 'realtor') + '3y';
  }
  function swStudyCta(compact, kind) {
    var isHm = kind === 'hm';
    var isCta = kind === 'cta';
    var isCpla = kind === 'cpla';
    var isAdm = kind === 'adm';
    var isYc = kind === 'yc2' || kind === 'yc3';
    var isIsa = kind === 'isa';
    var isLog = kind === 'log';
    var isGd = kind === 'gd';
    var isBiz = kind === 'biz';
    var isDmg = kind === 'dmg';
    var isFsm = kind === 'fsm';
    var isCus = kind === 'cus';
    var isPat = kind === 'pat';
    var isAgq = kind === 'agq';
    var isTga = kind === 'tga';
    var passHint = isTga ? '과락 기준(과목별 40점 · 배점비율 환산 60점)' : ((isHm || isCta || isCpla || isAdm || isYc || isIsa || isLog || isGd || isBiz || isDmg || isFsm || isCus || isPat || isAgq) ? '과락 기준(과목별 40점 · 평균 60점)' : '과락 기준(교시별 40%)');
    var lead = isGd
      ? '이 CBT는 Q-Net 공개 기출 그대로이며 해설은 제공하지 않습니다(2024·2025 회차는 공식 최종정답, 2026년 제28회는 공식 가답안 기준 · 최종정답 2026-12-31 발표 예정). 틀린 문항은 오답노트에 자동 저장되니 “오답 다시 풀기”로 반복하며 ' + passHint + '을 먼저 넘겨 두세요. 학습에 도움이 되는 무료 도구는 아래에서 바로 쓸 수 있어요. (회원가입·개인정보 입력 없음)'
      : isHm
      ? '이 CBT는 Q-Net 공개 기출 그대로이며 해설은 제공하지 않습니다(공식 최종정답 기준). 틀린 문항은 오답노트에 자동 저장되니 “오답 다시 풀기”로 반복하며 ' + passHint + '을 먼저 넘겨 두세요. 부동산·주거 관련 무료 계산기도 아래에서 바로 쓸 수 있어요. (회원가입·개인정보 입력 없음)'
      : '이 CBT는 Q-Net 공개 기출 그대로이며 해설은 제공하지 않습니다(공식 최종정답 기준). 틀린 문항은 오답노트에 자동 저장되니 “오답 다시 풀기”로 반복하며 ' + passHint + '을 먼저 넘겨 두세요. 학습에 도움이 되는 무료 도구는 아래에서 바로 쓸 수 있어요. (회원가입·개인정보 입력 없음)';
    if (compact) {
      return '<div class="cta-compact">' +
        '<strong>' + (isHm ? '부동산·주거 학습 안내' : '학습 안내') + '</strong>' +
        '<a href="../calc-hub/" data-mn-cta="true" data-dest-type="internal_tool" data-tool="exam_cbt" data-item-id="calc_hub" data-cta-tier="secondary">무료 계산기 허브</a>' +
        '<a href="../" data-mn-cta="true" data-dest-type="internal_tool" data-tool="exam_cbt" data-item-id="hub_home" data-cta-tier="secondary">머니노트 랩 무료 도구</a>' +
        '</div>';
    }
    return '<section class="cta-box" aria-label="학습 안내">' +
      '<p class="cta-eyebrow">학습 안내 · 무료 도구</p>' +
      '<h3>기출을 풀었다면, 틀린 문항부터 다시 정리해 보세요</h3>' +
      '<p>' + lead + '</p>' +
      '<div class="cta-links">' +
        '<a class="cta-link" href="../calc-hub/" data-mn-cta="true" data-dest-type="internal_tool" data-tool="exam_cbt" data-item-id="calc_hub" data-cta-tier="primary">' +
          '<span>자취생 머니노트 계산기 허브<small>전세 vs 월세 · 청년월세 · 중개보수 · 주휴수당 등 무료 계산기</small></span><span class="arrow" aria-hidden="true">→</span></a>' +
        '<a class="cta-link" href="../" data-mn-cta="true" data-dest-type="internal_tool" data-tool="exam_cbt" data-item-id="hub_home" data-cta-tier="primary">' +
          '<span>머니노트 랩 무료 도구 모음<small>설치 없이 쓰는 생활 도구와 무료 웹앱</small></span><span class="arrow" aria-hidden="true">→</span></a>' +
      '</div>' +
      '<p class="cta-note">※ 공식 시험기관과 무관한 비공식 학습용 웹 CBT이며, 합격을 보장하지 않습니다.</p>' +
    '</section>';
  }
  function ctaBox(campaignId, placement, compact) {
    var kind = kindFromId(campaignId) || 'realtor';
    var p = PRODUCTS[kind];
    if (!p) return swStudyCta(compact, kind);
    var km = p.kmong.base + '?' + UTM_BASE + encodeURIComponent(campaignId + '_' + placement);
    var po = p.postype.base + '?' + UTM_BASE + encodeURIComponent(campaignId + '_' + placement);
    if (compact) {
      return '<div class="cta-compact">' +
        '<strong>같은 과목 정리본</strong>' +
        '<a href="' + esc(km) + '" target="_blank" rel="noopener" data-mn-cta="true" data-dest-type="outbound" data-tool="exam_cbt" data-item-id="kmong_' + p.kmong.id + '" data-cta-tier="secondary">' + esc(p.kmong.title.split(' + ')[0]) + ' (크몽)</a>' +
        '<a href="' + esc(po) + '" target="_blank" rel="noopener" data-mn-cta="true" data-dest-type="outbound" data-tool="exam_cbt" data-item-id="postype_' + p.postype.id + '" data-cta-tier="secondary">포스타입 요약본</a>' +
        '</div>';
    }
    return '<section class="cta-box" aria-label="학습 자료 안내">' +
      '<p class="cta-eyebrow">유료 학습 자료 · 같은 주제 정리본</p>' +
      '<h3>' + esc(p.label) + ' 기출을 풀었다면, 핵심만 다시 정리해 둘까요?</h3>' +
      '<p>무료 CBT는 공개 기출 그대로입니다. 시험 직전 정리용으로 만든 요약본·계산기·암기팩은 아래에서 확인할 수 있어요. (판매처 결제는 이 페이지와 별개입니다)</p>' +
      '<div class="cta-links">' +
        '<a class="cta-link" href="' + esc(km) + '" target="_blank" rel="noopener" data-mn-cta="true" data-dest-type="outbound" data-tool="exam_cbt" data-item-id="kmong_' + p.kmong.id + '" data-cta-tier="primary">' +
          '<span>' + esc(p.kmong.title) + '<small>' + esc(p.kmong.sub) + '</small></span><span class="arrow" aria-hidden="true">→</span></a>' +
        '<a class="cta-link" href="' + esc(po) + '" target="_blank" rel="noopener" data-mn-cta="true" data-dest-type="outbound" data-tool="exam_cbt" data-item-id="postype_' + p.postype.id + '" data-cta-tier="primary">' +
          '<span>' + esc(p.postype.title) + '<small>' + esc(p.postype.sub) + '</small></span><span class="arrow" aria-hidden="true">→</span></a>' +
      '</div>' +
      '<p class="cta-note">※ 공식 시험기관과 무관한 자체 제작 학습 자료이며, 합격을 보장하지 않습니다.</p>' +
    '</section>';
  }

  /* ---------- app state ---------- */
  var S = {
    view: 'home',
    session: null,
    toast: null,
    toastTimer: null,
    round: { realtor: '37', realtor2: '37', appraiser: '37', sw: '24', hm: '29', cta: '63', cpla: '35', adm: '14', yc2: '25', yc3: '25', isa: '16', log: '30', gd: '28', biz: '41', dmg: '12', fsm: '26', cus: '43', pat: '63', agq: '23', tga: '26' },
    ctaElective: '상법',
    cplaElective: '경제학원론',
    yc2Electives: ['진로상담', '집단상담'],
    yc3Elective: '청소년이해론',
    isaField: '건설안전',
    gdTrack: '일반경비지도사'
  };
  try { var _p0 = getPref(); S.round.realtor = _p0.rounds.realtor || '37'; S.round.realtor2 = _p0.rounds.realtor2 || '37'; S.round.appraiser = _p0.rounds.appraiser || '37'; S.round.sw = _p0.rounds.sw || '24'; S.round.hm = _p0.rounds.hm || '29'; S.round.cta = _p0.rounds.cta || '63'; S.round.cpla = _p0.rounds.cpla || '35'; S.round.adm = _p0.rounds.adm || '14'; S.round.yc2 = _p0.rounds.yc2 || '25'; S.round.yc3 = _p0.rounds.yc3 || '25'; S.ctaElective = _p0.ctaElective || '상법'; S.cplaElective = _p0.cplaElective || '경제학원론'; S.yc2Electives = _p0.yc2Electives || ['진로상담', '집단상담']; S.yc3Elective = _p0.yc3Elective || '청소년이해론'; S.round.isa = _p0.rounds.isa || '16'; S.isaField = _p0.isaField || '건설안전'; S.round.log = _p0.rounds.log || '30'; S.round.gd = _p0.rounds.gd || '28'; S.gdTrack = _p0.gdTrack || '일반경비지도사'; S.round.biz = _p0.rounds.biz || '41'; S.round.dmg = _p0.rounds.dmg || '12'; S.round.fsm = _p0.rounds.fsm || '26'; S.round.cus = _p0.rounds.cus || '43'; S.round.pat = _p0.rounds.pat || '63'; S.round.agq = _p0.rounds.agq || '23'; S.round.tga = _p0.rounds.tga || '26'; } catch (e) {}

  function showToast(msg) {
    var old = document.getElementById('cbtToast');
    if (old) old.parentNode.removeChild(old);
    var el = document.createElement('div');
    el.id = 'cbtToast'; el.className = 'toast'; el.setAttribute('role', 'status'); el.textContent = msg;
    document.body.appendChild(el);
    clearTimeout(S.toastTimer);
    S.toastTimer = setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 2400);
  }

  function setNav(name) {
    document.querySelectorAll('.topnav a[data-nav]').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('data-nav') === name);
      if (a.getAttribute('data-nav') === name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }

  function render(keepScroll) {
    var y = window.scrollY || 0;
    var view = document.getElementById('view');
    updateWrongBadge();
    if (S.view === 'home') { setNav('home'); view.innerHTML = homeHtml(); trackPage('기출 CBT 홈', '/cbt/'); }
    else if (S.view === 'chooser') { setNav('home'); view.innerHTML = chooserHtml(S.chooserExam); }
    else if (S.view === 'quiz') { setNav(''); view.innerHTML = quizHtml(); bindQuizTimer(); }
    else if (S.view === 'result') { setNav(''); view.innerHTML = resultHtml(); }
    else if (S.view === 'wrong') { setNav('wrong'); view.innerHTML = wrongHtml(); trackPage('오답노트', '/cbt/#/wrong'); }
    view.classList.remove('view-enter'); void view.offsetWidth; view.classList.add('view-enter');
    if (keepScroll) window.scrollTo(0, y); else window.scrollTo(0, 0);
  }

  /* =========================================================
     HOME
     ========================================================= */
  function attemptKind(a) {
    if (!a) return null;
    if (a.kind) return a.kind;
    return kindFromId(a.examId);
  }
  function latestAttemptForKind(kind) {
    var list = getAttempts().filter(function (a) { return attemptKind(a) === kind; });
    return list.length ? list[0] : null;
  }
  function wrongCountFor(examId) {
    var w = getWrong();
    return Object.keys(w).filter(function (k) { return w[k].examId === examId; }).length;
  }
  function wrongCountForKind(kind) {
    var w = getWrong();
    return Object.keys(w).filter(function (k) { return kindFromId(w[k].examId) === kind; }).length;
  }
  function attemptRoundLabel(a) {
    if (a.round) return a.round;
    var rl = roundLabelOfExamId(a.examId);
    if (rl) return rl;
    if (/3y|mix/.test(a.examId || '')) return '3개년 통합';
    return '';
  }

  function roundTabsHtml(kind, currentNo, action) {
    return '<div class="round-tabs" role="tablist" aria-label="회차 선택">' +
      roundsForKind(kind).map(function (r) {
        var active = String(r.no) === String(currentNo);
        return '<button type="button" role="tab" aria-selected="' + active + '" class="round-tab' + (active ? ' active' : '') + '" ' +
          'data-action="' + action + '" data-kind="' + kind + '" data-round="' + r.no + '">' + esc(r.short) + '</button>';
      }).join('') +
      '</div>';
  }

  var HOME_INFO = {
    realtor: {
      cls: '',
      desc: function (round) { return '부동산학개론 40문항 + 민법 및 민사특별법 40문항. ' + round + ' 1차 1교시(A형) 문제지와 최종정답 그대로.'; },
      meta: '<li>80문항</li><li>100분</li><li>2과목</li><li>과목별 40점 · 평균 60점</li>'
    },
    realtor2: {
      cls: 'realtor2',
      desc: function (round) { return '공인중개사법령 및 중개실무 40 + 부동산공법 40(1교시 80문항·100분) + 부동산공시법령 및 부동산세법 40(2교시 40문항·50분). ' + round + ' 2차(A형) 문제지와 최종정답 그대로.'; },
      meta: '<li>120문항</li><li>1교시 100분 · 2교시 50분</li><li>3과목</li><li>과목별 40점 · 평균 60점</li>'
    },
    appraiser: {
      cls: 'appraiser',
      desc: function (round) { return '민법·경제학원론·부동산학원론(1교시 120문항·120분) + 감정평가관계법규·회계학(2교시 80문항·80분). ' + round + ' 1차(A형) 문제지와 최종정답 그대로.'; },
      meta: '<li>200문항</li><li>1교시 120분 · 2교시 80분</li><li>5과목</li><li>과목별 40점 · 평균 60점</li>'
    },
    sw: {
      cls: 'sw',
      desc: function (round) { return '인간행동과 사회환경·사회복지조사론(1교시 50문항·50분) + 사회복지실천론·사회복지실천기술론·지역사회복지론(2교시 75문항·75분) + 사회복지정책론·사회복지행정론·사회복지법제론(3교시 75문항·75분). ' + round + ' 1급(A형) 문제지와 최종정답 그대로.'; },
      meta: '<li>200문항</li><li>1교시 50분 · 2교시 75분 · 3교시 75분</li><li>8과목(영역)</li><li>교시별 40점 · 총점 60점(120점)</li>'
    },
    hm: {
      cls: 'hm',
      desc: function (round) { return '회계원리 40문항 + 공동주택시설개론 40문항(1교시 80문항·100분) + 민법 40문항(2교시 40문항·50분). ' + round + ' 1차(A형) 문제지와 최종정답 그대로.'; },
      meta: '<li>120문항</li><li>1교시 100분 · 2교시 50분</li><li>3과목</li><li>과목별 40점 · 평균 60점</li>'
    },
    cta: {
      cls: 'cta',
      desc: function (round) { return '재정학 40 + 세법학개론 40(1교시 80문항·80분) + 회계학개론 40 + 선택법 40(2교시 80문항·80분, 상법·민법·행정소송법 중 택1). ' + round + ' 1차(A형) 문제지와 최종정답 그대로. 선택법 3과목 모두 수록.'; },
      meta: '<li>160문항(선택법 3과목 중 택1)</li><li>1교시 80분 · 2교시 80분</li><li>4과목</li><li>과목별 40점 · 평균 60점</li>'
    },
    cpla: {
      cls: 'cpla',
      desc: function (round) { return '노동법(1) 40 + 노동법(2) 40(1교시 80문항·80분) + 민법 40 + 사회보험법 40 + 선택과목 40(2교시 120문항·120분, 경제학원론·경영학개론 중 택1). ' + round + ' 1차(A형) 문제지와 최종정답 그대로. 선택과목 2과목 모두 수록.'; },
      meta: '<li>200문항(선택과목 2과목 중 택1)</li><li>1교시 80분 · 2교시 120분</li><li>5과목</li><li>과목별 40점 · 평균 60점</li>'
    },
    adm: {
      cls: 'adm',
      desc: function (round) { return '민법(총칙) 25 + 행정법 25 + 행정학개론(지방자치행정 포함) 25, 단일 교시 75문항·75분. ' + round + ' 1차(A형·일반행정사) 문제지와 최종정답 그대로.'; },
      meta: '<li>75문항</li><li>75분</li><li>3과목</li><li>과목별 40점 · 평균 60점</li>'
    },
    isa: {
      cls: 'isa',
      desc: function (round) { return '산업안전보건법령 25 + 산업안전일반 25 + 기업진단ㆍ지도 25, 단일 교시 75문항·90분. ' + round + ' 1차(A형) 문제지와 최종정답 그대로. 1차는 건설안전·기계안전·전기안전·화공안전 4개 분야 공통이며, 분야별 전공(건설안전공학·기계안전공학·전기안전공학·화공안전공학)은 2차 논술시험입니다.'; },
      meta: '<li>75문항</li><li>90분</li><li>3과목(공통필수Ⅰ·Ⅱ·Ⅲ)</li><li>과목별 40점 · 평균 60점</li><li>4개 분야 공통</li>'
    },
    log: {
      cls: 'log',
      desc: function (round) { return '물류관리론 40 + 화물운송론 40 + 국제물류론 40(1교시 120문항·120분) + 보관하역론 40 + 물류관련법규 40(2교시 80문항·80분). ' + round + ' 1차(A형) 문제지와 최종정답 그대로.'; },
      meta: '<li>200문항</li><li>1교시 120분 · 2교시 80분</li><li>5과목</li><li>과목별 40점 · 평균 60점</li>'
    },
    gd: {
      cls: 'gd',
      desc: function (round) { return '법학개론 40문항 + 민간경비론 40문항, 단일 교시 80문항·80분(문제당 2.5점, 과목당 100점). ' + round + ' 1차(A형) 문제지 그대로. 1차는 일반경비지도사·기계경비지도사 공통이며, 2차 선택과목(일반: 소방학·범죄학·경호학 / 기계: 기계경비개론·기계경비기획 및 설계)에서 갈립니다.'; },
      meta: '<li>80문항</li><li>80분</li><li>2과목</li><li>과목별 40점 · 평균 60점</li><li>일반·기계 공통 1차</li>'
    },
    biz: {
      cls: 'biz',
      desc: function (round) { return '중소기업관계법령 25 + 회계학개론 25 + 경영학 25 + 기업진단론 25 + 조사방법론 25, 단일 교시 125문항·125분(09:30~11:35, 5지택일형, 과목당 25문항·문제당 4점). ' + round + ' 1차(A형) 문제지와 최종정답 그대로. 1차는 인적자원관리·재무관리·생산관리·마케팅 4개 분야 공통이며, 영어는 공인어학성적으로 대체합니다(1차 시험과목에 포함되지 않음).'; },
      meta: '<li>125문항</li><li>125분</li><li>5과목</li><li>과목별 40점 · 평균 60점</li><li>4개 분야 공통 1차</li>'
    },
    dmg: {
      cls: 'dmg',
      desc: function (round) { return '상법(보험편) 25 + 농어업재해보험법령 25 + 농학개론 중 재배학 및 원예작물학 25, 단일 교시 75문항·90분(09:30~11:00, 객관식 4지택일형, 과목당 25문항·문제당 4점). ' + round + ' 1차(A형) 문제지와 최종정답 그대로. 2차는 단답형·서술형 주관식이며, 3개년 모두 공식 최종정답 기준입니다.'; },
      meta: '<li>75문항</li><li>90분</li><li>3과목</li><li>과목별 40점 · 평균 60점</li><li>객관식 4지택일형 1차</li>'
    },
    fsm: {
      cls: 'fsm',
      desc: function (round) { return '소방안전관리론 및 화재역학 25 + 소방수리학·약제화학 및 소방전기 25 + 소방관련법령 25 + 위험물의 성질·상태 및 시설기준 25 + 소방시설의 구조원리 25, 단일 교시 125문항·125분(09:30~11:35, 객관식 4지택일형, 과목당 25문항·문제당 4점). ' + round + ' 1차(A형) 문제지와 최종정답 그대로. 합격 기준은 매 과목 40점 이상 + 전 과목 평균 60점 이상이며 3개년 모두 공식 최종정답 기준입니다. 2차(논술형)는 수록하지 않았습니다.'; },
      meta: '<li>125문항</li><li>125분</li><li>5과목</li><li>과목별 40점 · 평균 60점</li><li>객관식 4지택일형 1차</li>'
    },
    cus: {
      cls: 'cus',
      desc: function (round) { return '관세법개론 40 + 무역영어 40(1교시 80문항·80분, 09:30~10:50) + 내국소비세법 40 + 회계학 40(2교시 80문항·80분, 11:20~12:40), 총 160문항·160분(객관식 5지택일형, 과목당 40문항·문제당 2.5점). ' + round + ' 1차(A형) 문제지와 최종정답 그대로. 합격 기준은 매 과목 40점 이상 + 전 과목 평균 60점 이상이며 3개년 모두 공식 최종정답 기준입니다. 2차(논술형)는 수록하지 않았습니다.'; },
      meta: '<li>160문항</li><li>1교시 80분 · 2교시 80분</li><li>4과목</li><li>과목별 40점 · 평균 60점</li><li>객관식 5지택일형 1차</li>'
    },
    pat: {
      cls: 'pat',
      desc: function (round) { return '산업재산권법 40(1교시 70분, 09:30~10:40) + 민법개론 40(2교시 70분, 11:10~12:20) + 자연과학개론 40(3교시 60분, 13:40~14:40), 총 120문항·200분(객관식 5지택일형, 과목당 40문항·문제당 2.5점). ' + round + ' 1차(A형) 문제지와 최종정답 그대로. 합격 기준은 영어 기준점수 이상 + 과목별 40점 이상 + 전 과목 평균 60점 이상(변리사법 시행령 제4조)을 받은 사람 중 총점 순 상대평가(2026년 제63회 1차 선발예정인원은 최소합격인원의 3배수)이며, 3개년 모두 공식 최종정답 기준입니다. 영어는 공인어학성적으로 대체되고 2차 시험은 수록하지 않았습니다.'; },
      meta: '<li>120문항</li><li>1교시 70분 · 2교시 70분 · 3교시 60분</li><li>3과목</li><li>과목별 40점 · 평균 60점</li><li>총점 순 상대평가 1차</li>'
    },
    agq: {
      cls: 'agq',
      desc: function (round) { return '관계법령 25(「농수산물 품질관리법」·「농수산물 유통 및 가격 안정에 관한 법률」·「농수산물의 원산지 표시에 관한 법률」) + 원예작물학 25 + 수확 후 품질관리론 25 + 농산물유통론 25, 단일 교시 100문항·120분(09:30~11:30, 객관식 4지택일형, 과목당 25문항·문제당 4점). ' + round + ' 1차(A형) 문제지와 최종정답 그대로. 합격 기준은 매 과목 100점 만점에 매 과목 40점 이상 + 전 과목 평균 60점 이상(농수산물 품질관리법 시행령 제38조제3항)이며 3개년 모두 공식 최종정답 기준입니다(복수·전원정답 없음). 2차 시험(단답형·서술형 주관식)은 수록하지 않았습니다.'; },
      meta: '<li>100문항</li><li>120분(단일 교시)</li><li>4과목</li><li>과목별 40점 · 평균 60점</li><li>객관식 4지택일형 1차</li>'
    },
    tga: {
      cls: 'tga',
      desc: function (round) { return '국사 25(배점 40%) + 관광자원해설 25 + 관광법규 25 + 관광학개론 25(각 배점 20%), 1교시 단일 시험 100문항·100분(09:30~11:10, 객관식 4지택일형, 과목당 25문항). ' + round + ' 1차 문제지와 최종정답 그대로. 외국어시험은 공인어학성적으로 대체되어 1차 시험과목에 포함되지 않습니다. 합격 기준은 매 과목 40점 이상 + 배점비율로 환산한 전 과목 점수 60점 이상이며 3개년 모두 공식 최종정답 기준입니다(2025년 제25회 관광학개론 80번 전원정답·97번 복수정답, 2024년 제24회 국사 2번·16번 복수정답, 관광학개론 83번 복수정답). 2차 면접시험은 수록하지 않았습니다.'; },
      meta: '<li>100문항</li><li>100분(단일 교시)</li><li>4과목</li><li>과목별 40점 · 배점 환산 60점</li><li>객관식 4지택일형 1차</li>'
    },
    yc2: {
      cls: 'yc2',
      desc: function (round) { return '청소년 상담의 이론과 실제·상담연구방법론의 기초·심리측정 평가의 활용·이상심리(1교시 100문항·100분) + 선택과목 2과목(2교시 50문항·50분, 진로상담·집단상담·가족상담·학업상담 중 택2). ' + round + ' 1차(A형) 문제지와 최종정답 그대로. 선택과목 4과목 모두 수록.'; },
      meta: '<li>150문항(선택과목 4과목 중 택2)</li><li>1교시 100분 · 2교시 50분</li><li>6과목</li><li>과목별 40점 · 평균 60점</li>'
    },
    yc3: {
      cls: 'yc3',
      desc: function (round) { return '발달심리·집단상담의 기초·심리측정 및 평가·상담이론(1교시 100문항·100분) + 학습이론(필수)·청소년이해론 또는 청소년수련활동론 택1(2교시 50문항·50분). ' + round + ' 1차(A형) 문제지와 최종정답 그대로. 선택과목 2과목 모두 수록.'; },
      meta: '<li>150문항(2교시 선택과목 2과목 중 택1)</li><li>1교시 100분 · 2교시 50분</li><li>6과목</li><li>과목별 40점 · 평균 60점</li>'
    }
  };

  function homeExamCard(kind) {
    var roundNo = String(S.round[kind] || (kind === 'sw' ? '24' : (kind === 'hm' ? '29' : (kind === 'cta' ? '63' : (kind === 'cpla' ? '35' : (kind === 'adm' ? '14' : ((kind === 'yc2' || kind === 'yc3') ? '25' : (kind === 'isa' ? '16' : (kind === 'log' ? '30' : (kind === 'gd' ? '28' : (kind === 'biz' ? '41' : (kind === 'dmg' ? '12' : (kind === 'fsm' ? '26' : (kind === 'cus' ? '43' : (kind === 'pat' ? '63' : (kind === 'agq' ? '23' : (kind === 'tga' ? '26' : '37')))))))))))))))));
    var examId = examIdOf(kind, roundNo);
    var meta = examMeta(examId);
    var info = HOME_INFO[kind] || HOME_INFO.realtor;
    var la = latestAttemptForKind(kind);
    var wc = wrongCountForKind(kind);
    var recent = la
      ? '<p class="recent"><span>최근 응시 <strong>' + esc(fmtDate(la.date)) + '</strong> · ' + esc(attemptRoundLabel(la)) + ' · ' + esc(la.label || (la.mode === 'exam' ? '실전' : '연습')) + '</span>' +
        '<span>' + Number(la.score).toFixed(1) + '점</span>' +
        (la.passed === true ? '<span class="pass">합격 기준 충족</span>' : (la.passed === false ? '<span class="fail">불합격 기준</span>' : '<span>연습 결과</span>')) +
        '</p>'
      : '<p class="recent"><span class="none">아직 응시 기록이 없습니다 · 첫 모의고사를 시작해 보세요</span></p>';
    var desc = info.desc(meta.round);
    var metaList = info.meta;
    return '<article class="exam-card ' + info.cls + '" data-kind="' + kind + '">' +
      '<h2>' + esc(meta.name) + ' <small>' + esc(meta.round) + ' · A형</small></h2>' +
      roundTabsHtml(kind, roundNo, 'set-round') +
      (kind === 'isa' ? isaFieldTabsHtml() : '') +
      (kind === 'gd' ? gdTrackTabsHtml() : '') +
      '<ul class="exam-meta">' + metaList + '</ul>' +
      '<p class="exam-desc">' + esc(desc) + '</p>' +
      (kind === 'gd' ? '<p class="exam-desc gd-answer-note">' + gdAnswerNoteHtml(roundNo) + '</p>' : '') +
      '<div class="card-actions">' +
        '<button class="btn primary" data-action="open-exam" data-exam="' + examId + '">실전 모의고사</button>' +
        '<button class="btn" data-action="open-exam" data-exam="' + examId + '">과목별 연습</button>' +
        '<a class="btn ghost small" href="#/wrong">오답노트' + (wc ? ' (' + wc + ')' : '') + '</a>' +
      '</div>' +
      recent +
    '</article>';
  }

  function mixSubjectButtons(kind, perSubject) {
    return KINDS[kind].subjects.map(function (s) {
      return '<button class="btn small" data-action="start-practice3y" data-kind="' + kind + '" data-subject="' + esc(s.name) + '">' + esc(s.name) + ' 3개년 연습 (' + perSubject + '문항)</button>';
    }).join('');
  }

  function mixHtml() {
    var rsub = mixSubjectButtons('realtor', 120);
    var r2sub = mixSubjectButtons('realtor2', 120);
    var asub = mixSubjectButtons('appraiser', 120);
    var swsub = mixSubjectButtons('sw', 75);
    var hmsub = mixSubjectButtons('hm', 120);
    var ctasub = mixSubjectButtons('cta', 120);
    var ctaEl = ctaElective();
    var cplasub = mixSubjectButtons('cpla', 120);
    var cplaEl = cplaElective();
    var admsub = mixSubjectButtons('adm', 75);
    var yc2sub = mixSubjectButtons('yc2', 75);
    var yc2El = yc2Electives();
    var yc3sub = mixSubjectButtons('yc3', 75);
    var yc3El = yc3Elective();
    var isasub = mixSubjectButtons('isa', 75);
    var isaEl = isaField();
    var logsub = mixSubjectButtons('log', 120);
    var gdsub = mixSubjectButtons('gd', 120);
    var bizsub = mixSubjectButtons('biz', 75);
    var dmgsub = mixSubjectButtons('dmg', 75);
    var fsmsub = mixSubjectButtons('fsm', 125);
    var cussub = mixSubjectButtons('cus', 120);
    var patsub = mixSubjectButtons('pat', 120);
    var agqsub = mixSubjectButtons('agq', 75);
    var tgasub = mixSubjectButtons('tga', 75);
    return '<section class="mix-card" aria-label="3개년 통합 연습">' +
      '<p class="mix-eyebrow">3개년 랜덤 모의고사 · 시험별 회차 랜덤 출제</p>' +
      '<h2>3개년 기출을 무작위로 섞은 랜덤 모의고사 · 과목별 3개년 연습</h2>' +
      '<p class="mix-desc">문항 번호별로 세 회차 중 하나를 무작위로 뽑아 실전처럼 풀어 보거나, 한 과목을 3개년치 통으로 이어서 연습할 수 있습니다. 세무사 1차·공인노무사 1차·청소년상담사 2·3급 랜덤 모의고사는 아래에서 고른 선택과목으로 출제됩니다.</p>' +
      '<div class="mix-grid">' +
        '<div class="mix-col"><h3>공인중개사 1차</h3>' +
          '<button class="btn primary" data-action="start-mixed" data-kind="realtor">3개년 랜덤 모의고사 · 80문항 · 100분</button>' +
          '<div class="mix-subjects">' + rsub + '</div>' +
        '</div>' +
        '<div class="mix-col"><h3>공인중개사 2차</h3>' +
          '<button class="btn primary" data-action="start-mixed" data-kind="realtor2">3개년 랜덤 모의고사 · 120문항 · 150분</button>' +
          '<div class="mix-subjects">' + r2sub + '</div>' +
        '</div>' +
        '<div class="mix-col"><h3>감정평가사 1차</h3>' +
          '<button class="btn primary" data-action="start-mixed" data-kind="appraiser">3개년 랜덤 모의고사 · 200문항 · 200분</button>' +
          '<div class="mix-subjects">' + asub + '</div>' +
        '</div>' +
        '<div class="mix-col"><h3>사회복지사 1급</h3>' +
          '<button class="btn primary" data-action="start-mixed" data-kind="sw">3개년 랜덤 모의고사 · 200문항 · 200분</button>' +
          '<div class="mix-subjects">' + swsub + '</div>' +
        '</div>' +
        '<div class="mix-col"><h3>주택관리사보 1차</h3>' +
          '<button class="btn primary" data-action="start-mixed" data-kind="hm">3개년 랜덤 모의고사 · 120문항 · 150분</button>' +
          '<div class="mix-subjects">' + hmsub + '</div>' +
        '</div>' +
        '<div class="mix-col"><h3>세무사 1차</h3>' +
          '<div class="cta-elective-row"><span class="small-note">2교시 선택법 과목 (택1)</span><div class="round-tabs" role="tablist" aria-label="세무사 1차 선택법 과목">' +
            KINDS.cta.electives.map(function (e) { return '<button type="button" role="tab" aria-selected="' + (e === ctaEl) + '" class="round-tab' + (e === ctaEl ? ' active' : '') + '" data-action="set-cta-elective" data-elective="' + e + '">' + e + '</button>'; }).join('') +
          '</div></div>' +
          '<button class="btn primary" data-action="start-mixed" data-kind="cta">3개년 랜덤 모의고사 · 160문항 · 160분 · ' + esc(ctaEl) + '</button>' +
          '<div class="mix-subjects">' + ctasub + '</div>' +
        '</div>' +
        '<div class="mix-col"><h3>공인노무사 1차</h3>' +
          '<div class="cta-elective-row"><span class="small-note">2교시 선택과목 (택1)</span><div class="round-tabs" role="tablist" aria-label="공인노무사 1차 선택과목">' +
            KINDS.cpla.electives.map(function (e) { return '<button type="button" role="tab" aria-selected="' + (e === cplaEl) + '" class="round-tab' + (e === cplaEl ? ' active' : '') + '" data-action="set-cpla-elective" data-elective="' + e + '">' + e + '</button>'; }).join('') +
          '</div></div>' +
          '<button class="btn primary" data-action="start-mixed" data-kind="cpla">3개년 랜덤 모의고사 · 200문항 · 200분 · ' + esc(cplaEl) + '</button>' +
          '<div class="mix-subjects">' + cplasub + '</div>' +
        '</div>' +
        '<div class="mix-col"><h3>행정사 1차</h3>' +
          '<button class="btn primary" data-action="start-mixed" data-kind="adm">3개년 랜덤 모의고사 · 75문항 · 75분</button>' +
          '<div class="mix-subjects">' + admsub + '</div>' +
        '</div>' +
        '<div class="mix-col"><h3>청소년상담사 2급</h3>' +
          '<div class="cta-elective-row"><span class="small-note">2교시 선택과목 (4과목 중 택2) — ' + esc(yc2El.join(' · ')) + '</span><div class="round-tabs" role="tablist" aria-label="청소년상담사 2급 선택과목">' +
            KINDS.yc2.electives.map(function (e) { var on = yc2El.indexOf(e) !== -1; return '<button type="button" role="tab" aria-selected="' + on + '" class="round-tab' + (on ? ' active' : '') + '" data-action="toggle-yc2-elective" data-elective="' + e + '">' + e + '</button>'; }).join('') +
          '</div></div>' +
          '<button class="btn primary" data-action="start-mixed" data-kind="yc2">3개년 랜덤 모의고사 · 150문항 · 150분 · ' + esc(yc2El.join('·')) + '</button>' +
          '<div class="mix-subjects">' + yc2sub + '</div>' +
        '</div>' +
        '<div class="mix-col"><h3>청소년상담사 3급</h3>' +
          '<div class="cta-elective-row"><span class="small-note">2교시 선택과목 (택1) — 학습이론 필수 + 선택 1과목</span><div class="round-tabs" role="tablist" aria-label="청소년상담사 3급 선택과목">' +
            KINDS.yc3.electives.map(function (e) { return '<button type="button" role="tab" aria-selected="' + (e === yc3El) + '" class="round-tab' + (e === yc3El ? ' active' : '') + '" data-action="set-yc3-elective" data-elective="' + e + '">' + e + '</button>'; }).join('') +
          '</div></div>' +
          '<button class="btn primary" data-action="start-mixed" data-kind="yc3">3개년 랜덤 모의고사 · 150문항 · 150분 · ' + esc(yc3El) + '</button>' +
          '<div class="mix-subjects">' + yc3sub + '</div>' +
        '</div>' +
        '<div class="mix-col"><h3>산업안전지도사 1차</h3>' +
          '<div class="cta-elective-row isa-field-row"><span class="small-note">응시 분야 (1차는 4개 분야 공통) — ' + esc(isaEl) + '</span><div class="round-tabs" role="tablist" aria-label="산업안전지도사 1차 응시 분야">' +
            KINDS.isa.fields.map(function (x) { return '<button type="button" role="tab" aria-selected="' + (x === isaEl) + '" class="round-tab' + (x === isaEl ? ' active' : '') + '" data-action="set-isa-field" data-field="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') +
          '</div></div>' +
          '<button class="btn primary" data-action="start-mixed" data-kind="isa">3개년 랜덤 모의고사 · 75문항 · 90분 · ' + esc(isaEl) + '</button>' +
          '<div class="mix-subjects">' + isasub + '</div>' +
        '</div>' +
        '<div class="mix-col"><h3>물류관리사</h3>' +
          '<button class="btn primary" data-action="start-mixed" data-kind="log">3개년 랜덤 모의고사 · 200문항 · 200분</button>' +
          '<div class="mix-subjects">' + logsub + '</div>' +
        '</div>' +
        '<div class="mix-col"><h3>경비지도사 1차</h3>' +
          '<div class="cta-elective-row gd-track-row"><span class="small-note">응시 종목 (1차는 일반·기계 공통) — ' + esc(gdTrack()) + '</span><div class="round-tabs" role="tablist" aria-label="경비지도사 1차 응시 종목">' +
            KINDS.gd.tracks.map(function (x) { return '<button type="button" role="tab" aria-selected="' + (x === gdTrack()) + '" class="round-tab' + (x === gdTrack() ? ' active' : '') + '" data-action="set-gd-track" data-track="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') +
          '</div></div>' +
          '<button class="btn primary" data-action="start-mixed" data-kind="gd">3개년 랜덤 모의고사 · 80문항 · 80분 · ' + esc(gdTrack()) + '</button>' +
          '<div class="mix-subjects">' + gdsub + '</div>' +
        '</div>' +
        '<div class="mix-col"><h3>경영지도사 1차</h3>' +
          '<button class="btn primary" data-action="start-mixed" data-kind="biz">3개년 랜덤 모의고사 · 125문항 · 125분</button>' +
          '<div class="mix-subjects">' + bizsub + '</div>' +
        '</div>' +
        '<div class="mix-col"><h3>손해평가사 1차</h3>' +
          '<button class="btn primary" data-action="start-mixed" data-kind="dmg">3개년 랜덤 모의고사 · 75문항 · 90분</button>' +
          '<div class="mix-subjects">' + dmgsub + '</div>' +
        '</div>' +
        '<div class="mix-col"><h3>소방시설관리사 1차</h3>' +
          '<button class="btn primary" data-action="start-mixed" data-kind="fsm">3개년 랜덤 모의고사 · 125문항 · 125분</button>' +
          '<div class="mix-subjects">' + fsmsub + '</div>' +
        '</div>' +
        '<div class="mix-col"><h3>관세사 1차</h3>' +
          '<button class="btn primary" data-action="start-mixed" data-kind="cus">3개년 랜덤 모의고사 · 160문항 · 160분</button>' +
          '<div class="mix-subjects">' + cussub + '</div>' +
        '</div>' +
        '<div class="mix-col"><h3>변리사 1차</h3>' +
          '<button class="btn primary" data-action="start-mixed" data-kind="pat">3개년 랜덤 모의고사 · 120문항 · 200분</button>' +
          '<div class="mix-subjects">' + patsub + '</div>' +
        '</div>' +
        '<div class="mix-col"><h3>농산물품질관리사 1차</h3>' +
          '<button class="btn primary" data-action="start-mixed" data-kind="agq">3개년 랜덤 모의고사 · 100문항 · 120분</button>' +
          '<div class="mix-subjects">' + agqsub + '</div>' +
        '</div>' +
        '<div class="mix-col"><h3>관광통역안내사 1차</h3>' +
          '<button class="btn primary" data-action="start-mixed" data-kind="tga">3개년 랜덤 모의고사 · 100문항 · 100분</button>' +
          '<div class="mix-subjects">' + tgasub + '</div>' +
        '</div>' +
      '</div>' +
    '</section>';
  }

  function homeHtml() {
    var w = getWrong();
    var totalWrong = Object.keys(w).length;
    var cards = ['realtor', 'realtor2', 'appraiser', 'sw', 'hm', 'cta', 'cpla', 'adm', 'yc2', 'yc3', 'isa', 'log', 'gd', 'biz', 'dmg', 'fsm', 'cus', 'pat', 'agq', 'tga'].map(homeExamCard).join('');

    return '<section class="hero">' +
      '<span class="eyebrow">무료 기출 CBT · 3개년(2024~2026) 공식 기출</span>' +
      '<h1>국가자격 기출 CBT 20종을<br>실전처럼 풀고, 과락까지 바로 확인</h1>' +
      '<p>한국산업인력공단 Q-Net에 공개된 최근 3개년(2024~2026) 공식 기출문제와 최종정답을 그대로 옮겼습니다. 회차를 고르고 실전처럼 풀어 보세요.</p>' +
      '<details class="hero-more"><summary>수록 시험·회차 전체 보기</summary>' +
      '<p>한국산업인력공단 Q-Net에 공개된 <strong>2026년 제37회 · 2025년 제36회 · 2024년 제35회</strong> 공인중개사 1차·2차·감정평가사 1차, <strong>2026년 제24회 · 2025년 제23회 · 2024년 제22회</strong> 사회복지사 1급, <strong>2026년 제29회 · 2025년 제28회 · 2024년 제27회</strong> 주택관리사보 1차, <strong>2026년 제63회 · 2025년 제62회 · 2024년 제61회</strong> 세무사 1차, <strong>2026년 제35회 · 2025년 제34회 · 2024년 제33회</strong> 공인노무사 1차, <strong>2026년 제14회 · 2025년 제13회 · 2024년 제12회</strong> 행정사 1차, <strong>2026년 제25회 · 2025년 제24회 · 2024년 제23회</strong> 청소년상담사 2급·3급, <strong>2026년 제16회 · 2025년 제15회 · 2024년 제14회</strong> 산업안전지도사 1차(4개 분야 공통), <strong>2026년 제30회 · 2025년 제29회 · 2024년 제28회</strong> 물류관리사, <strong>2026년 제28회 · 2025년 제27회 · 2024년 제26회</strong> 경비지도사 1차(일반경비지도사·기계경비지도사 공통), <strong>2026년 제41회 · 2025년 제40회 · 2024년 제39회</strong> 경영지도사 1차(5과목 공통), <strong>2026년 제12회 · 2025년 제11회 · 2024년 제10회</strong> 손해평가사 1차(상법(보험편)·농어업재해보험법령·재배학 및 원예작물학) 기출문제와 정답을 그대로 옮겼습니다. 경영지도사 1차 3개년은 모두 공식 최종정답 기준입니다(제40회 조사방법론 106번은 복수정답). 손해평가사 1차 3개년도 모두 공식 최종정답 기준입니다(제12회 농어업재해보험법령 35번은 전원정답, 제10회 재배학 및 원예작물학 69번은 복수정답). <strong>2026년 제26회 · 2025년 제25회 · 2024년 제24회</strong> 소방시설관리사 1차(소방안전관리론 및 화재역학·소방수리학, 약제화학 및 소방전기·소방관련법령·위험물의 성질ㆍ상태 및 시설기준·소방시설의 구조원리) 기출문제와 정답도 그대로 옮겼습니다. 소방시설관리사 1차 3개년도 모두 공식 최종정답 기준입니다(제26회 소방안전관리론 및 화재역학 7번은 전원정답). <strong>2026년 제43회 · 2025년 제42회 · 2024년 제41회</strong> 관세사 1차(관세법개론·무역영어·내국소비세법·회계학, 1·2교시 160문항·160분) 기출문제와 정답도 그대로 옮겼습니다. 관세사 1차 3개년도 모두 공식 최종정답 기준입니다(제41회 회계학 45번은 전원정답). <strong>2026년 제63회 · 2025년 제62회 · 2024년 제61회</strong> 변리사 1차(산업재산권법·민법개론·자연과학개론, 1·2·3교시 120문항·200분) 기출문제와 정답도 그대로 옮겼습니다. 변리사 1차 3개년도 모두 공식 최종정답 기준입니다(제63회 산업재산권법 12번, 제62회 산업재산권법 35번·자연과학개론 37번, 제61회 산업재산권법 23번은 복수정답, 제62회는 2026-11-10 재게시된 최종정답 기준). <strong>2026년 제23회(2026-04-04 시행) · 2025년 제22회(2025-04-05 시행) · 2024년 제21회(2024-04-06 시행)</strong> 농산물품질관리사 1차(관계법령·원예작물학·수확 후 품질관리론·농산물유통론, 1교시 100문항·120분·객관식 4지택일형) 기출문제와 정답도 그대로 옮겼습니다. 농산물품질관리사 1차 3개년도 모두 공식 최종정답 기준입니다(복수·전원정답 없음). <strong>2026년 제26회(2026-09-05 시행) · 2025년 제25회(2025-09-06 시행) · 2024년 제24회(2024-09-07 시행)</strong> 관광통역안내사 1차(국사·관광자원해설·관광법규·관광학개론 각 25문항, 1교시 100문항·100분·객관식 4지택일형, 국사 40%·나머지 각 20% 배점) 기출문제와 정답도 그대로 옮겼습니다. 관광통역안내사 1차 3개년도 모두 공식 최종정답 기준입니다(2025년 제25회 관광학개론 80번 전원정답·97번 복수정답, 2024년 제24회 국사 2번·16번 복수정답, 관광학개론 83번 복수정답). 경비지도사 1차는 2024·2025 회차 공식 최종정답, 2026년 제28회는 공식 가답안 기준입니다(최종정답 2026-12-31 발표 예정, 발표 후 대조·갱신). 회차를 골라 실전 타이머, OMR 번호 이동, 미풀이 표시, 과락·합격 판정, 오답노트까지 모두 브라우저에서 무료로.</p>' +
      '</details>' +
      '<div class="hero-points"><span>3개년 8,430문항</span><span>회원가입·로그인 없음</span><span>서버 저장 없음 (기록은 내 브라우저에만)</span><span>광고 없음</span><span>해설 없는 공식 정답 기준</span></div>' +
    '</section>' +
    '<div class="exam-grid">' + cards + '</div>' +
    mixHtml() +
    '<section class="note-card">' +
      '<h3>채점 방식 안내</h3>' +
      '<ul>' +
        '<li><strong>합격 기준</strong> — 매 과목 100점 만점에 과목별 40점 이상, 전 과목 평균 60점 이상(공식 기준과 동일). 한 과목이라도 40점 미만이면 평균과 무관하게 불합격입니다.</li>' +
        '<li><strong>공인중개사 2차</strong> — 1교시(공인중개사법령 및 중개실무 40 + 부동산공법 40, 100분)와 2교시(부동산공시법령 및 부동산세법 40, 50분)로 진행합니다. 1교시·2교시만 따로 응시하면 그 교시 과목 평균으로 미리 봅니다. 교시별 응시도 합격 기준은 과목별 40점 이상입니다.</li>' +
        '<li><strong>감정평가사 1차</strong> — 공식 시험은 5과목 전체 평균으로 판정합니다. 1교시·2교시만 따로 응시하면 그 교시 과목 평균으로 미리 봅니다.</li>' +
        '<li><strong>사회복지사 1급</strong> — 8개 영역 25문항씩 200문항(문항당 1점, 총 200점)이며 1교시 50문항·50분, 2교시 75문항·75분, 3교시 75문항·75분입니다. 실제 합격 기준은 <strong>매 과목(교시) 40% 이상 + 전 과목 총점 60% 이상(200점 중 120점 이상)</strong>으로, 과락은 8개 영역이 아닌 3개 과목(교시: 사회복지기초 50점 · 사회복지실천 75점 · 사회복지정책과 제도 75점) 단위로 적용됩니다. 이 페이지도 교시 단위로 합격·과락을 판정합니다.</li>' +
        '<li><strong>주택관리사보 1차</strong> — 회계원리 40 + 공동주택시설개론 40(1교시 80문항·100분), 민법 40(2교시 40문항·50분)으로 총 120문항·150분이며 과목당 40문항·문제당 2.5점(과목당 100점)입니다. 실제 합격 기준은 <strong>모든 과목 40점 이상 + 전 과목 평균 60점 이상</strong>이고, 이 페이지도 과목별 40점 과락과 3과목 평균 60점으로 판정합니다. 교시별로 따로 응시하면 그 교시 과목 평균으로 미리 봅니다.</li>' +
        '<li><strong>세무사 1차</strong> — 1교시 재정학 40 + 세법학개론 40(80문항·80분), 2교시 회계학개론 40 + 선택법 40(80문항·80분)으로 총 160문항·160분이며 과목당 40문항·문제당 2.5점(과목당 100점)입니다. 선택법은 상법(회사편)·민법(총칙)·행정소송법(민사소송법 준용규정 포함) 중 1과목을 골라 응시하며, 이 페이지는 3개 선택과목을 모두 수록하고 시험 시작 전에 고르게 합니다. 실제 합격 기준은 <strong>모든 과목 40점 이상 + 전 과목 평균 60점 이상</strong>(세무사법 시행령 제8조제1항)이고, 이 페이지도 과목별 40점 과락과 4과목 평균 60점으로 판정합니다. 교시별로 따로 응시하면 그 교시 과목 평균으로 미리 봅니다.</li>' +
        '<li><strong>공인노무사 1차</strong> — 2024년 제33회부터 과목당 40문항으로 개편되어 1교시 노동법(1) 40 + 노동법(2) 40(80문항·80분), 2교시 민법 40 + 사회보험법 40 + 선택과목 40(120문항·120분, 경제학원론·경영학개론 중 택1)으로 총 200문항·200분입니다(과목당 100점, 영어는 공인어학성적으로 대체). 이 페이지는 선택과목 2과목을 모두 수록하고 시험 시작 전에 고르게 하며, 실제 합격 기준은 <strong>모든 과목 40점 이상 + 전 과목 평균 60점 이상</strong>(공인노무사법 시행령 제12조)으로 과목별 40점 과락과 5과목 평균 60점으로 판정합니다. 교시별로 따로 응시하면 그 교시 과목 평균으로 미리 봅니다.</li>' +
        '<li><strong>행정사 1차</strong> — 민법(총칙) 25 + 행정법 25 + 행정학개론(지방자치행정 포함) 25로 총 75문항·75분(단일 교시), 과목당 25문항·문제당 4점(과목당 100점)입니다. 실제 합격 기준은 <strong>모든 과목 40점 이상 + 전 과목 평균 60점 이상</strong>이고, 이 페이지도 과목별 40점 과락과 3과목 평균 60점으로 판정합니다. 1차 시험은 일반행정사·외국어번역행정사·해사행정사 공통 문제지(A형)입니다.</li>' +
        '<li><strong>청소년상담사 2급</strong> — 2026년 제25회부터 과목당 25문항·문제당 4점(과목당 100점)이며, 1교시 필수 4과목(청소년 상담의 이론과 실제·상담연구방법론의 기초·심리측정 평가의 활용·이상심리) 100문항·100분, 2교시 선택 2과목(진로상담·집단상담·가족상담·학업상담 중 응시자가 택2) 50문항·50분으로 총 150문항·150분입니다. 이 페이지는 선택과목 4과목을 모두 수록하고 시험 시작 전에 2과목을 고르게 합니다. 합격 기준은 <strong>매 과목 40점 이상 + 전 과목 평균 60점 이상</strong>입니다.</li>' +
        '<li><strong>청소년상담사 3급</strong> — 1교시 필수 4과목(발달심리·집단상담의 기초·심리측정 및 평가·상담이론) 100문항·100분, 2교시 학습이론(필수) 25문항 + 청소년이해론 또는 청소년수련활동론 택1 25문항으로 50문항·50분, 총 150문항·150분입니다. 이 페이지는 선택과목 2과목을 모두 수록하고 시험 시작 전에 고르게 합니다. 합격 기준은 <strong>매 과목 40점 이상 + 전 과목 평균 60점 이상</strong>입니다.</li>' +
        '<li><strong>산업안전지도사 1차</strong> — 산업안전보건법령(공통필수Ⅰ) 25 + 산업안전일반(공통필수Ⅱ) 25 + 기업진단ㆍ지도(공통필수Ⅲ) 25로 총 75문항·90분(단일 교시, 09:30~11:00), 과목당 25문항·문제당 4점(과목당 100점)입니다. <strong>1차 시험은 건설안전·기계안전·전기안전·화공안전 4개 분야 공통 단일 문제지</strong>이며(공식 최종정답표도 4개 분야 공통 1교시 A형), 분야별 전공(건설안전공학·기계안전공학·전기안전공학·화공안전공학)은 2차 논술·단답 시험입니다. 이 페이지의 응시 분야 선택은 학습 표시용이며 1차 문항은 분야와 무관하게 동일합니다. 실제 합격 기준은 <strong>모든 과목 40점 이상 + 전 과목 평균 60점 이상</strong>이고, 이 페이지도 과목별 40점 과락과 3과목 평균 60점으로 판정합니다.</li>' +
        '<li><strong>물류관리사</strong> — 1교시 물류관리론 40 + 화물운송론 40 + 국제물류론 40(120문항·120분, 09:30~11:30), 2교시 보관하역론 40 + 물류관련법규 40(80문항·80분, 12:00~13:20)으로 총 200문항·200분이며 과목당 40문항·문제당 2.5점(과목당 100점)입니다. 실제 합격 기준은 <strong>모든 과목 40점 이상 + 전 과목 평균 60점 이상</strong>(물류정책기본법 시행령 제41조)이고, 이 페이지도 과목별 40점 과락과 5과목 평균 60점으로 판정합니다. 교시별로 따로 응시하면 그 교시 과목 평균으로 미리 봅니다.</li>' +
        '<li><strong>경비지도사 1차</strong> — 법학개론 40 + 민간경비론 40으로 총 80문항·80분(09:30~10:50, 단일 교시, 4지택일형), 과목당 40문항·문제당 2.5점(과목당 100점)입니다. <strong>1차 시험은 일반경비지도사·기계경비지도사 공통 단일 문제지</strong>이며(2차 선택과목에서 갈림 — 일반: 소방학·범죄학·경호학 / 기계: 기계경비개론·기계경비기획 및 설계), 이 페이지의 응시 종목 선택은 학습 표시용입니다. 실제 합격 기준은 <strong>모든 과목 40점 이상 + 전 과목 평균 60점 이상</strong>(경비업법 시행령 별표 2)이고, 이 페이지도 과목별 40점 과락과 2과목 평균 60점으로 판정합니다. <strong>2025년 제27회·2024년 제26회는 공식 최종정답 기준, 2026년 제28회는 공식 가답안 기준</strong>이며 최종정답은 2026-12-31 발표 예정입니다(발표 후 대조·갱신). 1차 3개년에는 복수·전원정답이 없습니다.</li>' +
        '<li><strong>경영지도사 1차</strong> — 1교시 단일 시험으로 <strong>중소기업관계법령 25 + 회계학개론 25 + 경영학 25 + 기업진단론 25 + 조사방법론 25</strong>, 총 125문항·125분(09:30~11:35, 5지택일형)이며 과목당 25문항·문제당 4점(과목당 100점)입니다. 영어는 공인어학성적(G-TELP 레벨2 65점, TOEIC 700점 등)으로 대체되어 1차 시험과목에 포함되지 않습니다. 1차 문제지는 <strong>인적자원관리·재무관리·생산관리·마케팅 4개 분야 공통</strong>이며(분야는 2차 논술·약술 시험에서 갈림), 실제 합격 기준은 <strong>매 과목 40점 이상 + 전 과목 평균 60점 이상</strong>(경영지도사 및 기술지도사에 관한 법률 시행령 제3조제4항)이고, 이 페이지도 과목별 40점 과락과 5과목 평균 60점으로 판정합니다. <strong>2026년 제41회·2025년 제40회·2024년 제39회 모두 공식 최종정답(Q-Net) 기준</strong>이며, 제40회 조사방법론 106번은 공식 최종정답표에서 <strong>복수정답(③, ④)</strong>으로 처리되어 있습니다. 2024년 제39회 1차는 Q-Net에 1교시 문제지(제1차 시험 문제지 1교시)로만 공개되어 있습니다.</li>' +
        '<li><strong>소방시설관리사 1차</strong> — 소방안전관리론 및 화재역학 25 + 소방수리학·약제화학 및 소방전기 25 + 소방관련법령 25 + 위험물의 성질·상태 및 시설기준 25 + 소방시설의 구조원리 25로 총 125문항·125분(09:30~11:35, 단일 교시, 객관식 4지택일형)이며 과목당 25문항·문제당 4점(과목당 100점)입니다. 실제 합격 기준은 <strong>매 과목 100점 만점에 매 과목 40점 이상 + 전 과목 평균 60점 이상</strong>(소방시설 설치 및 관리에 관한 법률 시행령 제44조)이고, 이 페이지도 과목별 40점 과락과 5과목 평균 60점으로 판정합니다. <strong>2026년 제26회·2025년 제25회·2024년 제24회 모두 공식 최종정답(Q-Net) 기준</strong>이며, 제26회 소방안전관리론 및 화재역학 7번은 <strong>전원정답(①②③④)</strong>으로 처리되어 있습니다. 2027년 시험부터 1차가 4과목 체제로 개편 예정이나, 이 페이지는 2026년까지의 5과목 체제 기출을 그대로 수록합니다. 2차 시험(논술형)은 수록하지 않았습니다.</li>' +
        '<li><strong>관세사 1차</strong> — 1교시 관세법개론 40 + 무역영어 40(80문항·80분, 09:30~10:50), 2교시 내국소비세법 40 + 회계학 40(80문항·80분, 11:20~12:40)으로 총 160문항·160분(객관식 5지택일형, 과목당 40문항·문제당 2.5점, 과목당 100점)입니다. 실제 합격 기준은 <strong>매 과목 100점을 만점으로 하여 매 과목 40점 이상 + 전 과목 평균 60점 이상</strong>(관세사법 시행령 제13조제1항)이고, 이 페이지도 과목별 40점 과락과 4과목 평균 60점으로 판정합니다. <strong>2026년 제43회·2025년 제42회·2024년 제41회 모두 공식 최종정답(Q-Net) 기준</strong>이며, 제41회 회계학 45번은 <strong>전원정답(①~⑤)</strong>으로 처리되어 있습니다. 2차 시험(논술형 4과목)은 수록하지 않았습니다.</li>' +
        '<li><strong>변리사 1차</strong> — 1교시 산업재산권법 40(70분, 09:30~10:40) + 2교시 민법개론 40(친족편·상속편 제외, 70분, 11:10~12:20) + 3교시 자연과학개론 40(60분, 13:40~14:40)으로 총 120문항·200분(객관식 5지택일형, 과목당 40문항·문제당 2.5점·과목당 100점)입니다. 영어는 공인어학성적(토익 775점 등)으로 대체되며 1차 시험과목에 포함되지 않습니다. 공식 합격 기준은 <strong>영어 기준점수 이상 + 과목당 100점 만점에 각 과목 40점 이상 + 전 과목 평균 60점 이상</strong>(변리사법 시행령 제4조)을 받은 사람 중에서 <strong>전 과목 총점이 높은 사람 순으로 합격자 결정(상대평가)</strong>이며(2026년 제63회 1차 선발예정인원은 최소합격인원의 3배수), 이 페이지는 먼저 과목별 40점 과락과 3과목 평균 60점 기준 충족 여부를 판정합니다. <strong>2026년 제63회·2025년 제62회·2024년 제61회 모두 공식 최종정답(Q-Net) 기준</strong>이며, 제63회 산업재산권법 12번(④·⑤), 제62회 산업재산권법 35번(②·④)과 자연과학개론 37번(②·④), 제61회 산업재산권법 23번(①·③)은 <strong>복수정답</strong>으로 처리되어 있습니다. 2025년 제62회는 2026-11-10 재게시된 최종정답(민법개론 38번 ① 확인, 자연과학개론 37번 ②·④)을 기준으로 합니다. 2차 시험(논술형)은 수록하지 않았습니다.</li>' +
        '<li><strong>농산물품질관리사 1차</strong> — 1교시 단일 시험(09:30~11:30, 120분)으로 <strong>관계법령 25 + 원예작물학 25 + 수확 후 품질관리론 25 + 농산물유통론 25</strong>, 총 100문항(객관식 4지택일형, 과목당 25문항·문제당 4점·과목당 100점)입니다. 관계법령은 「농수산물 품질관리법」·「농수산물 유통 및 가격안정에 관한 법률」·「농수산물의 원산지 표시에 관한 법률」을 포함합니다. 실제 합격 기준은 <strong>매 과목 100점 만점에 매 과목 40점 이상 + 전 과목 평균 60점 이상</strong>(농수산물 품질관리법 시행령 제38조제3항)이고, 이 페이지도 과목별 40점 과락과 4과목 평균 60점으로 판정합니다. <strong>2026년 제23회(2026-04-04 시행)·2025년 제22회(2025-04-05 시행)·2024년 제21회(2024-04-06 시행) 모두 공식 최종정답(Q-Net) 기준</strong>이며 복수·전원정답은 없습니다. 2차 시험(단답형·서술형 주관식)은 수록하지 않았습니다.</li>' +
        '<li><strong>관광통역안내사 1차</strong> — 1교시 단일 시험(09:30~11:10, 100분)으로 <strong>국사 25(배점 40%) + 관광자원해설 25 + 관광법규 25 + 관광학개론 25(각 배점 20%)</strong>, 총 100문항(객관식 4지택일형, 과목당 25문항)입니다. 외국어시험은 공인어학성적으로 대체되어 1차 시험과목에 포함되지 않습니다. 공식 합격 기준은 <strong>매 과목 4할(40점) 이상 + 전 과목 점수를 과목별 배점비율로 환산하여 6할(60점) 이상</strong>(관광진흥법 시행규칙 제46조제1항 및 별표 14)이고, 이 페이지도 과목별 40점 과락과 국사 40%·나머지 각 20% 배점비율로 환산한 전 과목 점수 60점으로 판정합니다. <strong>2026년 제26회(2026-09-05 시행)·2025년 제25회(2025-09-06 시행)·2024년 제24회(2024-09-07 시행) 모두 공식 최종정답(Q-Net) 기준</strong>이며, 2025년 제25회 관광학개론 80번은 전원정답(①②③④), 97번은 복수정답(②·③·④), 2024년 제24회 국사 2번·16번은 복수정답(②·③), 관광학개론 83번은 복수정답(①·②·③)으로 처리되어 있습니다. 2차 시험(면접)은 수록하지 않았습니다.</li>' +
        '<li><strong>손해평가사 1차</strong> — 「상법」 보험편 25 + 농어업재해보험법령 25 + 농학개론 중 재배학 및 원예작물학 25로 총 75문항·90분(09:30~11:00, 단일 교시, 객관식 4지택일형)이며 과목당 25문항·문제당 4점(과목당 100점)입니다. 실제 합격 기준은 <strong>매 과목 100점 만점에 매 과목 40점 이상 + 전 과목 평균 60점 이상</strong>(농어업재해보험법 시행령 제12조의6)이고, 이 페이지도 과목별 40점 과락과 3과목 평균 60점으로 판정합니다. <strong>2026년 제12회·2025년 제11회·2024년 제10회 모두 공식 최종정답(Q-Net) 기준</strong>이며, 제12회 농어업재해보험법령 35번은 <strong>전원정답(①②③④)</strong>, 제10회 재배학 및 원예작물학 69번은 <strong>복수정답(②, ④)</strong>으로 처리되어 있습니다. 2차 시험(농작물재해보험 및 가축재해보험의 이론과 실무·손해평가의 이론과 실무)은 단답형·서술형 주관식이라 수록하지 않았습니다.</li>' +
        '<li><strong>복수정답·전원정답</strong> — 공식 최종정답표에서 복수정답·전원정답으로 처리된 문항은 그대로 반영하고 문항에 배지를 표시합니다. (36회 감정평가사 경제학원론 50·69번 = 전원정답, 부동산학원론 82·83번 = 복수정답 / 35회 공인중개사 민법 67번 · 감정평가사 회계학 61·69번 = 전원정답 / 37회 감정평가사 경제학원론 52번 = 전원정답 / 22회 사회복지사 1급 사회복지정책론 19번 = 전원정답 / 세무사 1차 63회 재정학 14번·상법 71번 = 복수정답, 세법학개론 53번 = 전원정답 / 62회 세법학개론 64번 = 전원정답, 행정소송법 72번 = 복수정답 / 61회 재정학 40번·상법 65번 = 전원정답 / 공인노무사 1차 34회 민법 26번·33회 노동법(2) 43번 = 복수정답 / 청소년상담사 25회 2급 심리측정 평가의 활용 74번 = 전원정답, 3급 발달심리 4·23번 = 복수정답 / 24회 3급 발달심리 21번 = 복수정답 / 주택관리사보 1차 29·28·27회·공인중개사 2차·사회복지사 1급 24·23회·공인노무사 1차 35회·행정사 1차 14·13회·청소년상담사 2급 24·23회·3급 23회·청소년상담사 25회 3급·24회 2급은 공식 정답표상 복수·전원정답 없음 / 행정사 1차 12회 행정법 26번·행정학개론 58번 = 전원정답 / 산업안전지도사 1차 15회 산업안전일반 46번·기업진단ㆍ지도 67·68번 = 복수정답, 기업진단ㆍ지도 66번 = 전원정답 / 14회 기업진단ㆍ지도 60번 = 복수정답, 74번 = 전원정답 / 16회는 복수·전원정답 없음 / 물류관리사 29회 2교시 보관하역론 40번 = 복수정답, 28회 2교시 물류관련법규 75번 = 전원정답, 30회는 복수·전원정답 없음 / 경비지도사 1차 28·27·26회는 복수·전원정답 없음 / 경영지도사 1차 40회 조사방법론 106번 = 복수정답, 41회·39회는 복수·전원정답 없음 / 손해평가사 1차 12회 농어업재해보험법령 35번 = 전원정답, 10회 재배학 및 원예작물학 69번 = 복수정답, 11회는 복수·전원정답 없음 / 소방시설관리사 1차 26회 소방안전관리론 및 화재역학 7번 = 전원정답, 25회·24회는 복수·전원정답 없음 / 관세사 1차 41회 회계학 45번 = 전원정답, 43회·42회는 복수·전원정답 없음 / 변리사 1차 63회 산업재산권법 12번·62회 산업재산권법 35번·62회 자연과학개론 37번·61회 산업재산권법 23번 = 복수정답 / 농산물품질관리사 1차 23회·22회·21회는 복수·전원정답 없음 / 관광통역안내사 1차 26회는 복수·전원정답 없음, 25회 관광학개론 80번 = 전원정답, 97번 = 복수정답, 24회 국사 2번·16번 = 복수정답, 관광학개론 83번 = 복수정답)</li>' +
        '<li><strong>오답노트</strong> — 틀린 문항은 이 브라우저에 자동 저장됩니다. 회차·과목·번호(예: 36회 42번, 24회 27번, 29회 1교시 12번, 63회 2교시 41번, 25회 2교시 1번)로 표시되며, 틀린 문제만 다시 풀고 맞히면 오답노트에서 제거할 수 있습니다.</li>' +
        '<li><strong>회차 선택</strong> — 시험 카드 위의 회차 버튼(공인중개사·감정평가사 2026 제37회 · 2025 제36회 · 2024 제35회 / 사회복지사 1급 2026 제24회 · 2025 제23회 · 2024 제22회 / 주택관리사보 1차 2026 제29회 · 2025 제28회 · 2024 제27회 / 세무사 1차 2026 제63회 · 2025 제62회 · 2024 제61회 / 공인노무사 1차 2026 제35회 · 2025 제34회 · 2024 제33회 / 행정사 1차 2026 제14회 · 2025 제13회 · 2024 제12회 / 청소년상담사 2·3급 2026 제25회 · 2025 제24회 · 2024 제23회 / 산업안전지도사 1차 2026 제16회 · 2025 제15회 · 2024 제14회 / 물류관리사 2026 제30회 · 2025 제29회 · 2024 제28회 / 경비지도사 1차 2026 제28회 · 2025 제27회 · 2024 제26회 / 경영지도사 1차 2026 제41회 · 2025 제40회 · 2024 제39회 / 손해평가사 1차 2026 제12회 · 2025 제11회 · 2024 제10회 / 소방시설관리사 1차 2026 제26회 · 2025 제25회 · 2024 제24회 / 관세사 1차 2026 제43회 · 2025 제42회 · 2024 제41회 / 변리사 1차 2026 제63회 · 2025 제62회 · 2024 제61회 / 농산물품질관리사 1차 2026 제23회 · 2025 제22회 · 2024 제21회 / 관광통역안내사 1차 2026 제26회 · 2025 제25회 · 2024 제24회)으로 회차를 바꿔 실전 모의고사·과목별 연습을 시작합니다. 회차별 데이터는 필요할 때만 불러옵니다.</li>' +
      '</ul>' +
    '</section>' +
    (totalWrong ? '<p class="center mt-16"><a class="btn gold" href="#/wrong">오답노트 ' + totalWrong + '문항 다시 풀기</a></p>' : '');
  }

  /* =========================================================
     EXAM CHOOSER
     ========================================================= */
  function chooserHtml(examId) {
    var meta = examMeta(examId);
    if (!meta) return homeHtml();
    var kind = meta.kind;
    var headLine = kind === 'realtor' ? '80문항 · 100분 · 부동산학개론 40 + 민법 및 민사특별법 40'
      : kind === 'realtor2' ? '120문항 · 1교시 100분(80문항) + 2교시 50분(40문항) · 3과목'
      : kind === 'sw' ? '200문항 · 1교시 50분(50문항) + 2교시 75분(75문항) + 3교시 75분(75문항) · 8과목(영역)'
      : kind === 'hm' ? '120문항 · 1교시 100분(80문항) + 2교시 50분(40문항) · 3과목'
      : kind === 'cta' ? '160문항(선택법 3과목 중 택1) · 1교시 80분(80문항) + 2교시 80분(80문항) · 4과목'
      : kind === 'cpla' ? '200문항(선택과목 2과목 중 택1) · 1교시 80분(80문항) + 2교시 120분(120문항) · 5과목'
      : kind === 'adm' ? '75문항 · 75분(단일 교시) · 민법(총칙) 25 + 행정법 25 + 행정학개론 25'
      : kind === 'yc2' ? '150문항(선택과목 4과목 중 택2) · 1교시 100분(100문항) + 2교시 50분(50문항) · 6과목'
      : kind === 'yc3' ? '150문항(2교시 선택과목 2과목 중 택1) · 1교시 100분(100문항) + 2교시 50분(50문항) · 6과목'
      : kind === 'isa' ? '75문항 · 90분(단일 교시) · 산업안전보건법령 25 + 산업안전일반 25 + 기업진단ㆍ지도 25 · 4개 분야 공통'
      : kind === 'log' ? '200문항 · 1교시 120분(120문항) + 2교시 80분(80문항) · 물류관리론·화물운송론·국제물류론·보관하역론·물류관련법규 각 40문항'
      : kind === 'gd' ? '80문항 · 80분(단일 교시) · 법학개론 40 + 민간경비론 40 · 일반경비지도사·기계경비지도사 공통'
      : kind === 'biz' ? '125문항 · 125분(단일 교시, 09:30~11:35) · 중소기업관계법령 25 + 회계학개론 25 + 경영학 25 + 기업진단론 25 + 조사방법론 25 · 4개 분야 공통'
      : kind === 'dmg' ? '75문항 · 90분(단일 교시, 09:30~11:00) · 상법(보험편) 25 + 농어업재해보험법령 25 + 재배학 및 원예작물학 25 · 4지택일형'
      : kind === 'fsm' ? '125문항 · 125분(단일 교시, 09:30~11:35) · 소방안전관리론 및 화재역학 25 + 소방수리학·약제화학 및 소방전기 25 + 소방관련법령 25 + 위험물의 성질ㆍ상태 및 시설기준 25 + 소방시설의 구조원리 25 · 4지택일형'
      : kind === 'cus' ? '160문항 · 1교시 80분(80문항) + 2교시 80분(80문항) · 관세법개론·무역영어·내국소비세법·회계학 각 40문항 · 5지택일형'
      : kind === 'pat' ? '120문항 · 1교시 70분(40문항) + 2교시 70분(40문항) + 3교시 60분(40문항) · 산업재산권법·민법개론·자연과학개론 각 40문항 · 5지택일형'
      : kind === 'agq' ? '100문항 · 120분(단일 교시, 09:30~11:30) · 관계법령 25 + 원예작물학 25 + 수확 후 품질관리론 25 + 농산물유통론 25 · 4지택일형'
      : kind === 'tga' ? '100문항 · 100분(단일 교시, 09:30~11:10) · 국사 25 + 관광자원해설 25 + 관광법규 25 + 관광학개론 25 · 4지택일형 · 국사 40% 배점'
      : '200문항 · 1교시 120분(120문항) + 2교시 80분(80문항) · 5과목';
    var html = '<a class="back-link" href="#/">← 홈으로</a>' +
      '<div class="page-head"><div><h1>' + esc(meta.name) + ' <span class="small-note">' + esc(meta.round) + ' · A형</span></h1>' +
      '<p>' + headLine + ' · ' + esc(meta.passRule) + '</p></div></div>' +
      '<div class="chooser-rounds"><span class="small-note">회차 변경</span>' +
      roundsForKind(kind).map(function (r) {
        var on = r.no === meta.roundNo;
        return '<button type="button" class="round-tab' + (on ? ' active' : '') + '" data-action="open-exam" data-exam="' + examIdOf(kind, r.no) + '"' + (on ? ' aria-current="true"' : '') + '>' + esc(r.short) + '</button>';
      }).join('') + '</div>';
    if (kind === 'isa') {
      html += '<div class="pick-wide isa-chooser-field" style="margin-top:12px">' + isaFieldTabsHtml() +
        '<p class="small-note">1차 시험은 건설안전·기계안전·전기안전·화공안전 <strong>4개 분야 공통 단일 문제지</strong>(공통필수Ⅰ·Ⅱ·Ⅲ)입니다. 분야별 전공(건설안전공학·기계안전공학·전기안전공학·화공안전공학)은 2차 논술·단답 시험이며, 응시 분야 선택은 학습 표시용입니다.</p></div>';
    }
    if (kind === 'log') {
      html += '<div class="pick-wide log-chooser-note" style="margin-top:12px"><p class="small-note">1교시는 <strong>물류관리론·화물운송론·국제물류론</strong> 120문항·120분, 2교시는 <strong>보관하역론·물류관련법규</strong> 80문항·80분입니다. 과목당 40문항·문제당 2.5점(과목당 100점)이며, 합격 기준은 <strong>모든 과목 40점 이상 + 전 과목 평균 60점 이상</strong>(물류정책기본법 시행령 제41조)입니다.</p></div>';
    }
    if (kind === 'gd') {
      html += '<div class="pick-wide gd-chooser-note" style="margin-top:12px">' + gdTrackTabsHtml() +
        '<p class="small-note">1차 시험은 <strong>일반경비지도사·기계경비지도사 공통 단일 문제지</strong>입니다(2차 선택과목에서 갈림 — 일반: 소방학·범죄학·경호학 / 기계: 기계경비개론·기계경비기획 및 설계). 1차는 <strong>법학개론 40문항 + 민간경비론 40문항</strong>, 총 80문항·80분(09:30~10:50)이며 과목당 40문항·문제당 2.5점(과목당 100점)입니다. 합격 기준은 <strong>모든 과목 40점 이상 + 전 과목 평균 60점 이상</strong>(경비업법 시행령 별표 2)입니다.</p>' +
        '<p class="small-note gd-answer-note">' + gdAnswerNoteHtml(meta.roundNo) + '</p></div>';
    }
    if (kind === 'biz') {
      html += '<div class="pick-wide biz-chooser-note" style="margin-top:12px"><p class="small-note">경영지도사 1차는 <strong>1교시 단일 시험</strong>으로 <strong>중소기업관계법령 25 + 회계학개론 25 + 경영학 25 + 기업진단론 25 + 조사방법론 25 = 125문항·125분</strong>(09:30~11:35, 5지택일형, 문제당 4점·과목당 100점)입니다. 1차 문제지는 <strong>인적자원관리·재무관리·생산관리·마케팅 4개 분야 공통</strong>이며(분야별 전공은 2차 논술·약술 시험), 영어는 공인어학성적으로 대체합니다. 합격 기준은 <strong>매 과목 40점 이상 + 전 과목 평균 60점 이상</strong>이고, 3개년 모두 <strong>공식 최종정답</strong> 기준입니다(제40회 조사방법론 106번은 복수정답 ③·④).</p></div>';
    }
    if (kind === 'dmg') {
      html += '<div class="pick-wide dmg-chooser-note" style="margin-top:12px"><p class="small-note">손해평가사 1차는 <strong>1교시 단일 시험</strong>으로 <strong>「상법」 보험편 25 + 농어업재해보험법령 25 + 농학개론 중 재배학 및 원예작물학 25 = 75문항·90분</strong>(09:30~11:00, 객관식 4지택일형, 문제당 4점·과목당 100점)입니다. 합격 기준은 <strong>매 과목 100점 만점에 매 과목 40점 이상 + 전 과목 평균 60점 이상</strong>(농어업재해보험법 시행령 제12조의6)이고, 3개년 모두 <strong>공식 최종정답</strong> 기준입니다. 2차 시험(단답형·서술형 주관식)은 수록하지 않았습니다. 2026년 제12회 농어업재해보험법령 35번은 전원정답(①②③④), 2024년 제10회 재배학 및 원예작물학 69번은 복수정답(②·④)입니다.</p></div>';
    }
    if (kind === 'fsm') {
      html += '<div class="pick-wide fsm-chooser-note" style="margin-top:12px"><p class="small-note">소방시설관리사 1차는 <strong>1교시 단일 시험</strong>으로 <strong>소방안전관리론 및 화재역학 25 + 소방수리학·약제화학 및 소방전기 25 + 소방관련법령 25 + 위험물의 성질·상태 및 시설기준 25 + 소방시설의 구조원리 25 = 125문항·125분</strong>(09:30~11:35, 객관식 4지택일형, 문제당 4점·과목당 100점)입니다. 합격 기준은 <strong>매 과목 100점 만점에 매 과목 40점 이상 + 전 과목 평균 60점 이상</strong>(소방시설 설치 및 관리에 관한 법률 시행령 제44조)이고, 3개년 모두 <strong>공식 최종정답</strong> 기준입니다. 2026년 제26회 소방안전관리론 및 화재역학 7번은 전원정답(①②③④)입니다. 2027년 시험부터 1차가 4과목 체계로 개편 예정이며, 2차 시험(논술형)은 수록하지 않았습니다.</p></div>';
    }
    if (kind === 'cus') {
      html += '<div class="pick-wide cus-chooser-note" style="margin-top:12px"><p class="small-note">관세사 1차는 <strong>1교시(관세법개론 40 + 무역영어 40, 80문항·80분·09:30~10:50)</strong>와 <strong>2교시(내국소비세법 40 + 회계학 40, 80문항·80분·11:20~12:40)</strong>로 치르는 <strong>객관식 5지택일형</strong>(과목당 40문항·문제당 2.5점·과목당 100점) 시험입니다. 합격 기준은 <strong>매 과목 100점 만점에 매 과목 40점 이상 + 전 과목 평균 60점 이상</strong>(관세사법 시행령 제13조제1항)이고, 3개년 모두 <strong>공식 최종정답</strong> 기준입니다. 2024년 제41회 회계학 45번은 전원정답(①~⑤)입니다. 2차 시험(관세법·관세율표 및 상품학·관세평가·무역실무 논술형)은 수록하지 않았습니다.</p></div>';
    }
    if (kind === 'pat') {
      html += '<div class="pick-wide pat-chooser-note" style="margin-top:12px"><p class="small-note">변리사 1차는 <strong>1교시 산업재산권법 40문항·70분(09:30~10:40)</strong>, <strong>2교시 민법개론 40문항·70분(11:10~12:20, 친족편·상속편 제외)</strong>, <strong>3교시 자연과학개론 40문항·60분(13:40~14:40)</strong>으로 총 120문항·200분의 <strong>객관식 5지택일형</strong>(과목당 40문항·문제당 2.5점·과목당 100점)입니다. 영어는 공인어학성적(토익 775점 등)으로 대체되어 1차 시험과목에 포함되지 않습니다. 공식 합격 기준은 <strong>영어 기준점수 이상 + 각 과목 40점 이상 + 전 과목 평균 60점 이상</strong>(변리사법 시행령 제4조)을 받은 사람 중 <strong>전 과목 총점 순 상대평가</strong>로 결정되며(2026년 제63회 1차 선발예정인원은 최소합격인원의 3배수), 이 CBT는 과목별 40점 과락과 3과목 평균 60점 기준 충족 여부를 먼저 판정합니다. 3개년 모두 <strong>공식 최종정답</strong> 기준이며, 제63회 산업재산권법 12번(④·⑤), 제62회 산업재산권법 35번(②·④)·자연과학개론 37번(②·④), 제61회 산업재산권법 23번(①·③)은 복수정답입니다. 2차 시험(논술형)은 수록하지 않았습니다.</p></div>';
    }
    if (kind === 'agq') {
      html += '<div class="pick-wide agq-chooser-note" style="margin-top:12px"><p class="small-note">농산물품질관리사 1차는 <strong>1교시 단일 시험(09:30~11:30, 120분)</strong>으로 <strong>관계법령 25 + 원예작물학 25 + 수확 후 품질관리론 25 + 농산물유통론 25 = 100문항</strong>의 <strong>객관식 4지택일형</strong>(과목당 25문항·문제당 4점·과목당 100점)입니다. 관계법령은 「농수산물 품질관리법」·「농수산물 유통 및 가격 안정에 관한 법률」·「농수산물의 원산지 표시에 관한 법률」을 포함합니다. 공식 합격 기준은 <strong>매 과목 100점 만점에 매 과목 40점 이상 + 전 과목 평균 60점 이상</strong>(농수산물 품질관리법 시행령 제38조제3항)이고, 3개년 모두 <strong>공식 최종정답</strong> 기준입니다(복수·전원정답 없음). 2차 시험(단답형·서술형 주관식)은 수록하지 않았습니다.</p></div>';
    }
    if (kind === 'tga') {
      html += '<div class="pick-wide tga-chooser-note" style="margin-top:12px"><p class="small-note">관광통역안내사 1차는 <strong>1교시 단일 시험(09:30~11:10, 100분)</strong>으로 <strong>국사 25 + 관광자원해설 25 + 관광법규 25 + 관광학개론 25 = 100문항</strong>의 <strong>객관식 4지택일형</strong>(과목당 25문항)입니다. 배점비율은 <strong>국사 40%, 관광자원해설·관광법규·관광학개론 각 20%</strong>이며, 외국어시험은 공인어학성적으로 대체되어 1차 시험과목에 포함되지 않습니다. 공식 합격 기준은 <strong>매 과목 40점 이상(과락) + 배점비율로 환산한 전 과목 점수 60점 이상</strong>(관광진흥법 시행규칙 제46조제1항 및 별표 14)이고, 3개년 모두 <strong>공식 최종정답</strong> 기준입니다(2025년 제25회 관광학개론 80번 전원정답·97번 복수정답, 2024년 제24회 국사 2번·16번 복수정답·관광학개론 83번 복수정답). 2차 면접시험은 수록하지 않았습니다.</p></div>';
    }

    html += '<div class="section-title"><h2>실전 모의고사</h2><span class="chip">타이머 · OMR · 자동 채점</span></div><div class="pick-grid">';
    if (kind === 'realtor') {
      html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="full">' +
        '<span class="tagline">FULL MOCK EXAM · ' + esc(meta.roundShort) + '</span><strong>1차 실전 모의고사 · 80문항</strong>' +
        '<span>제한시간 100분 · 부동산학개론 40 + 민법 및 민사특별법 40</span>' +
        '<span>제출 시 과목별 점수·과락·평균 60점 합격 여부를 자동 판정합니다.</span></button>';
    } else if (kind === 'realtor2') {
      html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="1">' +
        '<span class="tagline">1교시 · 80문항 · 100분 · ' + esc(meta.roundShort) + '</span><strong>1교시 실전 모의고사 · 80문항</strong>' +
        '<span>공인중개사법령 및 중개실무 40 + 부동산공법 40</span>' +
        '<span>제한시간 100분 · 제출 시 과목별 점수·과락·교시 평균 60점 기준을 자동 판정합니다.</span></button>';
      html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="2">' +
        '<span class="tagline">2교시 · 40문항 · 50분 · ' + esc(meta.roundShort) + '</span><strong>2교시 실전 모의고사 · 40문항</strong>' +
        '<span>부동산공시법령 및 부동산세법 40</span>' +
        '<span>제한시간 50분 · 제출 시 과락과 교시 평균을 자동 판정합니다.</span></button>';
      html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="full">' +
        '<span class="tagline">FULL MOCK EXAM · 120문항 · 150분 · ' + esc(meta.roundShort) + '</span><strong>전체 실전 모의고사 · 120문항</strong>' +
        '<span>1교시 80문항 + 2교시 40문항을 한 번에 · 3과목 평균 60점 기준</span>' +
        '<span>과목별 40점 과락과 3과목 전체 평균 60점으로 합격 여부를 판정합니다.</span></button>';
    } else if (kind === 'sw') {
      meta.sessions.forEach(function (s) {
        var cnt = s.noRange[1] - s.noRange[0] + 1;
        html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="' + s.id + '">' +
          '<span class="tagline">' + esc(s.name) + ' · ' + cnt + '문항 · ' + s.minutes + '분 · ' + esc(meta.roundShort) + '</span>' +
          '<strong>' + esc(s.name + ' 실전 모의고사 · ' + cnt + '문항') + '</strong>' +
          '<span>' + esc(s.subjects.join(' · ')) + ' (영역당 25문항)</span>' +
          '<span>제한시간 ' + s.minutes + '분 · 제출 시 교시 점수(40점 이상)와 과목별 과락을 자동 판정합니다.</span></button>';
      });
      html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="full">' +
        '<span class="tagline">FULL MOCK EXAM · 200문항 · 200분 · ' + esc(meta.roundShort) + '</span><strong>전체 실전 모의고사 · 200문항</strong>' +
        '<span>1교시 50문항 + 2교시 75문항 + 3교시 75문항을 한 번에 · 8과목(영역) 200문항</span>' +
        '<span>공식 기준과 같은 교시별 40점 이상 + 전 과목 총점 60점 이상(200점 중 120점)으로 합격 여부를 판정합니다.</span></button>';
    } else if (kind === 'hm') {
      html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="1">' +
        '<span class="tagline">1교시 · 80문항 · 100분 · ' + esc(meta.roundShort) + '</span><strong>1교시 실전 모의고사 · 80문항</strong>' +
        '<span>회계원리 40 + 공동주택시설개론 40</span>' +
        '<span>제한시간 100분 · 제출 시 과목별 점수·과락·교시 평균 60점 기준을 자동 판정합니다.</span></button>';
      html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="2">' +
        '<span class="tagline">2교시 · 40문항 · 50분 · ' + esc(meta.roundShort) + '</span><strong>2교시 실전 모의고사 · 40문항</strong>' +
        '<span>민법 40</span>' +
        '<span>제한시간 50분 · 제출 시 과락과 교시 평균을 자동 판정합니다.</span></button>';
      html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="full">' +
        '<span class="tagline">FULL MOCK EXAM · 120문항 · 150분 · ' + esc(meta.roundShort) + '</span><strong>전체 실전 모의고사 · 120문항</strong>' +
        '<span>1교시 80문항 + 2교시 40문항을 한 번에 · 3과목 평균 60점 기준</span>' +
        '<span>과목별 40점 과락과 3과목 전체 평균 60점으로 합격 여부를 판정합니다.</span></button>';
    } else if (kind === 'cta') {
      var ctaEl = ctaElective();
      html += '<div class="cta-elective-row pick-wide"><span class="small-note">2교시 선택법 과목 (택1) — 상법(회사편) · 민법(총칙) · 행정소송법</span><div class="round-tabs" role="tablist" aria-label="세무사 1차 선택법 과목">' +
        KINDS.cta.electives.map(function (e) { return '<button type="button" role="tab" aria-selected="' + (e === ctaEl) + '" class="round-tab' + (e === ctaEl ? ' active' : '') + '" data-action="set-cta-elective" data-elective="' + e + '">' + e + '</button>'; }).join('') +
        '</div></div>';
      html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="1">' +
        '<span class="tagline">1교시 · 80문항 · 80분 · ' + esc(meta.roundShort) + '</span><strong>1교시 실전 모의고사 · 80문항</strong>' +
        '<span>재정학 40 + 세법학개론 40</span>' +
        '<span>제한시간 80분 · 제출 시 과목별 점수·과락·교시 평균 60점 기준을 자동 판정합니다.</span></button>';
      html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="2">' +
        '<span class="tagline">2교시 · 80문항 · 80분 · ' + esc(meta.roundShort) + '</span><strong>2교시 실전 모의고사 · 80문항</strong>' +
        '<span>회계학개론 40 + ' + esc(ctaEl) + ' 40 (선택법)</span>' +
        '<span>제한시간 80분 · 제출 시 과락과 교시 평균을 자동 판정합니다. 선택법은 위에서 바꿀 수 있습니다.</span></button>';
      html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="full">' +
        '<span class="tagline">FULL MOCK EXAM · 160문항 · 160분 · ' + esc(meta.roundShort) + '</span><strong>전체 실전 모의고사 · 160문항</strong>' +
        '<span>1교시 80문항 + 2교시 80문항(회계학개론 40 + ' + esc(ctaEl) + ' 40) · 4과목 평균 60점 기준</span>' +
        '<span>과목별 40점 과락과 4과목 전체 평균 60점으로 합격 여부를 판정합니다.</span></button>';
    } else if (kind === 'cpla') {
      var cplaEl = cplaElective();
      html += '<div class="cta-elective-row pick-wide"><span class="small-note">2교시 선택과목 (택1) — 경제학원론 · 경영학개론</span><div class="round-tabs" role="tablist" aria-label="공인노무사 1차 선택과목">' +
        KINDS.cpla.electives.map(function (e) { return '<button type="button" role="tab" aria-selected="' + (e === cplaEl) + '" class="round-tab' + (e === cplaEl ? ' active' : '') + '" data-action="set-cpla-elective" data-elective="' + e + '">' + e + '</button>'; }).join('') +
        '</div></div>';
      html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="1">' +
        '<span class="tagline">1교시 · 80문항 · 80분 · ' + esc(meta.roundShort) + '</span><strong>1교시 실전 모의고사 · 80문항</strong>' +
        '<span>노동법(1) 40 + 노동법(2) 40</span>' +
        '<span>제한시간 80분 · 제출 시 과목별 점수·과락·교시 평균 60점 기준을 자동 판정합니다.</span></button>';
      html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="2">' +
        '<span class="tagline">2교시 · 120문항 · 120분 · ' + esc(meta.roundShort) + '</span><strong>2교시 실전 모의고사 · 120문항</strong>' +
        '<span>민법 40 + 사회보험법 40 + ' + esc(cplaEl) + ' 40 (선택과목)</span>' +
        '<span>제한시간 120분 · 제출 시 과락과 교시 평균을 자동 판정합니다. 선택과목은 위에서 바꿀 수 있습니다.</span></button>';
      html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="full">' +
        '<span class="tagline">FULL MOCK EXAM · 200문항 · 200분 · ' + esc(meta.roundShort) + '</span><strong>전체 실전 모의고사 · 200문항</strong>' +
        '<span>1교시 80문항 + 2교시 120문항(민법 40 + 사회보험법 40 + ' + esc(cplaEl) + ' 40) · 5과목 평균 60점 기준</span>' +
        '<span>과목별 40점 과락과 5과목 전체 평균 60점으로 합격 여부를 판정합니다.</span></button>';
    } else if (kind === 'yc2') {
      var y2el = yc2Electives();
      html += '<div class="cta-elective-row pick-wide"><span class="small-note">2교시 선택과목 (4과목 중 택2) — 선택된 과목: ' + esc(y2el.join(' · ')) + '</span><div class="round-tabs" role="tablist" aria-label="청소년상담사 2급 선택과목">' +
        KINDS.yc2.electives.map(function (e) { var on = y2el.indexOf(e) !== -1; return '<button type="button" role="tab" aria-selected="' + on + '" class="round-tab' + (on ? ' active' : '') + '" data-action="toggle-yc2-elective" data-elective="' + e + '">' + e + '</button>'; }).join('') +
        '</div></div>';
      html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="1">' +
        '<span class="tagline">1교시 · 100문항 · 100분 · ' + esc(meta.roundShort) + '</span><strong>1교시 실전 모의고사 · 100문항</strong>' +
        '<span>청소년 상담의 이론과 실제 25 + 상담연구방법론의 기초 25 + 심리측정 평가의 활용 25 + 이상심리 25</span>' +
        '<span>제한시간 100분 · 제출 시 과목별 점수·과락·교시 평균 60점 기준을 자동 판정합니다.</span></button>';
      html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="2">' +
        '<span class="tagline">2교시 · 50문항 · 50분 · ' + esc(meta.roundShort) + '</span><strong>2교시 실전 모의고사 · 50문항</strong>' +
        '<span>' + esc(y2el[0]) + ' 25 + ' + esc(y2el[1]) + ' 25 (선택과목 2과목)</span>' +
        '<span>제한시간 50분 · 제출 시 과락과 교시 평균을 자동 판정합니다. 선택과목은 위에서 바꿀 수 있습니다.</span></button>';
      html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="full">' +
        '<span class="tagline">FULL MOCK EXAM · 150문항 · 150분 · ' + esc(meta.roundShort) + '</span><strong>전체 실전 모의고사 · 150문항</strong>' +
        '<span>1교시 100문항 + 2교시 50문항(' + esc(y2el[0]) + ' 25 + ' + esc(y2el[1]) + ' 25) · 6과목 평균 60점 기준</span>' +
        '<span>과목별 40점 과락과 6과목 전체 평균 60점으로 합격 여부를 판정합니다.</span></button>';
    } else if (kind === 'yc3') {
      var y3el = yc3Elective();
      html += '<div class="cta-elective-row pick-wide"><span class="small-note">2교시 선택과목 (택1) — 학습이론 필수 + 청소년이해론·청소년수련활동론 중 택1</span><div class="round-tabs" role="tablist" aria-label="청소년상담사 3급 선택과목">' +
        KINDS.yc3.electives.map(function (e) { return '<button type="button" role="tab" aria-selected="' + (e === y3el) + '" class="round-tab' + (e === y3el ? ' active' : '') + '" data-action="set-yc3-elective" data-elective="' + e + '">' + e + '</button>'; }).join('') +
        '</div></div>';
      html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="1">' +
        '<span class="tagline">1교시 · 100문항 · 100분 · ' + esc(meta.roundShort) + '</span><strong>1교시 실전 모의고사 · 100문항</strong>' +
        '<span>발달심리 25 + 집단상담의 기초 25 + 심리측정 및 평가 25 + 상담이론 25</span>' +
        '<span>제한시간 100분 · 제출 시 과목별 점수·과락·교시 평균 60점 기준을 자동 판정합니다.</span></button>';
      html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="2">' +
        '<span class="tagline">2교시 · 50문항 · 50분 · ' + esc(meta.roundShort) + '</span><strong>2교시 실전 모의고사 · 50문항</strong>' +
        '<span>학습이론 25(필수) + ' + esc(y3el) + ' 25 (선택과목)</span>' +
        '<span>제한시간 50분 · 제출 시 과락과 교시 평균을 자동 판정합니다. 선택과목은 위에서 바꿀 수 있습니다.</span></button>';
      html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="full">' +
        '<span class="tagline">FULL MOCK EXAM · 150문항 · 150분 · ' + esc(meta.roundShort) + '</span><strong>전체 실전 모의고사 · 150문항</strong>' +
        '<span>1교시 100문항 + 2교시 50문항(학습이론 25 + ' + esc(y3el) + ' 25) · 6과목 평균 60점 기준</span>' +
        '<span>과목별 40점 과락과 6과목 전체 평균 60점으로 합격 여부를 판정합니다.</span></button>';
    } else if (kind === 'isa') {
      html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="full">' +
        '<span class="tagline">FULL MOCK EXAM · 75문항 · 90분 · ' + esc(meta.roundShort) + ' · ' + esc(isaField()) + '</span><strong>1차 실전 모의고사 · 75문항</strong>' +
        '<span>산업안전보건법령 25 + 산업안전일반 25 + 기업진단ㆍ지도 25 · 단일 교시 · 4개 분야 공통</span>' +
        '<span>제한시간 90분 · 제출 시 과목별 점수·과락과 3과목 평균 60점으로 합격 여부를 판정합니다.</span></button>';
    } else if (kind === 'gd') {
      var gdStatusTag = (meta.roundNo === 28) ? ' · 가답안 기준' : ' · 최종정답';
      html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="full">' +
        '<span class="tagline">FULL MOCK EXAM · 80문항 · 80분 · ' + esc(meta.roundShort) + gdStatusTag + ' · ' + esc(gdTrack()) + '</span><strong>1차 실전 모의고사 · 80문항</strong>' +
        '<span>법학개론 40 + 민간경비론 40 · 단일 교시 · 4지택일형 · 일반·기계 공통</span>' +
        '<span>제한시간 80분 · 제출 시 과목별 점수·과락과 2과목 평균 60점으로 합격 여부를 판정합니다.</span></button>';
    } else if (kind === 'biz') {
      html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="full">' +
        '<span class="tagline">FULL MOCK EXAM · 125문항 · 125분 · ' + esc(meta.roundShort) + ' · 최종정답</span><strong>1차 실전 모의고사 · 125문항</strong>' +
        '<span>중소기업관계법령 25 + 회계학개론 25 + 경영학 25 + 기업진단론 25 + 조사방법론 25 · 단일 교시 · 5지택일형</span>' +
        '<span>제한시간 125분 · 제출 시 과목별 점수·과락과 5과목 평균 60점으로 합격 여부를 판정합니다.</span></button>';
    } else if (kind === 'dmg') {
      html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="full">' +
        '<span class="tagline">FULL MOCK EXAM · 75문항 · 90분 · ' + esc(meta.roundShort) + ' · 최종정답</span><strong>1차 실전 모의고사 · 75문항</strong>' +
        '<span>상법(보험편) 25 + 농어업재해보험법령 25 + 재배학 및 원예작물학 25 · 단일 교시 · 4지택일형</span>' +
        '<span>제한시간 90분 · 제출 시 과목별 점수·과락과 3과목 평균 60점으로 합격 여부를 판정합니다.</span></button>';
    } else if (kind === 'fsm') {
      html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="full">' +
        '<span class="tagline">FULL MOCK EXAM · 125문항 · 125분 · ' + esc(meta.roundShort) + ' · 최종정답</span><strong>1차 실전 모의고사 · 125문항</strong>' +
        '<span>소방안전관리론 및 화재역학 25 + 소방수리학·약제화학 및 소방전기 25 + 소방관련법령 25 + 위험물의 성질ㆍ상태 및 시설기준 25 + 소방시설의 구조원리 25 · 단일 교시 · 4지택일형</span>' +
        '<span>제한시간 125분 · 제출 시 과목별 점수·과락과 5과목 평균 60점으로 합격 여부를 판정합니다.</span></button>';
    } else if (kind === 'cus') {
      html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="1">' +
        '<span class="tagline">1교시 · 80문항 · 80분 · ' + esc(meta.roundShort) + ' · 최종정답</span><strong>1교시 실전 모의고사 · 80문항</strong>' +
        '<span>관세법개론 40 + 무역영어 40 · 09:30~10:50 · 5지택일형</span>' +
        '<span>제한시간 80분 · 제출 시 과목별 점수·과락과 교시 평균 60점 기준을 자동 판정합니다.</span></button>';
      html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="2">' +
        '<span class="tagline">2교시 · 80문항 · 80분 · ' + esc(meta.roundShort) + ' · 최종정답</span><strong>2교시 실전 모의고사 · 80문항</strong>' +
        '<span>내국소비세법 40 + 회계학 40 · 11:20~12:40 · 5지택일형</span>' +
        '<span>제한시간 80분 · 제출 시 과목별 점수·과락과 교시 평균 60점 기준을 자동 판정합니다.</span></button>';
      html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="full">' +
        '<span class="tagline">FULL MOCK EXAM · 160문항 · 160분 · ' + esc(meta.roundShort) + ' · 최종정답</span><strong>전체 실전 모의고사 · 160문항</strong>' +
        '<span>1교시 80문항 + 2교시 80문항을 한 번에 · 4과목 평균 60점 기준</span>' +
        '<span>제한시간 160분 · 과목별 40점 과락과 4과목 전체 평균 60점으로 합격 여부를 판정합니다.</span></button>';
    } else if (kind === 'pat') {
      html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="1">' +
        '<span class="tagline">1교시 · 40문항 · 70분 · ' + esc(meta.roundShort) + ' · 최종정답</span><strong>1교시 실전 모의고사 · 40문항</strong>' +
        '<span>산업재산권법 40 · 09:30~10:40 · 5지택일형</span>' +
        '<span>제한시간 70분 · 제출 시 과목 점수·과락(40점)과 평균 60점 기준을 자동 판정합니다.</span></button>';
      html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="2">' +
        '<span class="tagline">2교시 · 40문항 · 70분 · ' + esc(meta.roundShort) + ' · 최종정답</span><strong>2교시 실전 모의고사 · 40문항</strong>' +
        '<span>민법개론 40(친족편·상속편 제외) · 11:10~12:20 · 5지택일형</span>' +
        '<span>제한시간 70분 · 제출 시 과목 점수·과락(40점)과 평균 60점 기준을 자동 판정합니다.</span></button>';
      html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="3">' +
        '<span class="tagline">3교시 · 40문항 · 60분 · ' + esc(meta.roundShort) + ' · 최종정답</span><strong>3교시 실전 모의고사 · 40문항</strong>' +
        '<span>자연과학개론 40 · 13:40~14:40 · 5지택일형</span>' +
        '<span>제한시간 60분 · 제출 시 과목 점수·과락(40점)과 평균 60점 기준을 자동 판정합니다.</span></button>';
      html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="full">' +
        '<span class="tagline">FULL MOCK EXAM · 120문항 · 200분 · ' + esc(meta.roundShort) + ' · 최종정답</span><strong>전체 실전 모의고사 · 120문항</strong>' +
        '<span>1교시 40 + 2교시 40 + 3교시 40을 한 번에 · 3과목 평균 60점 기준</span>' +
        '<span>제한시간 200분 · 과목별 40점 과락과 3과목 전체 평균 60점 기준 충족 여부를 판정합니다(실제 합격은 총점 순 상대평가).</span></button>';
    } else if (kind === 'agq') {
      html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="full">' +
        '<span class="tagline">FULL MOCK EXAM · 100문항 · 120분 · ' + esc(meta.roundShort) + ' · 최종정답</span><strong>1차 실전 모의고사 · 100문항</strong>' +
        '<span>관계법령 25 + 원예작물학 25 + 수확 후 품질관리론 25 + 농산물유통론 25 · 단일 교시 · 4지택일형</span>' +
        '<span>제한시간 120분 · 제출 시 과목별 점수·과락과 4과목 평균 60점으로 합격 여부를 판정합니다.</span></button>';
    } else if (kind === 'tga') {
      html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="full">' +
        '<span class="tagline">FULL MOCK EXAM · 100문항 · 100분 · ' + esc(meta.roundShort) + ' · 최종정답</span><strong>1차 실전 모의고사 · 100문항</strong>' +
        '<span>국사 25(40%) + 관광자원해설 25 + 관광법규 25 + 관광학개론 25(각 20%) · 단일 교시 · 4지택일형</span>' +
        '<span>제한시간 100분 · 제출 시 과목별 점수·과락(40점)과 배점비율 환산 60점으로 합격 여부를 판정합니다.</span></button>';
    } else if (kind === 'adm') {
      html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="full">' +
        '<span class="tagline">FULL MOCK EXAM · 75문항 · 75분 · ' + esc(meta.roundShort) + '</span><strong>1차 실전 모의고사 · 75문항</strong>' +
        '<span>민법(총칙) 25 + 행정법 25 + 행정학개론(지방자치행정 포함) 25 · 단일 교시</span>' +
        '<span>제한시간 75분 · 제출 시 과목별 점수·과락과 3과목 평균 60점으로 합격 여부를 판정합니다.</span></button>';
    } else {
      meta.sessions.forEach(function (s, i) {
        var m = { name: meta.name + ' ' + s.name + ' 실전 모의고사' };
        html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="' + s.id + '">' +
          '<span class="tagline">' + (i === 0 ? '120문항 · 120분' : '80문항 · 80분') + ' · ' + esc(meta.roundShort) + '</span>' +
          '<strong>' + esc(m.name) + '</strong>' +
          '<span>' + esc(s.subjects.join(' · ')) + ' (과목당 40문항)</span>' +
          '<span>제한시간 ' + s.minutes + '분 · 제출 시 과목별 과락과 교시 평균을 자동 판정합니다.</span></button>';
      });
      html += '<button class="pick-card" data-action="start-exam" data-exam="' + examId + '" data-session="full">' +
        '<span class="tagline">FULL MOCK EXAM · 200문항 · 200분 · ' + esc(meta.roundShort) + '</span><strong>전체 실전 모의고사 · 200문항</strong>' +
        '<span>1교시 120문항 + 2교시 80문항을 한 번에 · 5과목 전체 평균 60점 기준</span>' +
        '<span>공식 시험과 같은 5과목 전체 평균으로 합격 여부를 판정합니다.</span></button>';
    }
    html += '</div>';

    html += '<div class="section-title"><h2>과목별 연습</h2><span class="chip">즉시 채점 · 정답 확인</span></div><div class="subject-list">';
    meta.subjects.forEach(function (s) {
      var cnt = (kind === 'sw' || kind === 'adm' || kind === 'yc2' || kind === 'yc3' || kind === 'isa' || kind === 'biz' || kind === 'dmg' || kind === 'fsm' || kind === 'agq' || kind === 'tga') ? 25 : 40;
      var subjTag = kind === 'gd' ? '1차 공통' : (kind === 'cta' ? '2교시 선택법' : '2교시 선택과목');
      html += '<a class="subject-row" href="javascript:void(0)" data-action="start-practice" data-exam="' + examId + '" data-subject="' + esc(s.name) + '">' +
        '<span><strong>' + esc(s.name) + (s.elective ? ' <span class="small-note" style="font-weight:600;margin-left:4px">' + subjTag + '</span>' : '') + '</strong><small>' + cnt + '문항 · ' + esc(meta.round) + ' · 선택 즉시 정답 확인 · 틀리면 오답노트 자동 저장</small></span>' +
        '<span class="go">연습 시작 →</span></a>';
    });
    html += '</div>';

    html += '<div class="section-title"><h2>오답노트</h2></div>' +
      '<div class="subject-row">' +
        '<span><strong>틀린 문제 다시 풀기</strong><small>이 회차에서 틀린 문항 ' + wrongCountFor(examId) + '개 · 맞히면 제거(설정에서 변경)</small></span>' +
        '<a class="go" href="#/wrong">오답노트 열기 →</a>' +
      '</div>' +
      '<p class="small-note mt-8">다른 회차 문제까지 섞어 풀고 싶다면 <a href="#/" class="link-inline">홈의 3개년 통합 연습</a>에서 랜덤 모의고사·3개년 과목별 연습을 시작할 수 있습니다.</p>';

    html += ctaBox(examId, 'chooser', false);
    return html;
  }

  /* =========================================================
     SESSION START
     ========================================================= */
  function makeItem(examId, q) { return { examId: examId, q: q }; }

  function startExam(examId, sessionId) {
    ensureExam(examId).then(function () {
      var ex = EXAMS[examId];
      if (!ex) { showToast('회차 데이터를 불러오지 못했습니다.'); return; }
      var elective = (ex.kind === 'yc2') ? yc2Electives() : ((ex.kind === 'cta' || ex.kind === 'cpla' || ex.kind === 'yc3') ? examElective(ex.kind) : null);
      var qs = sessionQuestions(examId, sessionId, elective);
      var meta = sessionMeta(examId, sessionId, elective);
      S.session = {
        id: 's' + Date.now(),
        examId: examId,
        kind: ex.kind,
        mode: 'exam',
        sessionId: sessionId || 'full',
        elective: elective,
        label: meta.name,
        items: qs.map(function (q) { return makeItem(examId, q); }),
        answers: {},
        flags: {},
        idx: 0,
        submitted: false,
        startAt: Date.now(),
        deadline: Date.now() + meta.minutes * 60000,
        minutes: meta.minutes,
        showUnansweredOnly: false,
        autoSubmitted: false
      };
      S.view = 'quiz';
      track('cbt_exam_start', { exam_id: examId, round: roundNoOfExamId(examId), mode: 'exam', session: S.session.sessionId, question_count: qs.length });
      render();
    }).catch(ensureFail);
  }

  function startPractice(examId, subject) {
    ensureExam(examId).then(function () {
      var ex = EXAMS[examId];
      if (!ex) { showToast('회차 데이터를 불러오지 못했습니다.'); return; }
      var qs = ex.questions.filter(function (q) { return q.subject === subject; });
      if (!qs.length) return;
      S.session = {
        id: 'p' + Date.now(),
        examId: examId,
        kind: ex.kind,
        mode: 'practice',
        sessionId: 'practice',
        label: subject + ' 과목 연습',
        subject: subject,
        items: qs.map(function (q) { return makeItem(examId, q); }),
        answers: {},
        revealed: {},
        idx: 0,
        submitted: false,
        startAt: Date.now(),
        deadline: null,
        minutes: null,
        showUnansweredOnly: false
      };
      S.view = 'quiz';
      track('cbt_exam_start', { exam_id: examId, round: roundNoOfExamId(examId), mode: 'practice', subject: subject, question_count: qs.length });
      render();
    }).catch(ensureFail);
  }

  function startPractice3y(kind, subject) {
    ensureAll().then(function () {
      var items = [];
      roundsForKind(kind).map(function (r) { return r.no; }).forEach(function (no) {
        var id = examIdOf(kind, no);
        var ex = EXAMS[id];
        if (!ex) return;
        ex.questions.forEach(function (q) { if (q.subject === subject) items.push(makeItem(id, q)); });
      });
      if (!items.length) { showToast('문항을 찾지 못했습니다.'); return; }
      S.session = {
        id: 'p' + Date.now(),
        examId: kind + '3y',
        kind: kind,
        mode: 'practice',
        sessionId: 'practice',
        label: subject + ' 3개년 과목 연습',
        subject: subject,
        items: items,
        answers: {},
        revealed: {},
        idx: 0,
        submitted: false,
        startAt: Date.now(),
        deadline: null,
        minutes: null,
        showUnansweredOnly: false
      };
      S.view = 'quiz';
      track('cbt_exam_start', { exam_id: kind + '3y', mode: 'practice', subject: subject, question_count: items.length });
      render();
    }).catch(ensureFail);
  }

  function startMixed(kind) {
    ensureAll().then(function () {
      var items = [];
      var rounds = roundsForKind(kind).map(function (r) { return r.no; });
      if (kind === 'realtor') {
        for (var n = 1; n <= 80; n++) {
          var no = rounds[Math.floor(Math.random() * rounds.length)];
          var id = examIdOf('realtor', no);
          var ex = EXAMS[id];
          var q = ex.questions.filter(function (x) { return x.number === n; })[0];
          if (q) items.push(makeItem(id, q));
        }
      } else if (kind === 'realtor2') {
        for (var n2 = 1; n2 <= 120; n2++) {
          var no2 = rounds[Math.floor(Math.random() * rounds.length)];
          var id2 = examIdOf('realtor2', no2);
          var ex2 = EXAMS[id2];
          var q2 = ex2.questions.filter(function (x) { return x.number === n2; })[0];
          if (q2) items.push(makeItem(id2, q2));
        }
      } else if (kind === 'sw') {
        for (var n3 = 1; n3 <= 200; n3++) {
          var no3 = rounds[Math.floor(Math.random() * rounds.length)];
          var id3 = examIdOf('sw', no3);
          var ex3 = EXAMS[id3];
          var q3 = ex3.questions.filter(function (x) { return x.no === n3; })[0];
          if (q3) items.push(makeItem(id3, q3));
        }
      } else if (kind === 'hm') {
        for (var n4 = 1; n4 <= 120; n4++) {
          var no4 = rounds[Math.floor(Math.random() * rounds.length)];
          var id4 = examIdOf('hm', no4);
          var ex4 = EXAMS[id4];
          var q4 = ex4.questions.filter(function (x) { return x.no === n4; })[0];
          if (q4) items.push(makeItem(id4, q4));
        }
      } else if (kind === 'cta') {
        var el = ctaElective();
        var mixSubs = [['재정학', 1], ['세법학개론', 41], ['회계학개론', 1], [el, 41]];
        mixSubs.forEach(function (pair) {
          var sname = pair[0], base = pair[1];
          for (var k = 0; k < 40; k++) {
            var num = base + k;
            var no5 = rounds[Math.floor(Math.random() * rounds.length)];
            var id5 = examIdOf('cta', no5);
            var ex5 = EXAMS[id5];
            var q5 = ex5.questions.filter(function (x) { return x.subject === sname && x.number === num; })[0];
            if (q5) items.push(makeItem(id5, q5));
          }
        });
      } else if (kind === 'cpla') {
        var cel = cplaElective();
        var cmixSubs = [['노동법(1)', 1], ['노동법(2)', 41], ['민법', 1], ['사회보험법', 41], [cel, 81]];
        cmixSubs.forEach(function (pair) {
          var sname = pair[0], base = pair[1];
          for (var k2 = 0; k2 < 40; k2++) {
            var num2 = base + k2;
            var no6 = rounds[Math.floor(Math.random() * rounds.length)];
            var id6 = examIdOf('cpla', no6);
            var ex6 = EXAMS[id6];
            var q6 = ex6.questions.filter(function (x) { return x.subject === sname && x.number === num2; })[0];
            if (q6) items.push(makeItem(id6, q6));
          }
        });
      } else if (kind === 'yc2') {
        var y2els = yc2Electives();
        KINDS.yc2.subjects.forEach(function (sd) {
          if (sd.elective && y2els.indexOf(sd.name) === -1) return;
          for (var k = 0; k < 25; k++) {
            var num = sd.start + k;
            var rno = rounds[Math.floor(Math.random() * rounds.length)];
            var eid = examIdOf('yc2', rno);
            var exx = EXAMS[eid];
            var qq = exx.questions.filter(function (x) { return x.subject === sd.name && x.number === num; })[0];
            if (qq) items.push(makeItem(eid, qq));
          }
        });
      } else if (kind === 'yc3') {
        var y3el2 = yc3Elective();
        KINDS.yc3.subjects.forEach(function (sd) {
          if (sd.elective && sd.name !== y3el2) return;
          for (var k = 0; k < 25; k++) {
            var num = sd.start + k;
            var rno = rounds[Math.floor(Math.random() * rounds.length)];
            var eid = examIdOf('yc3', rno);
            var exx = EXAMS[eid];
            var qq = exx.questions.filter(function (x) { return x.subject === sd.name && x.number === num; })[0];
            if (qq) items.push(makeItem(eid, qq));
          }
        });
      } else if (kind === 'isa') {
        for (var n8 = 1; n8 <= 75; n8++) {
          var no8 = rounds[Math.floor(Math.random() * rounds.length)];
          var id8 = examIdOf('isa', no8);
          var ex8 = EXAMS[id8];
          var q8 = ex8.questions.filter(function (x) { return x.no === n8; })[0];
          if (q8) items.push(makeItem(id8, q8));
        }
      } else if (kind === 'log') {
        for (var n9 = 1; n9 <= 200; n9++) {
          var no9 = rounds[Math.floor(Math.random() * rounds.length)];
          var id9 = examIdOf('log', no9);
          var ex9 = EXAMS[id9];
          var q9 = ex9.questions.filter(function (x) { return x.no === n9; })[0];
          if (q9) items.push(makeItem(id9, q9));
        }
      } else if (kind === 'gd') {
        for (var n10 = 1; n10 <= 80; n10++) {
          var no10 = rounds[Math.floor(Math.random() * rounds.length)];
          var id10 = examIdOf('gd', no10);
          var ex10 = EXAMS[id10];
          var q10 = ex10.questions.filter(function (x) { return x.no === n10; })[0];
          if (q10) items.push(makeItem(id10, q10));
        }
      } else if (kind === 'biz') {
        for (var n11 = 1; n11 <= 125; n11++) {
          var no11 = rounds[Math.floor(Math.random() * rounds.length)];
          var id11 = examIdOf('biz', no11);
          var ex11 = EXAMS[id11];
          var q11 = ex11.questions.filter(function (x) { return x.no === n11; })[0];
          if (q11) items.push(makeItem(id11, q11));
        }
      } else if (kind === 'dmg') {
        for (var n12 = 1; n12 <= 75; n12++) {
          var no12 = rounds[Math.floor(Math.random() * rounds.length)];
          var id12 = examIdOf('dmg', no12);
          var ex12 = EXAMS[id12];
          var q12 = ex12.questions.filter(function (x) { return x.no === n12; })[0];
          if (q12) items.push(makeItem(id12, q12));
        }
      } else if (kind === 'fsm') {
        for (var n13 = 1; n13 <= 125; n13++) {
          var no13 = rounds[Math.floor(Math.random() * rounds.length)];
          var id13 = examIdOf('fsm', no13);
          var ex13 = EXAMS[id13];
          var q13 = ex13.questions.filter(function (x) { return x.no === n13; })[0];
          if (q13) items.push(makeItem(id13, q13));
        }
      } else if (kind === 'cus') {
        for (var n14 = 1; n14 <= 160; n14++) {
          var no14 = rounds[Math.floor(Math.random() * rounds.length)];
          var id14 = examIdOf('cus', no14);
          var ex14 = EXAMS[id14];
          var q14 = ex14.questions.filter(function (x) { return x.no === n14; })[0];
          if (q14) items.push(makeItem(id14, q14));
        }
      } else if (kind === 'pat') {
        for (var n15 = 1; n15 <= 120; n15++) {
          var no15 = rounds[Math.floor(Math.random() * rounds.length)];
          var id15 = examIdOf('pat', no15);
          var ex15 = EXAMS[id15];
          var q15 = ex15.questions.filter(function (x) { return x.no === n15; })[0];
          if (q15) items.push(makeItem(id15, q15));
        }
      } else if (kind === 'agq') {
        for (var n16 = 1; n16 <= 100; n16++) {
          var no16 = rounds[Math.floor(Math.random() * rounds.length)];
          var id16 = examIdOf('agq', no16);
          var ex16 = EXAMS[id16];
          var q16 = ex16.questions.filter(function (x) { return x.no === n16; })[0];
          if (q16) items.push(makeItem(id16, q16));
        }
      } else if (kind === 'tga') {
        for (var n17 = 1; n17 <= 100; n17++) {
          var no17 = rounds[Math.floor(Math.random() * rounds.length)];
          var id17 = examIdOf('tga', no17);
          var ex17 = EXAMS[id17];
          var q17 = ex17.questions.filter(function (x) { return x.no === n17; })[0];
          if (q17) items.push(makeItem(id17, q17));
        }
      } else if (kind === 'adm') {
        for (var n7 = 1; n7 <= 75; n7++) {
          var no7 = rounds[Math.floor(Math.random() * rounds.length)];
          var id7 = examIdOf('adm', no7);
          var ex7 = EXAMS[id7];
          var q7 = ex7.questions.filter(function (x) { return x.no === n7; })[0];
          if (q7) items.push(makeItem(id7, q7));
        }
      } else {
        KINDS.appraiser.subjects.forEach(function (s) {
          for (var i = 0; i < 40; i++) {
            var num = s.start + i;
            var no = rounds[Math.floor(Math.random() * rounds.length)];
            var id = examIdOf('appraiser', no);
            var ex = EXAMS[id];
            var q = ex.questions.filter(function (x) { return x.subject === s.name && x.number === num; })[0];
            if (q) items.push(makeItem(id, q));
          }
        });
      }
      var minutes = KINDS[kind].minutes;
      S.session = {
        id: 'm' + Date.now(),
        examId: kind + '-mix',
        kind: kind,
        mode: 'exam',
        sessionId: 'full',
        label: KINDS[kind].name + ' 3개년 랜덤 모의고사' + (kind === 'yc2' ? ' · ' + yc2Electives().join('·') : ((kind === 'cta' || kind === 'cpla' || kind === 'yc3') ? ' · ' + examElective(kind) : (kind === 'isa' ? ' · ' + isaField() : (kind === 'gd' ? ' · ' + gdTrack() : '')))),
        items: items,
        answers: {},
        flags: {},
        idx: 0,
        submitted: false,
        startAt: Date.now(),
        deadline: Date.now() + minutes * 60000,
        minutes: minutes,
        showUnansweredOnly: false,
        autoSubmitted: false
      };
      S.view = 'quiz';
      track('cbt_exam_start', { exam_id: kind + '-mix', mode: 'exam', session: 'full', question_count: items.length });
      render();
    }).catch(ensureFail);
  }

  function startWrongRetry(filter) {
    filter = filter || {};
    ensureAll().then(function () {
      var wrong = getWrong();
      var keys = Object.keys(wrong).filter(function (k) {
        var w = wrong[k];
        if (filter.onlyQid) return k === filter.onlyQid;
        if (filter.examId) return w.examId === filter.examId;
        if (filter.kind) return kindFromId(w.examId) === filter.kind;
        return true;
      });
      keys.sort(function (a, b) { return (wrong[a].addedAt || 0) - (wrong[b].addedAt || 0); });
      var items = [];
      keys.forEach(function (k) {
        var w = wrong[k];
        var ex = EXAMS[w.examId];
        if (!ex) return;
        var q = ex.questions.filter(function (x) { return x.no === w.no; })[0];
        if (q) items.push(makeItem(w.examId, q));
      });
      if (!items.length) { showToast('오답노트가 비어 있습니다.'); return; }
      S.session = {
        id: 'w' + Date.now(),
        examId: 'wrong',
        kind: filter.kind || null,
        mode: 'wrong',
        sessionId: 'wrong',
        label: '오답노트 다시 풀기',
        items: items,
        answers: {},
        revealed: {},
        idx: 0,
        submitted: false,
        startAt: Date.now(),
        deadline: null,
        showUnansweredOnly: false
      };
      S.view = 'quiz';
      track('cbt_exam_start', { exam_id: filter.examId || filter.kind || 'all', mode: 'wrong', question_count: items.length });
      render();
    }).catch(ensureFail);
  }

  /* =========================================================
     QUIZ VIEW
     ========================================================= */
  function currentItem(sess) { return sess.items[sess.idx]; }
  function currentQ(sess) { return currentItem(sess).q; }
  function currentExamId(sess) { return currentItem(sess).examId; }
  function sessionRoundText(sess) {
    if (EXAMS[sess.examId]) return EXAMS[sess.examId].round;
    if (sess.kind) return sess.mode === 'wrong' ? '오답노트' : '3개년 통합';
    return '';
  }
  function sessionExamName(sess) {
    if (EXAMS[sess.examId]) return EXAMS[sess.examId].name;
    if (sess.kind) return KINDS[sess.kind].name;
    return '오답노트';
  }

  function questionContent(q) {
    var h = '';
    if (q.image) {
      h += '<figure class="q-image"><a href="' + esc(q.image) + '" target="_blank" rel="noopener" aria-label="원문 이미지 크게 보기"><img loading="lazy" src="' + esc(q.image) + '" alt="' + esc(q.subject + ' ' + q.number + '번 원문 이미지') + '"></a><figcaption>공식 시험지 원문 이미지 — 수식·표·그림이 포함된 문항입니다. <a href="' + esc(q.image) + '" target="_blank" rel="noopener">원본 크기로 보기 ↗</a></figcaption></figure>';
      return h;
    }
    if (q.stem) h += '<p class="q-stem">' + esc(q.stem) + '</p>';
    if (q.body && q.body.length) {
      h += '<div class="q-body">' + q.body.map(function (b) { return '<p>' + esc(b) + '</p>'; }).join('') + '</div>';
    }
    if (q.tables && q.tables.length) {
      h += '<div class="q-table-wrap"><table class="q-table"><tbody>' + q.tables.map(function (row, ri) {
        return '<tr>' + row.map(function (c) { return (ri === 0 ? '<th>' + esc(c) + '</th>' : '<td>' + esc(c) + '</td>'); }).join('') + '</tr>';
      }).join('') + '</tbody></table></div>';
    }
    return h;
  }

  function optionsHtml(q, opts) {
    var compact = opts.compact || (q.image && q.options[0] === '①');
    var h = '<ol class="options' + (compact ? ' compact-grid' : '') + '">';
    q.options.forEach(function (txt, i) {
      var v = i + 1;
      var cls = 'option';
      if (compact) cls += ' compact';
      if (opts.selected === v) cls += ' selected';
      var tag = '';
      if (opts.revealed) {
        var correct = isCorrect(q, v);
        if (correct) { cls += ' correct'; tag = '<span class="tag">정답' + (q.special === '전원정답' ? ' 인정' : '') + '</span>'; }
        else if (opts.selected === v) { cls += ' wrong'; tag = '<span class="tag">내 선택</span>'; }
      }
      h += '<li><button type="button" class="' + cls + '" data-action="select-option" data-opt="' + v + '"' + (opts.disabled ? ' disabled' : '') + ' aria-pressed="' + (opts.selected === v ? 'true' : 'false') + '">' +
        '<span class="num" aria-hidden="true">' + MARK[i] + '</span>' +
        (compact ? '' : '<span class="opt-text">' + esc(txt) + '</span>') + tag + '</button></li>';
    });
    return h + '</ol>';
  }

  function quizHtml() {
    var sess = S.session;
    if (!sess) return homeHtml();
    var it = currentItem(sess);
    var q = it.q;
    var total = sess.items.length;
    var idx = sess.idx;
    var isExam = sess.mode === 'exam';
    var revealed = !isExam && sess.revealed[sess.idx];
    var sel = sess.answers[idx];
    var answered = Object.keys(sess.answers).length;
    var unanswered = total - answered;

    // header
    var timerClass = isExam ? 'timer' : 'timer off';
    var timerLabel = isExam ? fmtMMSS((sess.deadline - Date.now()) / 1000) : fmtMMSS((Date.now() - sess.startAt) / 1000);
    var h = '<div class="quiz-shell">' +
      '<div class="quiz-top">' +
        '<div class="quiz-top-row">' +
          '<div class="quiz-title">' + esc(sess.label) + '<small>' + esc(sessionExamName(sess)) + ' · ' + esc(sessionRoundText(sess)) + (isExam ? ' · 제한시간 ' + sess.minutes + '분' : ' · 즉시 채점 연습') + '</small></div>' +
          '<div class="quiz-stats">' +
            '<span class="chip done" id="answeredChip">' + answered + ' / ' + total + '</span>' +
            '<span class="chip ' + (unanswered ? 'unanswered' : 'done') + '" id="unansweredChip">미풀이 ' + unanswered + '</span>' +
            '<span class="' + timerClass + '" id="quizTimer" aria-label="' + (isExam ? '남은 시간' : '경과 시간') + '">' + timerLabel + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="progress-bar" aria-hidden="true"><i id="quizProgress" style="width:' + (total ? (answered / total * 100) : 0) + '%"></i></div>';

    // subject tabs (exam mode with multiple subjects)
    if (isExam) {
      var names = subjectNamesIn(sess.items);
      if (names.length > 1) {
        h += '<div class="subject-tabs" role="tablist" aria-label="과목 빠른 이동">';
        names.forEach(function (name) {
          var first = -1, cnt = 0, aCnt = 0;
          sess.items.forEach(function (ii, i) { if (ii.q.subject === name) { if (first === -1) first = i; cnt++; if (sess.answers[i] != null) aCnt++; } });
          var active = q.subject === name;
          h += '<button type="button" class="subject-tab' + (active ? ' active' : '') + '" data-action="jump" data-qi="' + first + '" role="tab" aria-selected="' + active + '">' + esc(name) + ' <span class="cnt">' + aCnt + '/' + cnt + '</span></button>';
        });
        h += '</div>';
      }
    }
    h += '</div>'; // quiz-top

    var roundPrefix = itemRoundPrefix(it, sess);

    // question card
    h += '<article class="q-card" id="qCard">' +
      '<div class="q-meta">' +
        '<span class="q-subject">' + esc(q.subject) + '</span>' +
        '<span class="q-number">' + (roundPrefix ? '<span class="q-round">' + esc(roundPrefix.trim()) + '</span> ' : '') + esc(q.number) + '번 · 문제 ' + (idx + 1) + ' / ' + total + '</span>' +
        (isExam && sel == null ? '<span class="badge unanswered">미풀이</span>' : '') +
        (q.special ? '<span class="badge special">' + esc(q.special) + ' 처리</span>' : '') +
        (revealed ? (isCorrect(q, sel) ? '<span class="badge correct">정답</span>' : '<span class="badge wrong">오답</span>') : '') +
      '</div>' +
      questionContent(q) +
      optionsHtml(q, { selected: sel, revealed: revealed, disabled: revealed, compact: q.image && q.options[0] === '①' }) +
      (q.special && revealed ? '<div class="feedback special">이 문항은 ' + esc(answerSrc(it.examId)) + '표에서 <strong>' + esc(q.special) + '</strong>으로 처리되었습니다. ' + (q.special === '전원정답' ? MARK[0] + '~' + MARK[q.answer.length - 1] + ' 어느 번호를 골라도 정답으로 인정합니다.' : '공식 정답: ' + esc(answerLabel(q))) + '</div>' : '') +
      (revealed ? '<div class="feedback ' + (isCorrect(q, sel) ? 'ok' : 'no') + '">' +
        (isCorrect(q, sel) ? '<strong>정답입니다.</strong>' : '<strong>오답입니다.</strong> 내 선택: ' + (sel ? MARK[sel - 1] : '없음')) +
        '<div class="ans-line">' + esc(answerSrc(it.examId)) + ': <strong>' + esc(answerLabel(q)) + '</strong>' + (q.special ? ' <span class="badge special">' + esc(q.special) + '</span>' : '') + '</div>' +
        '</div>' : '') +
    '</article>';

    // actions
    var isLast = idx === total - 1;
    h += '<div class="quiz-actions">' +
      '<button type="button" class="btn" data-action="nav" data-dir="prev"' + (idx === 0 ? ' disabled' : '') + '>← 이전</button>' +
      '<div class="mid">' +
        (isExam
          ? '<button type="button" class="btn ghost small" data-action="submit-exam">제출하고 채점</button>'
          : '<button type="button" class="btn ghost small" data-action="finish-practice">' + (isLast ? '결과 보기' : '연습 끝내고 결과 보기') + '</button>') +
      '</div>' +
      (isExam
        ? '<button type="button" class="btn primary" data-action="nav" data-dir="next"' + (isLast ? ' disabled' : '') + '>다음 →</button>'
        : (revealed
            ? (isLast ? '<button type="button" class="btn primary" data-action="finish-practice">결과 보기</button>' : '<button type="button" class="btn primary" data-action="nav" data-dir="next">다음 →</button>')
            : '<button type="button" class="btn" data-action="nav" data-dir="next"' + (isLast ? ' disabled' : '') + '>다음 →</button>')) +
    '</div>';

    // OMR panel
    h += '<details class="omr-panel" id="omrPanel"' + (window.innerWidth >= 760 ? ' open' : '') + '>' +
      '<summary class="omr-head" style="cursor:pointer;list-style:none">' +
        '<h3>OMR 답안 번호 <span class="small-note" style="font-weight:500">· 번호를 누르면 바로 이동</span></h3>' +
        '<div class="omr-legend"><span><i class="on"></i>풀이</span><span><i></i>미풀이</span><span><i class="cur"></i>현재</span></div>' +
      '</summary>' +
      '<div class="omr-toggle-row"><label class="switch"><input type="checkbox" id="omrOnlyUnanswered"' + (sess.showUnansweredOnly ? ' checked' : '') + '> 미풀이 번호만 보기</label>' +
      '<button type="button" class="btn small ghost" data-action="jump-first-unanswered">첫 미풀이로 이동</button></div>' +
      '<div class="omr-grid" id="omrGrid">' + omrGridHtml(sess) + '</div>' +
    '</details>';

    // subject-tail CTA
    var ctaCampaign = campaignOfExamId(it.examId);
    h += (isExam ? ctaBox(ctaCampaign, 'exam', true) : ctaBox(ctaCampaign, 'practice', false));
    h += '</div>';

    // bottom bar
    h += '<div class="bottom-bar"><div class="wrap">' +
      '<button type="button" class="btn" data-action="nav" data-dir="prev"' + (idx === 0 ? ' disabled' : '') + '>이전</button>' +
      '<div class="nav-group">' +
        (isExam
          ? '<button type="button" class="btn primary" data-action="submit-exam">제출·채점</button>'
          : '<button type="button" class="btn primary" data-action="' + (revealed && isLast ? 'finish-practice' : 'nav') + '"' + (revealed && isLast ? '' : ' data-dir="next"') + '>' + (revealed && isLast ? '결과 보기' : (revealed ? '다음 문제' : '다음 →')) + '</button>') +
      '</div>' +
      '<button type="button" class="btn omr-toggle" data-action="toggle-omr">OMR</button>' +
      '<button type="button" class="btn" data-action="nav" data-dir="next"' + (isLast ? ' disabled' : '') + '>다음</button>' +
    '</div></div>';

    return h;
  }

  function omrGridHtml(sess) {
    var h = '';
    var lastSubj = null;
    sess.items.forEach(function (it, i) {
      var q = it.q;
      if (q.subject !== lastSubj) {
        h += '<div class="omr-subject-sep">' + esc(q.subject) + '</div>';
        lastSubj = q.subject;
      }
      var ans = sess.answers[i];
      if (sess.showUnansweredOnly && ans != null) return;
      var cls = 'omr-btn ' + (ans != null ? 'answered' : 'unanswered');
      if (i === sess.idx) cls += ' current';
      var tag = isMultiExamSession(sess) ? itemRoundPrefix(it, sess).trim() + ' ' : '';
      h += '<button type="button" class="' + cls + '" data-action="jump" data-qi="' + i + '" aria-label="' + esc(tag) + (i + 1) + '번 ' + (ans != null ? '풀이함' : '미풀이') + '">' + (i + 1) + '</button>';
    });
    if (!h) h = '<p class="small-note">표시할 번호가 없습니다.</p>';
    return h;
  }

  var timerInterval = null;
  function bindQuizTimer() {
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
    if (!S.session || S.session.mode !== 'exam') return;
    var tick = function () {
      var sess = S.session;
      if (!sess || sess.mode !== 'exam' || sess.submitted) { clearInterval(timerInterval); timerInterval = null; return; }
      var el = document.getElementById('quizTimer');
      if (el) {
        var left = (sess.deadline - Date.now()) / 1000;
        el.textContent = fmtMMSS(left);
        el.classList.toggle('warn', left <= 300);
      }
      if (Date.now() >= sess.deadline) {
        clearInterval(timerInterval); timerInterval = null;
        sess.autoSubmitted = true;
        submitExam(true);
      }
    };
    timerInterval = setInterval(tick, 500);
  }

  function refreshQuizHeader() {
    var sess = S.session; if (!sess) return;
    var total = sess.items.length;
    var answered = Object.keys(sess.answers).length;
    var unanswered = total - answered;
    var ac = document.getElementById('answeredChip'); if (ac) ac.textContent = answered + ' / ' + total;
    var uc = document.getElementById('unansweredChip'); if (uc) { uc.textContent = '미풀이 ' + unanswered; uc.classList.toggle('unanswered', unanswered > 0); uc.classList.toggle('done', unanswered === 0); }
    var pr = document.getElementById('quizProgress'); if (pr) pr.style.width = (total ? answered / total * 100 : 0) + '%';
    var grid = document.getElementById('omrGrid'); if (grid) grid.innerHTML = omrGridHtml(sess);
  }

  /* ---------- selection / navigation ---------- */
  function selectOption(opt) {
    var sess = S.session; if (!sess) return;
    var idx = sess.idx;
    if (sess.mode === 'exam') {
      sess.answers[idx] = opt;
      render(true);
      return;
    }
    // practice / wrong: one-shot immediate grading
    if (sess.revealed[idx]) return;
    sess.answers[idx] = opt;
    sess.revealed[idx] = true;
    var it = sess.items[idx];
    var q = it.q;
    var examId = it.examId;
    var ok = isCorrect(q, opt);
    var wrong = getWrong();
    var key = examId + ':' + q.no;
    if (!ok) {
      if (!wrong[key]) wrong[key] = { examId: examId, no: q.no, subject: q.subject, number: q.number, addedAt: Date.now(), count: 0 };
      wrong[key].count = (wrong[key].count || 0) + 1;
      saveWrong(wrong);
    } else if (sess.mode === 'wrong') {
      var pref = getPref();
      if (pref.removeOnCorrect && wrong[key]) {
        delete wrong[key];
        saveWrong(wrong);
        showToast('맞혔습니다. 오답노트에서 제거했습니다.');
      }
    }
    render(true);
    track('cbt_practice_answer', { exam_id: examId, round: roundNoOfExamId(examId), subject: q.subject, no: q.number, correct: ok });
  }

  function goTo(idx) {
    var sess = S.session; if (!sess) return;
    idx = Math.max(0, Math.min(sess.items.length - 1, idx));
    if (idx === sess.idx) return;
    sess.idx = idx;
    render(false);
  }

  /* =========================================================
     SUBMIT / SCORING
     ========================================================= */
  function computeStats(sess) {
    var bySubj = {};
    var order = [];
    sess.items.forEach(function (it, i) {
      var q = it.q;
      if (!bySubj[q.subject]) { bySubj[q.subject] = { name: q.subject, total: 0, correct: 0, answered: 0 }; order.push(q.subject); }
      var s = bySubj[q.subject];
      s.total++;
      var a = sess.answers[i];
      if (a != null) s.answered++;
      if (isCorrect(q, a)) s.correct++;
    });
    var areas = order.map(function (n) {
      var s = bySubj[n];
      s.score = s.total ? Math.round((s.correct / s.total) * 1000) / 10 : 0;
      s.failed = s.score < 40;
      return s;
    });
    var total = sess.items.length;
    var correct = areas.reduce(function (a, s) { return a + s.correct; }, 0);
    var avg = total ? Math.round((correct / total) * 1000) / 10 : 0;
    /* 관광통역안내사 1차: 과목별 배점비율(국사 40% · 나머지 각 20%)로 환산한 전 과목 점수로 합격 판정 */
    var weighted = false;
    var kdef = KINDS[sess.kind];
    if (sess.mode === 'exam' && kdef && kdef.weighted) {
      var wsum = 0, wall = true;
      kdef.subjects.forEach(function (sd) {
        if (!bySubj[sd.name] || !sd.weight) { wall = false; return; }
        bySubj[sd.name].weight = sd.weight;
        wsum += bySubj[sd.name].score * (sd.weight / 100);
      });
      if (wall) { avg = Math.round(wsum * 10) / 10; weighted = true; }
    }
    var subjects = areas;
    /* 사회복지사 1급: 과락·합격은 8개 영역이 아닌 3개 과목(교시) 단위 (공식: 매 과목 4할 이상 · 전 과목 총점 6할 이상) */
    if (sess.kind === 'sw' && sess.mode === 'exam') {
      var byUnit = {}, uorder = [];
      sess.items.forEach(function (it, i) {
        var q = it.q;
        var sDef = KINDS.sw.sessions.filter(function (x) { return String(x.id) === String(q.session); })[0];
        var uname = sDef ? (sDef.passName || sDef.name) : ((q.session || '') + '교시');
        if (!byUnit[uname]) { byUnit[uname] = { name: uname, total: 0, correct: 0, answered: 0, session: q.session }; uorder.push(uname); }
        var u = byUnit[uname];
        u.total++;
        var a = sess.answers[i];
        if (a != null) u.answered++;
        if (isCorrect(q, a)) u.correct++;
      });
      subjects = uorder.map(function (n) {
        var u = byUnit[n];
        u.score = u.total ? Math.round((u.correct / u.total) * 1000) / 10 : 0;
        u.failed = u.score < 40;
        return u;
      });
    }
    var allAbove40 = subjects.every(function (s) { return s.score >= 40; });
    return { subjects: subjects, areas: (sess.kind === 'sw' && sess.mode === 'exam') ? areas : null, total: total, correct: correct, wrong: total - correct, score: avg, weighted: weighted, allAbove40: allAbove40, passed: allAbove40 && avg >= 60 };
  }

  function submitExam(auto) {
    var sess = S.session; if (!sess || sess.submitted) return;
    var total = sess.items.length;
    var unanswered = total - Object.keys(sess.answers).length;
    if (!auto && unanswered > 0) {
      if (!window.confirm('미풀이 ' + unanswered + '문항이 있습니다. 그래도 제출하고 채점할까요?')) return;
    }
    finalizeSession(auto);
  }

  function finishPractice() {
    var sess = S.session; if (!sess || sess.submitted) return;
    finalizeSession(false);
  }

  function finalizeSession(auto) {
    var sess = S.session; if (!sess || sess.submitted) return;
    sess.submitted = true;
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
    var stats = computeStats(sess);
    sess.stats = stats;
    var durationSec = Math.round((Date.now() - sess.startAt) / 1000);
    sess.durationSec = durationSec;

    // mark wrongs for exam mode (practice/wrong already handled on selection)
    var wrong = getWrong();
    if (sess.mode === 'exam') {
      sess.items.forEach(function (it, i) {
        var q = it.q;
        if (!isCorrect(q, sess.answers[i])) {
          var key = it.examId + ':' + q.no;
          if (!wrong[key]) wrong[key] = { examId: it.examId, no: q.no, subject: q.subject, number: q.number, addedAt: Date.now(), count: 0 };
          wrong[key].count = (wrong[key].count || 0) + 1;
        }
      });
      saveWrong(wrong);
    }

    // record attempt
    var recExamId = sess.mode === 'wrong' ? 'mixed' : sess.examId;
    var recExamName = sess.mode === 'wrong' ? '오답노트' : sessionExamName(sess);
    var record = {
      id: sess.id,
      examId: recExamId,
      kind: sess.kind || attemptKind({ examId: recExamId }),
      examName: recExamName,
      round: sess.mode === 'wrong' ? '' : (EXAMS[sess.examId] ? EXAMS[sess.examId].round : '3개년 통합'),
      mode: sess.mode,
      label: sess.label,
      sessionId: sess.sessionId,
      date: new Date().toISOString(),
      total: stats.total,
      correct: stats.correct,
      score: stats.score,
      passed: sess.mode === 'exam' ? stats.passed : null,
      subjects: stats.subjects,
      durationSec: durationSec,
      autoSubmitted: !!auto
    };
    var arr = getAttempts();
    arr.unshift(record);
    saveAttempts(arr);

    S.view = 'result';
    S.result = { session: sess, record: record };
    track('cbt_exam_complete', {
      exam_id: record.examId, mode: sess.mode, session: sess.sessionId,
      score: stats.score, passed: record.passed, total: stats.total, correct: stats.correct, duration_sec: durationSec
    });
    if (auto) showToast('시험 시간이 종료되어 자동 제출되었습니다.');
    render();
  }

  /* =========================================================
     RESULT VIEW
     ========================================================= */
  function resultHtml() {
    var R = S.result; if (!R) return homeHtml();
    var sess = R.session, stats = sess.stats;
    var isExam = sess.mode === 'exam';
    var resultExamId = (sess.examId && EXAMS[sess.examId]) ? sess.examId : null;
    var pass = stats.passed;
    var badge = isExam
      ? (pass ? '<span class="result-badge">합격 기준 충족</span>' : '<span class="result-badge fail">불합격 기준</span>')
      : '<span class="result-badge" style="background:var(--accent)">연습 결과</span>';
    var isSw = sess.kind === 'sw';
    var isW = !!stats.weighted;
    var swPartial = isSw && sess.sessionId !== 'full' && sess.examId !== 'sw-mix';
    var sub = isExam
      ? (pass ? (isW ? '모든 과목 40점 이상 · 배점비율 환산 60점 이상을 충족했습니다. (국사 40% · 관광자원해설 20% · 관광법규 20% · 관광학개론 20%)' : (isSw ? (swPartial ? '이 교시 40점 이상 · 교시 점수 60점 이상을 충족했습니다. (공식 합격 기준: 3개 과목(교시) 각 40점 이상 + 전 과목 총점 60%)' : '3개 과목(교시) 모두 40점 이상 · 전 과목 총점 60점 이상(200점 만점)을 충족했습니다.') : '모든 과목 40점 이상 · 평균 60점 이상을 충족했습니다.'))
              : (stats.allAbove40 ? (isW ? '배점비율 환산 점수가 60점 미만입니다. (' + stats.score.toFixed(1) + '점)' : (isSw ? '전 과목 총점 60% 미만입니다. (' + stats.score.toFixed(1) + '점)' : '평균 60점 미만입니다. (' + stats.score.toFixed(1) + '점)')) : (isSw ? '40점 미만 과락 과목(교시)이 있습니다.' : '40점 미만 과락 과목이 있습니다.')))
      : '즉시 채점 연습 결과입니다. (합격 판정은 실전 모의고사에서)';

    var h = '<a class="back-link" href="#/">← 홈으로</a>' +
      '<section class="result-hero">' +
        badge +
        '<p class="result-score">' + stats.score.toFixed(1) + '<small>점 · ' + (isW ? '배점 환산' : '평균') + '</small></p>' +
        '<p class="result-sub">' + esc(sess.label) + ' · ' + esc(examRoundFor(sess)) + '</p>' +
        '<p class="result-sub">' + sub + '</p>' +
        '<p class="result-sub">정답 ' + stats.correct + ' / ' + stats.total + ' · 오답/미풀이 ' + stats.wrong + ' · 소요시간 ' + fmtMMSS(sess.durationSec) + (sess.autoSubmitted ? ' · 시간 종료 자동 제출' : '') + '</p>' +
        '<div class="subject-scores">' +
          stats.subjects.map(function (s) {
            return '<div class="score-row' + (isExam && s.failed ? ' failed' : '') + '">' +
              '<div class="score-top"><strong>' + esc(s.name) + '</strong><span class="pts">' + s.score.toFixed(1) + '점</span></div>' +
              '<div class="score-bar"><i style="width:' + Math.min(100, s.score) + '%"></i></div>' +
              '<div class="score-meta">정답 ' + s.correct + ' / ' + s.total + ' · 답안 ' + s.answered + ' · ' + (s.score < 40 ? '40점 미만(과락 기준)' : '40점 이상') + (isW && s.weight ? ' · 배점 ' + s.weight + '%' : '') + '</div>' +
            '</div>';
          }).join('') +
        '</div>' +
        (stats.areas ? '<p class="small-note mt-8"><strong>영역별 점수</strong> — ' + stats.areas.map(function (a) { return esc(a.name) + ' ' + a.score.toFixed(1) + '점'; }).join(' · ') + '</p>' : '') +
        (isExam && sess.kind === 'appraiser' && sess.sessionId !== 'full' && sess.examId !== 'appraiser-mix' ? '<p class="small-note mt-8">※ 교시별 응시는 해당 교시 과목 평균으로 판정했습니다. 공식 시험은 5과목 전체 평균 60점 기준입니다.</p>' : '') +
        (isExam && sess.kind === 'realtor2' && sess.sessionId !== 'full' && sess.examId !== 'realtor2-mix' ? '<p class="small-note mt-8">※ 교시별 응시는 해당 교시 과목 평균으로 판정했습니다. 공식 시험은 3과목 전체 평균 60점 기준입니다.</p>' : '') +
        (isExam && sess.kind === 'sw' && sess.sessionId !== 'full' && sess.examId !== 'sw-mix' ? '<p class="small-note mt-8">※ 교시별 응시는 그 교시 과목(영역)의 40점 이상·60점 기준으로 미리 본 것입니다. 공식 시험은 3개 과목(교시) 각 40점 이상 + 전 과목 총점 60점(200점 중 120점) 기준입니다.</p>' : '') +
        (isExam && sess.kind === 'hm' && sess.sessionId !== 'full' && sess.examId !== 'hm-mix' ? '<p class="small-note mt-8">※ 교시별 응시는 해당 교시 과목 평균으로 판정했습니다. 공식 시험은 3과목 전체 평균 60점 기준입니다.</p>' : '') +
        (isExam && sess.kind === 'cta' && sess.sessionId !== 'full' && sess.examId !== 'cta-mix' ? '<p class="small-note mt-8">※ 교시별 응시는 해당 교시 과목 평균으로 판정했습니다. 공식 시험은 4과목(재정학·세법학개론·회계학개론·선택법) 전체 평균 60점 기준입니다.</p>' : '') +
        (isExam && sess.kind === 'cpla' && sess.sessionId !== 'full' && sess.examId !== 'cpla-mix' ? '<p class="small-note mt-8">※ 교시별 응시는 해당 교시 과목 평균으로 판정했습니다. 공식 시험은 5과목(노동법(1)·노동법(2)·민법·사회보험법·선택과목) 전체 평균 60점 기준입니다.</p>' : '') +
        (isExam && sess.kind === 'log' && sess.sessionId !== 'full' && sess.examId !== 'log-mix' ? '<p class="small-note mt-8">※ 교시별 응시는 해당 교시 과목 평균으로 판정했습니다. 공식 시험은 5과목(물류관리론·화물운송론·국제물류론·보관하역론·물류관련법규) 전체 평균 60점 기준입니다.</p>' : '') +
        (isExam && sess.kind === 'cus' && sess.sessionId !== 'full' && sess.examId !== 'cus-mix' ? '<p class="small-note mt-8">※ 교시별 응시는 해당 교시 과목 평균으로 판정했습니다. 공식 시험은 4과목(관세법개론·무역영어·내국소비세법·회계학) 전체 평균 60점 기준입니다.</p>' : '') +
        (isExam && sess.kind === 'pat' && sess.sessionId !== 'full' && sess.examId !== 'pat-mix' ? '<p class="small-note mt-8">※ 교시별 응시는 해당 교시 과목 점수·과락(40점)만 확인한 것입니다. 공식 1차는 3과목(산업재산권법·민법개론·자연과학개론) 각 40점 이상 + 전 과목 평균 60점 이상을 받은 사람 중 총점 순 상대평가입니다.</p>' : '') +
        (sess.kind === 'gd' ? '<p class="small-note mt-8 gd-answer-note">※ 2026년 제28회는 <strong>공식 가답안 기준</strong>입니다. 최종정답은 2026-12-31 발표 예정이며, 발표 후 대조·갱신합니다. 2025년 제27회·2024년 제26회는 공식 최종정답 기준입니다. 경비지도사 1차는 일반경비지도사·기계경비지도사 공통입니다.</p>' : '') +
        (sess.kind === 'biz' ? '<p class="small-note mt-8">※ 경영지도사 1차는 5과목(중소기업관계법령·회계학개론·경영학·기업진단론·조사방법론) 각 25문항·문제당 4점, 125문항·125분 단일 교시이며 4개 분야(인적자원관리·재무관리·생산관리·마케팅) 공통입니다. 공식 최종정답 기준입니다.</p>' : '') +
        (sess.kind === 'dmg' ? '<p class="small-note mt-8">※ 손해평가사 1차는 3과목(상법(보험편)·농어업재해보험법령·재배학 및 원예작물학) 각 25문항·문제당 4점, 75문항·90분 단일 교시(객관식 4지택일형)입니다. 공식 최종정답 기준이며 2차 주관식은 수록하지 않았습니다.</p>' : '') +
        (sess.kind === 'fsm' ? '<p class="small-note mt-8">※ 소방시설관리사 1차는 5과목(소방안전관리론 및 화재역학·소방수리학·약제화학 및 소방전기·소방관련법령·위험물의 성질·상태 및 시설기준·소방시설의 구조원리) 각 25문항·문제당 4점, 125문항·125분 단일 교시(객관식 4지택일형)입니다. 공식 최종정답 기준이며 2차 논술형은 수록하지 않았습니다. 2027년부터는 4과목 체계로 개편 예정입니다.</p>' : '') +
        (sess.kind === 'cus' ? '<p class="small-note mt-8">※ 관세사 1차는 1교시 관세법개론·무역영어 80문항·80분, 2교시 내국소비세법·회계학 80문항·80분(과목당 40문항·문제당 2.5점, 객관식 5지택일형)으로 총 160문항·160분입니다. 공식 최종정답 기준이며 2차 논술형은 수록하지 않았습니다.</p>' : '') +
        (sess.kind === 'pat' ? '<p class="small-note mt-8">※ 변리사 1차는 1교시 산업재산권법 40문항·70분, 2교시 민법개론 40문항·70분, 3교시 자연과학개론 40문항·60분(과목당 40문항·문제당 2.5점, 객관식 5지택일형)으로 총 120문항·200분입니다. 공식 최종정답 기준이며 2차 논술형은 수록하지 않았습니다. 실제 합격은 영어 기준점수 충족 후 과목별 40점 이상·평균 60점 이상을 받은 사람 중 총점 순 상대평가입니다.</p>' : '') +
        (sess.kind === 'agq' ? '<p class="small-note mt-8">※ 농산물품질관리사 1차는 1교시 단일 시험(09:30~11:30, 120분)으로 관계법령·원예작물학·수확 후 품질관리론·농산물유통론 각 25문항·문제당 4점, 100문항(객관식 4지택일형)입니다. 공식 최종정답 기준이며 2차 주관식(단답형·서술형)은 수록하지 않았습니다.</p>' : '') +
        (sess.kind === 'tga' ? '<p class="small-note mt-8">※ 관광통역안내사 1차는 1교시 단일 시험(09:30~11:10, 100분)으로 국사·관광자원해설·관광법규·관광학개론 각 25문항, 100문항(객관식 4지택일형)입니다. 배점비율은 국사 40%, 관광자원해설·관광법규·관광학개론 각 20%이며, 이 페이지는 매 과목 40점 이상(과락)과 배점비율로 환산한 전 과목 점수 60점 이상으로 합격 여부를 판정합니다. 공식 최종정답 기준이며 2차 면접시험은 수록하지 않았습니다.</p>' : '') +
        (isExam && (sess.kind === 'yc2' || sess.kind === 'yc3') && sess.sessionId !== 'full' && !/-mix$/.test(sess.examId || '') ? '<p class="small-note mt-8">※ 교시별 응시는 해당 교시 과목 평균으로 판정했습니다. 공식 시험은 6과목(2급: 필수 4 + 선택 2 / 3급: 필수 5 + 선택 1) 전체 평균 60점 기준입니다.</p>' : '') +
        '<div class="result-actions">' +
          '<button class="btn primary" data-action="retry-wrong-session">오답 다시 풀기</button>' +
          (resultExamId ? '<button class="btn" data-action="open-exam" data-exam="' + esc(resultExamId) + '">다른 모의고사</button>' : '') +
          '<a class="btn ghost" href="#/">홈으로</a>' +
        '</div>' +
      '</section>';

    var ctaCampaign = resultExamId ? resultExamId : campaignOfExamId(sess.examId);
    h += ctaBox(ctaCampaign, 'result', false);

    // review controls
    var wrongCount = stats.wrong;
    h += '<div class="section-title"><h2>문항별 정답 확인</h2>' +
      '<label class="switch"><input type="checkbox" id="reviewWrongOnly"> 틀린 문항만 보기 (' + wrongCount + ')</label></div>';
    h += '<div class="review-list" id="reviewList">' + reviewListHtml(sess, false) + '</div>';
    h += '<p class="center mt-16"><button class="btn" data-action="retry-wrong-session">틀린 문제만 다시 풀기</button> <a class="btn ghost" href="#/">홈으로</a></p>';
    return h;
  }

  function examRoundFor(sess) {
    if (sess.kind === 'isa' && /-mix$/.test(sess.examId || '')) return '2026년 제16회 · 2025년 제15회 · 2024년 제14회 랜덤';
    if (sess.kind === 'isa' && /3y$/.test(sess.examId || '')) return '제16·15·14회 3개년';
    if (sess.kind === 'biz' && /-mix$/.test(sess.examId || '')) return '2026년 제41회 · 2025년 제40회 · 2024년 제39회 랜덤';
    if (sess.kind === 'biz' && /3y$/.test(sess.examId || '')) return '제41·40·39회 3개년';
    if (sess.kind === 'dmg' && /-mix$/.test(sess.examId || '')) return '2026년 제12회 · 2025년 제11회 · 2024년 제10회 랜덤';
    if (sess.kind === 'dmg' && /3y$/.test(sess.examId || '')) return '제12·11·10회 3개년';
    if (sess.kind === 'fsm' && /-mix$/.test(sess.examId || '')) return '2026년 제26회 · 2025년 제25회 · 2024년 제24회 랜덤';
    if (sess.kind === 'fsm' && /3y$/.test(sess.examId || '')) return '제26·25·24회 3개년';
    if (sess.kind === 'cus' && /-mix$/.test(sess.examId || '')) return '2026년 제43회 · 2025년 제42회 · 2024년 제41회 랜덤';
    if (sess.kind === 'cus' && /3y$/.test(sess.examId || '')) return '제43·42·41회 3개년';
    if (sess.kind === 'pat' && /-mix$/.test(sess.examId || '')) return '2026년 제63회 · 2025년 제62회 · 2024년 제61회 랜덤';
    if (sess.kind === 'pat' && /3y$/.test(sess.examId || '')) return '제63·62·61회 3개년';
    if (sess.kind === 'agq' && /-mix$/.test(sess.examId || '')) return '2026년 제23회 · 2025년 제22회 · 2024년 제21회 랜덤';
    if (sess.kind === 'agq' && /3y$/.test(sess.examId || '')) return '제23·22·21회 3개년';
    if (sess.kind === 'tga' && /-mix$/.test(sess.examId || '')) return '2026년 제26회 · 2025년 제25회 · 2024년 제24회 랜덤';
    if (sess.kind === 'tga' && /3y$/.test(sess.examId || '')) return '제26·25·24회 3개년';
    if (sess.kind === 'gd' && /-mix$/.test(sess.examId || '')) return '2026년 제28회 · 2025년 제27회 · 2024년 제26회 랜덤';
    if (sess.kind === 'gd' && /3y$/.test(sess.examId || '')) return '제28·27·26회 3개년';
    if (sess.kind === 'log' && /-mix$/.test(sess.examId || '')) return '2026년 제30회 · 2025년 제29회 · 2024년 제28회 랜덤';
    if (sess.kind === 'log' && /3y$/.test(sess.examId || '')) return '제30·29·28회 3개년';
    if (sess.mode === 'wrong') {
      var ids = {};
      sess.items.forEach(function (it) { ids[it.examId] = 1; });
      var ks = Object.keys(ids);
      if (ks.length === 1 && EXAMS[ks[0]]) return EXAMS[ks[0]].round;
      return '오답노트 다시 풀기';
    }
    if (EXAMS[sess.examId]) return EXAMS[sess.examId].round;
    if (/-mix$/.test(sess.examId || '')) return sess.kind === 'sw' ? '2026년 제24회 · 2025년 제23회 · 2024년 제22회 랜덤' : (sess.kind === 'hm' ? '2026년 제29회 · 2025년 제28회 · 2024년 제27회 랜덤' : (sess.kind === 'cta' ? '2026년 제63회 · 2025년 제62회 · 2024년 제61회 랜덤' : (sess.kind === 'cpla' ? '2026년 제35회 · 2025년 제34회 · 2024년 제33회 랜덤' : (sess.kind === 'adm' ? '2026년 제14회 · 2025년 제13회 · 2024년 제12회 랜덤' : ((sess.kind === 'yc2' || sess.kind === 'yc3') ? '2026년 제25회 · 2025년 제24회 · 2024년 제23회 랜덤' : '2026년 제37회 · 2025년 제36회 · 2024년 제35회 랜덤')))));
    if (/3y$/.test(sess.examId || '')) return sess.kind === 'sw' ? '제24·23·22회 3개년' : (sess.kind === 'hm' ? '제29·28·27회 3개년' : (sess.kind === 'cta' ? '제63·62·61회 3개년' : (sess.kind === 'cpla' ? '제35·34·33회 3개년' : (sess.kind === 'adm' ? '제14·13·12회 3개년' : ((sess.kind === 'yc2' || sess.kind === 'yc3') ? '제25·24·23회 3개년' : '제37·36·35회 3개년')))));
    return '';
  }
  function reviewListHtml(sess, wrongOnly) {
    var h = '';
    var multi = isMultiExamSession(sess);
    sess.items.forEach(function (it, i) {
      var q = it.q;
      var examId = it.examId;
      var a = sess.answers[i];
      var ok = isCorrect(q, a);
      if (wrongOnly && ok) return;
      var statusCls = ok ? '' : (a == null ? ' blank' : ' wrong');
      var statusBadge = ok ? '<span class="badge correct">정답</span>' : (a == null ? '<span class="badge unanswered">미풀이</span>' : '<span class="badge wrong">오답</span>');
      var rp = multi ? roundShortOfExamId(examId) + ' ' : '';
      h += '<details class="review-card' + statusCls + '" data-review-exam="' + examId + '" data-review-no="' + q.no + '" data-review-idx="' + i + '">' +
        '<summary>' +
          '<span class="q-subject">' + esc(q.subject) + '</span>' +
          '<span>' + esc(rp + q.number + '번') + '</span>' +
          statusBadge +
          (q.special ? '<span class="badge special">' + esc(q.special) + '</span>' : '') +
          '<span class="small-note" style="font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%">' + esc((q.stem || q.textStem || '').slice(0, 46)) + '</span>' +
          '<span class="arrow" aria-hidden="true">›</span>' +
        '</summary>' +
        '<div class="review-body" data-loaded="0"></div>' +
      '</details>';
    });
    return h || '<p class="small-note">표시할 문항이 없습니다.</p>';
  }

  function fillReviewBody(detailsEl) {
    var body = detailsEl.querySelector('.review-body');
    if (!body || body.getAttribute('data-loaded') === '1') return;
    var sess = S.result && S.result.session;
    if (!sess) return;
    var i = Number(detailsEl.getAttribute('data-review-idx'));
    var it = sess.items[i];
    var q = it.q;
    var a = sess.answers[i];
    var ok = isCorrect(q, a);
    var rp = isMultiExamSession(sess) ? roundShortOfExamId(it.examId) + ' ' : '';
    body.innerHTML =
      questionContent(q) +
      optionsHtml(q, { selected: a, revealed: true, disabled: true, compact: q.image && q.options[0] === '①' }) +
      '<p class="review-answer">' + esc(rp) + (a != null ? MARK[a - 1] : '미풀이') + ' · ' + esc(answerSrc(it.examId)) + ': <span class="' + (ok ? 'ok' : 'no') + '">' + esc(answerLabel(q)) + '</span></p>' +
      (q.special ? '<div class="feedback special">' + esc(answerSrc(it.examId)) + '표에서 <strong>' + esc(q.special) + '</strong>으로 처리된 문항입니다.</div>' : '');
    body.setAttribute('data-loaded', '1');
  }

  /* =========================================================
     WRONG NOTE VIEW
     ========================================================= */
  var EXAM_GROUP_ORDER = ['realtor37', 'realtor36', 'realtor35', 'realtor2_37', 'realtor2_36', 'realtor2_35', 'appraiser37', 'appraiser36', 'appraiser35', 'sw_24', 'sw_23', 'sw_22', 'hm_29', 'hm_28', 'hm_27', 'cta_63', 'cta_62', 'cta_61', 'cpla_35', 'cpla_34', 'cpla_33', 'adm_14', 'adm_13', 'adm_12', 'yc2_25', 'yc2_24', 'yc2_23', 'yc3_25', 'yc3_24', 'yc3_23', 'isa_16', 'isa_15', 'isa_14', 'log_30', 'log_29', 'log_28', 'gd_28', 'gd_27', 'gd_26', 'biz_41', 'biz_40', 'biz_39', 'dmg_12', 'dmg_11', 'dmg_10', 'fsm_26', 'fsm_25', 'fsm_24', 'cus_43', 'cus_42', 'cus_41', 'pat_63', 'pat_62', 'pat_61', 'agq_23', 'agq_22', 'agq_21', 'tga_26', 'tga_25', 'tga_24'];

  function wrongHtml() {
    var wrong = getWrong();
    var pref = getPref();
    var keys = Object.keys(wrong).sort(function (a, b) { return (wrong[b].addedAt || 0) - (wrong[a].addedAt || 0); });
    var h = '<a class="back-link" href="#/">← 홈으로</a>' +
      '<div class="page-head"><div><h1>오답노트 <span class="small-note">' + keys.length + '문항</span></h1>' +
      '<p>틀린 문항은 이 브라우저에 자동 저장됩니다. 회차·과목·번호(예: 36회 42번)와 함께 표시되며, 틀린 문제만 모아 다시 풀고 맞히면 제거할 수 있습니다.</p></div></div>' +
      '<div class="note-card" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:space-between">' +
        '<label class="switch"><input type="checkbox" id="prefRemoveOnCorrect"' + (pref.removeOnCorrect ? ' checked' : '') + '> 다시 풀다가 맞히면 오답노트에서 자동 제거</label>' +
        (keys.length ? '<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn primary small" data-action="retry-all-wrong">전체 다시 풀기</button>' +
          '<button class="btn small danger-outline" data-action="clear-wrong">전체 비우기</button></div>' : '') +
      '</div>';

    if (!keys.length) {
      h += '<div class="wrong-empty" style="margin-top:16px"><strong>아직 저장된 오답이 없습니다</strong>실전 모의고사나 과목별 연습에서 틀린 문항이 여기에 모입니다.<br><a class="btn primary mt-16" href="#/">모의고사 시작하기</a></div>';
      return h;
    }

    if (!(isLoaded('realtor', 36) && isLoaded('realtor', 35) && LOADED_R2[37] && LOADED_R2[36] && LOADED_R2[35] && isLoaded('sw', 24) && isLoaded('sw', 23) && isLoaded('sw', 22) && isLoaded('hm', 29) && isLoaded('hm', 28) && isLoaded('hm', 27) && isLoaded('cta', 63) && isLoaded('cta', 62) && isLoaded('cta', 61) && isLoaded('cpla', 35) && isLoaded('cpla', 34) && isLoaded('cpla', 33) && isLoaded('adm', 14) && isLoaded('adm', 13) && isLoaded('adm', 12) && isLoaded('yc2', 25) && isLoaded('yc2', 24) && isLoaded('yc2', 23) && isLoaded('yc3', 25) && isLoaded('yc3', 24) && isLoaded('yc3', 23) && isLoaded('isa', 16) && isLoaded('isa', 15) && isLoaded('isa', 14) && isLoaded('log', 30) && isLoaded('log', 29) && isLoaded('log', 28) && isLoaded('gd', 28) && isLoaded('gd', 27) && isLoaded('gd', 26) && isLoaded('biz', 41) && isLoaded('biz', 40) && isLoaded('biz', 39) && isLoaded('dmg', 12) && isLoaded('dmg', 11) && isLoaded('dmg', 10) && isLoaded('fsm', 26) && isLoaded('fsm', 25) && isLoaded('fsm', 24) && isLoaded('cus', 43) && isLoaded('cus', 42) && isLoaded('cus', 41) && isLoaded('pat', 63) && isLoaded('pat', 62) && isLoaded('pat', 61) && isLoaded('agq', 23) && isLoaded('agq', 22) && isLoaded('agq', 21) && isLoaded('tga', 26) && isLoaded('tga', 25) && isLoaded('tga', 24))) {
      h += '<div class="wrong-empty" style="margin-top:16px"><strong>오답노트를 불러오는 중입니다…</strong>3개년 회차 데이터를 준비하고 있습니다.</div>';
      return h;
    }

    var groups = EXAM_GROUP_ORDER.concat(keys.map(function (k) { return wrong[k].examId; }).filter(function (id, i, arr) { return EXAM_GROUP_ORDER.indexOf(id) === -1 && arr.indexOf(id) === i; }));
    groups.forEach(function (examId) {
      var ks = keys.filter(function (k) { return wrong[k].examId === examId; });
      if (!ks.length) return;
      var ex = EXAMS[examId];
      if (!ex) return;
      var no = roundNoOfExamId(examId);
      h += '<section class="wrong-group" data-exam="' + esc(examId) + '"><h2>' + esc(ex.name) + ' · ' + esc(ex.round) + (ex.answerStatus === '가답안' ? ' · 가답안 기준' : '') + ' <span class="small-note">' + ks.length + '문항</span>' +
        '<button class="btn small primary" data-action="retry-wrong-exam" data-exam="' + examId + '">이 회차 오답만 다시 풀기</button></h2>';
      ks.forEach(function (k) {
        var w = wrong[k];
        var q = ex.questions.filter(function (x) { return x.no === w.no; })[0];
        if (!q) return;
        var wl = no + '회 ' + w.number + '번';
        if (ex.kind === 'sw') wl = no + '회 ' + q.session + '교시 ' + w.number + '번';
        if (ex.kind === 'hm') wl = no + '회 ' + q.session + '교시 ' + w.number + '번';
        if (ex.kind === 'cta') wl = no + '회 ' + q.session + '교시 ' + w.number + '번';
        if (ex.kind === 'cpla') wl = no + '회 ' + q.session + '교시 ' + w.number + '번';
        if (ex.kind === 'yc2' || ex.kind === 'yc3') wl = no + '회 ' + q.session + '교시 ' + w.number + '번';
        if (ex.kind === 'log') wl = no + '회 ' + q.session + '교시 ' + w.number + '번';
        if (ex.kind === 'cus') wl = no + '회 ' + q.session + '교시 ' + w.number + '번';
        if (ex.kind === 'pat') wl = no + '회 ' + q.session + '교시 ' + w.number + '번';
        if (ex.kind === 'gd') wl = no + '회 ' + w.number + '번' + (ex.answerStatus === '가답안' ? ' (가답안)' : '');
        if (ex.kind === 'biz') wl = no + '회 ' + w.number + '번';
        h += '<div class="wrong-item">' +
          '<div class="wi-main"><div class="wi-meta">' + esc(wl) + ' · ' + esc(w.subject) + (q.special ? ' · ' + esc(q.special) : '') + '</div>' +
          '<div class="wi-stem">' + esc((q.stem || q.textStem || '').slice(0, 140)) + '</div>' +
          '<div class="wi-time">' + esc(fmtDate(new Date(w.addedAt).toISOString())) + ' 저장 · 틀린 횟수 ' + (w.count || 1) + '회</div></div>' +
          '<div class="wi-actions">' +
            '<button class="btn small primary" data-action="retry-one-wrong" data-qid="' + esc(k) + '">다시 풀기</button>' +
            '<button class="btn small danger-outline" data-action="remove-wrong" data-qid="' + esc(k) + '">제거</button>' +
          '</div>' +
        '</div>';
      });
      h += '</section>';
    });
    h += '<div class="mt-16">' + ctaBox('realtor3y', 'wrongnote', true) + ctaBox('realtor2_3y', 'wrongnote', true) + ctaBox('appraiser3y', 'wrongnote', true) + ctaBox('sw3y', 'wrongnote', true) + ctaBox('hm3y', 'wrongnote', true) + ctaBox('cta3y', 'wrongnote', true) + ctaBox('cpla3y', 'wrongnote', true) + ctaBox('adm3y', 'wrongnote', true) + ctaBox('yc23y', 'wrongnote', true) + ctaBox('yc33y', 'wrongnote', true) + ctaBox('isa3y', 'wrongnote', true) + ctaBox('log3y', 'wrongnote', true) + ctaBox('gd3y', 'wrongnote', true) + ctaBox('biz3y', 'wrongnote', true) + ctaBox('dmg3y', 'wrongnote', true) + ctaBox('fsm3y', 'wrongnote', true) + ctaBox('cus3y', 'wrongnote', true) + ctaBox('pat3y', 'wrongnote', true) + ctaBox('agq3y', 'wrongnote', true) + ctaBox('tga3y', 'wrongnote', true) + '</div>';
    return h;
  }

  /* =========================================================
     EVENT HANDLERS
     ========================================================= */
  document.addEventListener('click', function (ev) {
    var el = ev.target && ev.target.closest ? ev.target.closest('[data-action]') : null;
    if (!el) return;
    var action = el.getAttribute('data-action');

    if (action === 'set-round') {
      var kind = el.getAttribute('data-kind');
      var rno = el.getAttribute('data-round');
      if (kind && rno) { S.round[kind] = rno; var pr = getPref(); pr.rounds[kind] = rno; savePref(pr); render(true); }
    } else if (action === 'set-cta-elective') {
      var elv = el.getAttribute('data-elective');
      if (elv && KINDS.cta.electives.indexOf(elv) !== -1) { S.ctaElective = elv; var pe = getPref(); pe.ctaElective = elv; savePref(pe); render(true); }
    } else if (action === 'set-cpla-elective') {
      var elvc = el.getAttribute('data-elective');
      if (elvc && KINDS.cpla.electives.indexOf(elvc) !== -1) { S.cplaElective = elvc; var pc = getPref(); pc.cplaElective = elvc; savePref(pc); render(true); }
    } else if (action === 'set-yc3-elective') {
      var elv3 = el.getAttribute('data-elective');
      if (elv3 && KINDS.yc3.electives.indexOf(elv3) !== -1) { S.yc3Elective = elv3; var p3 = getPref(); p3.yc3Elective = elv3; savePref(p3); render(true); }
    } else if (action === 'toggle-yc2-elective') {
      var elv2 = el.getAttribute('data-elective');
      if (elv2 && KINDS.yc2.electives.indexOf(elv2) !== -1) {
        var cur2 = yc2Electives();
        if (cur2.indexOf(elv2) !== -1) {
          showToast('2교시 선택과목 2개 중 하나입니다. 다른 과목을 누르면 바뀝니다.');
        } else {
          cur2.shift(); cur2.push(elv2);
          S.yc2Electives = cur2;
          var p2 = getPref(); p2.yc2Electives = cur2; savePref(p2);
          render(true);
        }
      }
    } else if (action === 'set-isa-field') {
      var isaf = el.getAttribute('data-field');
      if (isaf && KINDS.isa.fields.indexOf(isaf) !== -1) { S.isaField = isaf; var pi = getPref(); pi.isaField = isaf; savePref(pi); render(true); }
    } else if (action === 'set-gd-track') {
      var gdt = el.getAttribute('data-track');
      if (gdt && KINDS.gd.tracks.indexOf(gdt) !== -1) { S.gdTrack = gdt; var pg = getPref(); pg.gdTrack = gdt; savePref(pg); render(true); }
    } else if (action === 'open-exam') {
      S.chooserExam = el.getAttribute('data-exam');
      S.view = 'chooser';
      render();
    } else if (action === 'start-exam') {
      startExam(el.getAttribute('data-exam'), el.getAttribute('data-session'));
    } else if (action === 'start-practice') {
      startPractice(el.getAttribute('data-exam'), el.getAttribute('data-subject'));
    } else if (action === 'start-practice3y') {
      startPractice3y(el.getAttribute('data-kind'), el.getAttribute('data-subject'));
    } else if (action === 'start-mixed') {
      startMixed(el.getAttribute('data-kind'));
    } else if (action === 'select-option') {
      selectOption(Number(el.getAttribute('data-opt')));
    } else if (action === 'nav') {
      var dir = el.getAttribute('data-dir');
      if (dir === 'next') goTo(S.session.idx + 1); else goTo(S.session.idx - 1);
    } else if (action === 'jump') {
      var qi = Number(el.getAttribute('data-qi'));
      if (!isNaN(qi)) goTo(qi);
    } else if (action === 'jump-first-unanswered') {
      var sess = S.session; if (!sess) return;
      for (var i = 0; i < sess.items.length; i++) { if (sess.answers[i] == null) { goTo(i); return; } }
      showToast('미풀이 문항이 없습니다.');
    } else if (action === 'toggle-omr') {
      var d = document.getElementById('omrPanel');
      if (d) { d.open = !d.open; d.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    } else if (action === 'submit-exam') {
      submitExam(false);
    } else if (action === 'finish-practice') {
      finishPractice();
    } else if (action === 'retry-wrong-session') {
      if (!S.result) return;
      var rs = S.result.session;
      if (rs.examId === 'wrong') { startWrongRetry({ kind: rs.kind || null }); }
      else if (parseExamId(rs.examId)) startWrongRetry({ examId: rs.examId });
      else startWrongRetry({ kind: rs.kind || null });
    } else if (action === 'retry-wrong-exam') {
      startWrongRetry({ examId: el.getAttribute('data-exam') });
    } else if (action === 'retry-one-wrong') {
      startWrongRetry({ onlyQid: el.getAttribute('data-qid') });
    } else if (action === 'retry-all-wrong') {
      startWrongRetry({});
    } else if (action === 'remove-wrong') {
      var w = getWrong(); var k = el.getAttribute('data-qid');
      if (w[k]) { delete w[k]; saveWrong(w); render(); showToast('오답노트에서 제거했습니다.'); }
    } else if (action === 'clear-wrong') {
      if (window.confirm('오답노트 전체를 비울까요?')) { saveWrong({}); render(); }
    }
  });

  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (!t) return;
    if (t.id === 'omrOnlyUnanswered') {
      if (S.session) { S.session.showUnansweredOnly = !!t.checked; var g = document.getElementById('omrGrid'); if (g) g.innerHTML = omrGridHtml(S.session); }
    } else if (t.id === 'prefRemoveOnCorrect') {
      var p = getPref(); p.removeOnCorrect = !!t.checked; savePref(p); showToast(t.checked ? '맞히면 자동 제거합니다.' : '맞혀도 오답노트에 남깁니다.');
    } else if (t.id === 'reviewWrongOnly') {
      var sess = S.result && S.result.session; var list = document.getElementById('reviewList');
      if (sess && list) list.innerHTML = reviewListHtml(sess, !!t.checked);
    }
  });

  // lazy build review bodies when opened
  document.addEventListener('toggle', function (ev) {
    var t = ev.target;
    if (t && t.classList && t.classList.contains('review-card') && t.open) fillReviewBody(t);
  }, true);

  /* =========================================================
     DEEP LINK (?exam=<시험 키 | 회차 examId>) + HASH ROUTING (#/wrong)
     · ?exam=sw        → 해당 시험의 최신 회차 선택 화면
     · ?exam=sw_24     → 지정 회차 선택 화면 (?exam=sw24 도 동일)
     · 없음/잘못된 값 → 오류 없이 홈
     · utm_* 등 다른 쿼리 파라미터는 건드리지 않는다(mn-tracker.js 가 초기 로드 시 수집).
     ========================================================= */
  function latestExamIdOfKind(kind) {
    if (!Object.prototype.hasOwnProperty.call(KINDS, kind)) return null;
    var rounds = roundsForKind(kind);
    if (!rounds || !rounds.length) return null;
    return examIdOf(kind, rounds[0].no);
  }
  function resolveExamParam(raw) {
    if (raw == null) return null;
    var v = String(raw).replace(/^\s+|\s+$/g, '');
    if (!v) return null;
    if (Object.prototype.hasOwnProperty.call(KINDS, v)) return latestExamIdOfKind(v);
    var p = parseExamId(v);
    return p ? examIdOf(p.kind, p.no) : null;
  }
  function examParamValue() {
    try { return new URLSearchParams(location.search).get('exam'); } catch (e) { return null; }
  }
  // ── ?exam= 딥링크 메타: 시험별 제목·설명·canonical·og 를 갱신한다(검색 크롤러·공유 미리보기용).
  var BASE_META = null;
  function metaContent(sel) { var el = document.querySelector(sel); return el ? (el.getAttribute('content') || '') : ''; }
  function setMetaContent(sel, value) { var el = document.querySelector(sel); if (el && value != null) el.setAttribute('content', value); }
  function snapshotBaseMeta() {
    BASE_META = {
      title: document.title,
      desc: metaContent('meta[name="description"]'),
      keywords: metaContent('meta[name="keywords"]'),
      ogTitle: metaContent('meta[property="og:title"]'),
      ogDesc: metaContent('meta[property="og:description"]'),
      ogUrl: metaContent('meta[property="og:url"]'),
      twTitle: metaContent('meta[name="twitter:title"]'),
      twDesc: metaContent('meta[name="twitter:description"]'),
      canonical: 'https://moneynote-lab.github.io/cbt/'
    };
  }
  function updateDeepLinkMeta(examId, param) {
    if (!BASE_META) snapshotBaseMeta();
    if (!examId) {
      document.title = BASE_META.title;
      setMetaContent('meta[name="description"]', BASE_META.desc);
      setMetaContent('meta[name="keywords"]', BASE_META.keywords);
      setMetaContent('meta[property="og:title"]', BASE_META.ogTitle);
      setMetaContent('meta[property="og:description"]', BASE_META.ogDesc);
      setMetaContent('meta[property="og:url"]', BASE_META.ogUrl);
      setMetaContent('meta[name="twitter:title"]', BASE_META.twTitle);
      setMetaContent('meta[name="twitter:description"]', BASE_META.twDesc);
      var can = document.querySelector('link[rel="canonical"]'); if (can) can.setAttribute('href', BASE_META.canonical);
      return;
    }
    var m = examMeta(examId); if (!m) return;
    var rounds = roundsForKind(m.kind) || [];
    var roundShort = rounds.map(function (r) { return '제' + r.no + '회'; }).join('·');
    var roundLabel = rounds.map(function (r) { return r.label; }).join(' / ');
    var subs = (m.subjects || []).map(function (s) { return s.name; });
    var urlParam = (param && Object.prototype.hasOwnProperty.call(KINDS, param)) ? param : examId;
    var url = 'https://moneynote-lab.github.io/cbt/?exam=' + encodeURIComponent(urlParam);
    var title = m.name + ' 기출문제·정답 3개년(' + roundShort + ') 무료 CBT | 머니노트 랩';
    var desc = m.name + ' ' + roundLabel + ' Q-Net 공개 기출문제를 그대로 수록한 무료 CBT. 과목: ' + subs.join('·') + '. 회차별 실전 모의고사·과목별 연습·오답노트, 회원가입·설치 없이.';
    var kw = m.name + ' 기출문제, ' + m.name + ' 기출, ' + m.name + ' ' + roundShort.replace(/·/g, ', ' + m.name + ' ') + ', ' + subs.join(', ') + ', 무료 CBT, 모의고사';
    document.title = title;
    setMetaContent('meta[name="description"]', desc);
    setMetaContent('meta[name="keywords"]', kw);
    setMetaContent('meta[property="og:title"]', title);
    setMetaContent('meta[property="og:description"]', desc);
    setMetaContent('meta[property="og:url"]', url);
    setMetaContent('meta[name="twitter:title"]', title);
    setMetaContent('meta[name="twitter:description"]', desc);
    var link = document.querySelector('link[rel="canonical"]'); if (link) link.setAttribute('href', url);
  }
  function applyExamDeepLink() {
    S.session = null;
    var raw = examParamValue();
    var examId = resolveExamParam(raw);
    if (!examId) return false;
    S.chooserExam = examId;
    S.view = 'chooser';
    updateDeepLinkMeta(examId, raw && raw.replace(/^\s+|\s+$/g, ''));
    render();
    return true;
  }
  // 홈으로 돌아올 때 exam 파라미터만 떼어낸다. utm_* 등 나머지 쿼리는 그대로 보존한다.
  function dropExamParam() {
    try {
      if (!/[?&]exam=/.test(location.search)) return;
      var sp = new URLSearchParams(location.search);
      sp.delete('exam');
      var qs = sp.toString();
      history.replaceState(history.state, '', location.pathname + (qs ? '?' + qs : '') + (location.hash || ''));
    } catch (e) {}
    updateDeepLinkMeta(null);
  }
  function handleHash(isInitial) {
    var h = location.hash || '';
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
    if (h === '#/wrong') {
      S.view = 'wrong'; S.session = null; render();
      ensureAll().then(function () { if (S.view === 'wrong') render(true); }).catch(ensureFail);
    } else if (h === '' || h === '#' || h === '#/') {
      if (!isInitial && h === '#/') {
        // 홈 링크로 명시적으로 돌아온 경우 → 홈으로 가며 exam 파라미터만 정리
        S.view = 'home'; S.session = null; dropExamParam(); render();
      } else if (!applyExamDeepLink()) {
        // 초기 로드(해시 없음/#/) 또는 뒤로가기로 돌아온 딥링크 항목 — 딥링크가 없으면 홈
        S.view = 'home'; S.session = null; updateDeepLinkMeta(null); render();
      }
    } else {
      S.view = 'home'; S.session = null; render();
    }
  }
  // hashchange 와 popstate 를 모두 받는다. (exam 파라미터가 떨어진 딥링크 항목으로
  // 뒤로가기하면 쿼리도 달라 hashchange 없이 popstate 만 오는 경우가 있다.)
  var _routedHref = null;
  function routeLocation(isInitial) {
    var href = location.href;
    if (!isInitial && href === _routedHref) return;
    handleHash(isInitial);
    _routedHref = location.href;
  }
  window.addEventListener('hashchange', function () { routeLocation(false); });
  window.addEventListener('popstate', function () { routeLocation(false); });

  // 이미 '#/' 상태에서 홈 링크를 누르면 hashchange 가 발생하지 않으므로 직접 홈으로 보낸다.
  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href="#/"]') : null;
    if (!a) return;
    var cur = location.hash || '';
    if (cur !== '#/' && cur !== '#') return;
    if (S.view === 'home') return;
    ev.preventDefault();
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
    S.view = 'home'; S.session = null;
    dropExamParam();
    render();
    _routedHref = location.href;
  });

  // init
  routeLocation(true);
  window.addEventListener('beforeunload', function () {
    if (S.session && S.session.mode === 'exam' && !S.session.submitted) {
      // no-op; browser may show its own prompt only with returnValue
    }
  });
})();
