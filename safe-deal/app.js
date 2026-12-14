/* ==========================================================================
   전세·직거래 안전거래 스캐너 — app.js
   모든 계산은 브라우저 안에서만 이뤄지고, 입력값은 어디에도 저장·전송하지 않는다.
   ========================================================================== */
(function () {
  "use strict";

  /* ---------------------------------------------------------------- helpers */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.prototype.slice.call((root || document).querySelectorAll(sel));

  function money(n) {
    n = Math.round(Number(n) || 0);
    if (n <= 0) return "0원";
    const eok = Math.floor(n / 10000);
    const man = n % 10000;
    let out = "";
    if (eok) out += eok + "억";
    if (man) out += (eok ? " " : "") + man.toLocaleString("ko-KR") + "만";
    return out + " 원";
  }

  function moneyOr(n) {
    return Number(n) > 0 ? money(n) : "금 ○○원";
  }

  function pct(n) {
    if (!isFinite(n)) return "—";
    return (Math.round(n * 10) / 10).toFixed(1) + "%";
  }

  function today() {
    const d = new Date();
    const p = (x) => String(x).padStart(2, "0");
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
  }

  const EMPTY_HTML =
    '<div class="empty">' +
    '<div class="empty-icon" aria-hidden="true">' +
    '<svg viewBox="0 0 48 48" width="34" height="34" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M24 7l14 6v12c0 9-6.4 15.6-14 19-7.6-3.4-14-10-14-19V13l14-6z"></path><path d="M17 24.5h14M17 29.5h9"></path></svg>' +
    "</div>" +
    '<p class="empty-title">시세와 보증금을 넣으면 바로 나옵니다</p>' +
    '<ol class="empty-steps">' +
    "<li><b>등기부등본 을구</b>에서 근저당 채권최고액</li>" +
    "<li>내가 넣을 <b>보증금</b></li>" +
    "<li>같은 단지 최근 <b>매매 실거래가</b></li>" +
    "</ol>" +
    '<p class="empty-note">계산은 브라우저에서만 이뤄집니다.</p>' +
    "</div>";

  /* ---------------------------------------------------------------- state */
  const state = {
    tab: "calc",
    houseType: "apt",
    region: "metro",
    priceMode: "market",
    market: 0,
    official: 0,
    deposit: 0,
    mortgage: 0,
    seniorDeposit: 0,
    deal: "jeonse",
    filter: "all",
    checks: {},
    opts: { delegate: false, trust: false, payoff: true, guarantee: true }
  };

  const HOUSE_HINT = {
    apt: "아파트는 HUG가 KB시세를 먼저 봅니다. 매매 시세로 넣는 게 정확해요.",
    villa: "연립·다세대는 공시가 140%가 먼저 적용돼, 실질 상한이 공시가의 126%예요.",
    multi: "다가구·단독은 공시가 기준에 다른 세입자 선순위 보증금까지 더해 심사해요.",
    officetel: "주거용 표기가 있는 오피스텔만 보증 대상입니다. 계약서 표기를 확인하세요."
  };

  const DEAL_HINT = {
    jeonse: "전세 계약이면 근저당·전입신고·보증보험 특약이 들어갑니다.",
    monthly: "반전세·월세는 차임 지급과 연체 해지 특약이 더해집니다.",
    sublet: "전대차는 원 임대인의 동의와 전대인의 고지 의무가 핵심입니다.",
    transfer: "전세승계는 임대인·양도인·양수인 3자 합의와 대항력 재취득이 핵심입니다.",
    used: "중고 직거래는 소유권 확인과 안전거래(에스크로) 특약으로 구성됩니다."
  };

  /* ---------------------------------------------------------------- checklist data */
  const GROUPS = [
    { id: "rights", name: "등기부·권리관계" },
    { id: "owner", name: "임대인·대리인" },
    { id: "contract", name: "계약·입주" },
    { id: "transfer", name: "전대차·전세승계" },
    { id: "used", name: "직거래·중고거래" }
  ];

  const ITEMS = [
    {
      id: "owner-match",
      group: "rights",
      sev: "critical",
      title: "등기부 갑구 소유자와 임대인 신분증이 일치",
      desc: "이름과 주민번호 앞 6자리까지 대조하세요. 계약금을 주기 전과 잔금일, 두 번 등기부등본을 새로 발급해 확인하는 게 안전합니다.",
      fix: "소유자가 다르면 계약하지 마세요. 가족이나 대리인이라면 위임장·인감증명서로 권한을 확인하세요."
    },
    {
      id: "seizure",
      group: "rights",
      sev: "critical",
      title: "갑구에 압류·가압류·가처분·경매개시결정·가등기 없음",
      desc: "갑구 '권리자 및 기타사항'에 경매개시결정(기입등기)이 있으면 이미 경매 절차가 시작된 집입니다. 보증금을 받을 순위에서 밀립니다.",
      fix: "권리 제한이 있으면 계약을 중단하세요. 말소를 조건으로 계약하려면 변호사 상담과 말소 확인 후 잔금이 원칙입니다."
    },
    {
      id: "mortgage",
      group: "rights",
      sev: "must",
      title: "을구 근저당 채권최고액을 확인해 1단계에 넣기",
      desc: "채권최고액은 실제 대출의 120~130%로 설정됩니다. 같은 전세가율이라도 근저당이 크면 위험 비율이 확 올라갑니다.",
      fix: "말소되지 않은 근저당을 모두 더하세요. 여러 개면 채권최고액 합계를 넣습니다."
    },
    {
      id: "trust",
      group: "rights",
      sev: "critical",
      title: "신탁등기 여부 — 소유자가 신탁회사(수탁자)인지",
      desc: "신탁된 집은 처분·임대 권한이 수탁자에게 있습니다. 위탁자(원래 집주인)와 계약하면 임대 권한 없이 받은 돈이 되어 돌려받기 어렵습니다.",
      fix: "신탁원부와 수탁자의 임대 승낙서를 확인하고, 가능하면 수탁자 명의로 계약하세요. 승낙서가 없으면 계약금을 보내지 마세요."
    },
    {
      id: "building",
      group: "rights",
      sev: "must",
      title: "건축물대장 위반건축물 표시·용도 확인",
      desc: "위반건축물로 표시된 집은 HUG·HF 보증 가입이 거절될 수 있습니다. 오피스텔은 계약서·중개대상물 확인설명서에 '주거용' 표기가 있어야 보증 대상입니다.",
      fix: "정부24에서 건축물대장을 발급해 위반 표시와 용도를 확인하세요. 위반이 남아 있으면 시정 여부를 잔금일까지 확인합니다."
    },
    {
      id: "tax",
      group: "rights",
      sev: "must",
      title: "임대인 국세·지방세 완납증명서 확인",
      desc: "재산세·종합부동산세(당해세)는 등기부에 나오지 않지만 경매 배당에서 임차인보다 먼저 떼어갑니다. 체납이 크면 보증금이 남지 않을 수 있습니다.",
      fix: "임대인에게 국세·지방세 완납증명서를 요구하세요(발급을 계속 미루면 신호입니다). 체납이 있으면 잔금 보류나 계약 해제를 검토하세요."
    },
    {
      id: "delegate",
      group: "owner",
      sev: "critical",
      title: "대리인 계약이면 위임장 원본·인감증명서·임대인 신분증 사본",
      desc: "위임장에 '임대차계약 체결 및 보증금 수령' 권한이 적혀 있어야 합니다. 인감도장이 날인된 원본과 3개월 이내 인감증명서를 받으세요.",
      fix: "임대인에게 직접 전화해 위임 사실과 계좌를 확인하세요. 확인이 안 되면 계약금을 이체하지 마세요."
    },
    {
      id: "account",
      group: "owner",
      sev: "critical",
      title: "계약금·잔금은 임대인 본인 명의 계좌로",
      desc: "예금주가 임대인과 다르면 사기 가능성이 큽니다. '세금 문제', '가족 계좌' 같은 이유로 다른 계좌를 요구하는 경우가 대표적 수법입니다.",
      fix: "이체 전 예금주를 확인하고, 대리인·중개인 명의 계좌 요구는 거절하세요. 이체 내역과 계약서를 같은 날짜로 남기세요."
    },
    {
      id: "contract-name",
      group: "contract",
      sev: "must",
      title: "계약서 임대인란을 등기부 소유자 이름으로 작성",
      desc: "대리인 계약이면 '임대인 ○○○, 대리인 ○○○'처럼 모두 적고, 임대인 주소·연락처·주민번호 앞자리를 정확히 기재하세요.",
      fix: "이름이 다르면 나중에 반환 청구 상대가 불분명해집니다. 계약서를 다시 쓰세요."
    },
    {
      id: "move-in",
      group: "contract",
      sev: "critical",
      title: "잔금일 당일 전입신고 + 확정일자",
      desc: "전입신고를 마치고 집을 인도받으면 다음 날 0시에 대항력이 생깁니다. 확정일자를 함께 받아야 후순위 채권자보다 먼저 배당받습니다.",
      fix: "잔금일 오전에 등기부를 재발급해 새 담보권이 없는지 확인한 뒤, 잔금·전입신고·확정일자를 같은 날 처리하세요."
    },
    {
      id: "after-check",
      group: "contract",
      sev: "critical",
      title: "잔금일 등기부 재확인 — 계약 후 새 근저당 없음",
      desc: "계약금을 준 뒤 잔금 전에 임대인이 추가 대출을 받는 경우가 있습니다. 잔금 직전 등기부가 계약 때와 같은지 비교하세요.",
      fix: "달라졌으면 잔금을 보내지 말고, 말소 약속을 문서로 받거나 계약을 해제하세요."
    },
    {
      id: "guarantee",
      group: "contract",
      sev: "must",
      title: "전세보증금 반환보증 가입 (계약기간 1/2 전 신청)",
      desc: "HUG는 잔금일·전입신고일 중 늦은 날부터 계약기간의 절반이 지나기 전까지 신청을 받습니다. 가입하면 임대인이 못 돌려줄 때 보증기관이 대신 지급합니다.",
      fix: "1단계에서 '가입 어려움'이 나오면 보증금을 낮추거나 다른 집을 보세요. 가입에는 보증료가 들고 보증금 반환채권 양도 절차가 있습니다."
    },
    {
      id: "transfer-ban",
      group: "contract",
      sev: "must",
      title: "계약서에 '보증금 반환채권 양도·담보 금지' 특약 없는지",
      desc: "이런 특약이 있으면 HUG·HF 보증 가입이 거절됩니다. 중개사가 넣어 둔 문구에 가끔 섞여 있습니다.",
      fix: "특약란에 있으면 삭제하고, '보증기관 양도 동의' 특약으로 바꾸세요(3단계에 있습니다)."
    },
    {
      id: "sublet-consent",
      group: "transfer",
      sev: "critical",
      title: "전대차라면 임대인의 서면 동의",
      desc: "임대인 동의 없는 전대차는 원 임대차의 해지 사유가 되고, 전차인은 임대인에게 보증금 반환을 직접 요구하기 어렵습니다.",
      fix: "원 임대차 임대인의 동의서를 받고, 원 계약서 사본으로 보증금·기간·근저당을 직접 확인하세요."
    },
    {
      id: "sublet-senior",
      group: "transfer",
      sev: "must",
      title: "원 임대차의 보증금·남은 기간·근저당 확인",
      desc: "전대인이 임대인에게 돌려받을 돈이 없으면 내 보증금도 함께 묶입니다. 원 임대차 보증금이 내가 낼 금액보다 큰지 확인하세요.",
      fix: "원 임대차 등기부와 확정일자 내역을 확인하고, 전대인·임대인·나 3자 확인서를 남기세요."
    },
    {
      id: "transfer-consent",
      group: "transfer",
      sev: "critical",
      title: "전세승계는 임대인·양도인·양수인 3자 서면 합의",
      desc: "임대인 동의 없는 임차권 양도는 임대인에게 대항할 수 없습니다. 이중 계약·이중 양도 사고가 잦은 유형입니다.",
      fix: "3자 확인서에 보증금·반환 시점·근저당·선순위 보증금을 적고 모두 서명하세요. 임대인에게 직접 전화로 확인하세요."
    },
    {
      id: "transfer-deposit",
      group: "transfer",
      sev: "critical",
      title: "승계 시 보증금 반환 책임·지급 순서 문서화",
      desc: "양도인 보증금은 임대인이 반환하고, 양수인은 새 계약으로 전입신고·확정일자를 다시 받아 대항력을 새로 얻습니다. 양도인의 대항력은 승계되지 않습니다.",
      fix: "잔금일에 '임대인 → 양도인' 반환과 '양수인 → 임대인' 지급을 동시에 처리하고 영수증을 남기세요."
    },
    {
      id: "transfer-check",
      group: "transfer",
      sev: "must",
      title: "승계 전 체납·근저당·선순위 보증금 재확인",
      desc: "승계는 기존 빚을 그대로 안고 가는 계약입니다. 임대인이 바뀌지 않으므로 기존 위험이 그대로 남습니다.",
      fix: "승계 직전 등기부, 완납증명서, 전입세대 열람을 다시 확인하세요."
    },
    {
      id: "escrow",
      group: "used",
      sev: "must",
      title: "안전거래(에스크로) 이용, 선입금 요구는 거절",
      desc: "계좌이체만 고집하고 안전거래를 거부하면 사기 위험이 큽니다. 물건을 받기 전 대금을 모두 보내면 회수할 방법이 거의 없습니다.",
      fix: "플랫폼 안전거래나 직거래로 물건을 확인한 뒤 지급하세요. '택배비만 먼저' 요구도 거절합니다."
    },
    {
      id: "too-cheap",
      group: "used",
      sev: "must",
      title: "시세보다 20% 이상 싼 매물, 급처분 핑계 주의",
      desc: "'해외 이주', '급한 자금', '군입대' 같은 이유로 시세보다 크게 싼 매물은 사기일 가능성이 높습니다.",
      fix: "같은 물건의 최근 거래가를 3건 이상 비교하고, 판매자 신분과 거래 이력을 확인하세요."
    },
    {
      id: "ownership",
      group: "used",
      sev: "critical",
      title: "물건 소유자·명의이전 서류 확인 후 대금 지급",
      desc: "자동차·귀금속·전자기기 등은 소유권 확인과 명의이전 절차가 끝난 뒤 대금을 지급해야 합니다. 등록증 위조도 흔합니다.",
      fix: "자동차는 자동차등록원부, 부동산은 등기부등본으로 소유자를 확인하고, 명의이전 접수증을 받은 뒤 잔금을 보내세요."
    },
    {
      id: "place",
      group: "used",
      sev: "good",
      title: "첫 만남은 공공장소, 현금은 은행에서",
      desc: "고가 현금 거래는 사람이 많은 장소에서, 가능하면 은행 창구에서 처리하세요. 신분증과 연락처를 확인하고 지인에게 장소를 공유하세요.",
      fix: "장소를 바꾸자는 요구, 차량 안에서의 단독 거래는 거절하세요."
    }
  ];

  const ITEM_MAP = {};
  ITEMS.forEach((it) => { ITEM_MAP[it.id] = it; });

  /* ---------------------------------------------------------------- calculation */
  function calc() {
    const price = state.priceMode === "market"
      ? state.market
      : Math.round(state.official * 1.4);
    const senior = state.mortgage + state.seniorDeposit;
    const total = senior + state.deposit;
    const valid = price > 0 && state.deposit > 0;

    const ratio = price > 0 ? (total / price) * 100 : null;
    const jeonseRate = price > 0 ? (state.deposit / price) * 100 : null;

    const housingValue = price * 0.9;
    const hugLimit = Math.max(0, housingValue - senior);
    const cap = state.region === "metro" ? 70000 : 50000;

    const conds = [
      {
        key: "limit",
        ok: state.deposit <= hugLimit + 0.5,
        text:
          "보증금 <b>" + money(state.deposit) + "</b> ≤ 보증한도 <b>" + money(hugLimit) + "</b>",
        failText:
          "보증금 <b>" + money(state.deposit) + "</b>이(가) 보증한도 <b>" + money(hugLimit) +
          "</b>보다 " + money(state.deposit - hugLimit) + " 많음"
      },
      {
        key: "senior60",
        ok: senior <= housingValue * 0.6 + 0.5,
        text:
          "선순위 채권 <b>" + money(senior) + "</b> ≤ 주택가액의 60% <b>" +
          money(housingValue * 0.6) + "</b>",
        failText:
          "선순위 채권 <b>" + money(senior) + "</b>이(가) 주택가액의 60% <b>" +
          money(housingValue * 0.6) + "</b>를 넘음"
      },
      {
        key: "cap",
        ok: state.deposit <= cap,
        text:
          "보증금 한도 <b>" + money(cap) + "</b> 이하 (" +
          (state.region === "metro" ? "수도권" : "수도권 외") + ")",
        failText:
          "보증금 <b>" + money(state.deposit) + "</b>이(가) " +
          (state.region === "metro" ? "수도권" : "수도권 외") + " 한도 <b>" + money(cap) + "</b>를 넘음"
      }
    ];

    if (state.houseType === "multi") {
      conds.push({
        key: "multi80",
        ok: senior <= housingValue * 0.8 + 0.5,
        text:
          "근저당+선순위 보증금 <b>" + money(senior) + "</b> ≤ 주택가액의 80% <b>" +
          money(housingValue * 0.8) + "</b>",
        failText:
          "근저당+선순위 보증금 <b>" + money(senior) + "</b>이(가) 주택가액의 80% <b>" +
          money(housingValue * 0.8) + "</b>를 넘음"
      });
    }

    const stress = [10, 20, 30].map((d) => ({
      drop: d,
      ratio: price > 0 ? (total / (price * (1 - d / 100))) * 100 : null
    }));

    return {
      price: price,
      senior: senior,
      total: total,
      valid: valid,
      ratio: ratio,
      jeonseRate: jeonseRate,
      housingValue: housingValue,
      hugLimit: hugLimit,
      cap: cap,
      conds: conds,
      stress: stress
    };
  }

  function tierOf(ratio) {
    if (ratio == null) return "safe";
    if (ratio <= 70) return "safe";
    if (ratio <= 80) return "warn";
    return "danger";
  }

  const TIER_LABEL = { safe: "안전", warn: "주의", danger: "위험" };

  function tierDesc(ratio, tier) {
    if (tier === "safe") {
      return "시세가 30% 떨어져도 보증금이 시세 안에 남습니다. 다만 근저당이 있다면 잔금일 말소를 꼭 확인하세요.";
    }
    if (tier === "warn") {
      return "시세가 조금만 떨어지거나 경매 낙찰가가 낮으면 일부를 못 받을 수 있습니다. 보증보험 가입과 특약이 필요합니다.";
    }
    if (ratio >= 100) {
      return "빚과 보증금의 합이 시세에 닿거나 넘었습니다. 경매로 넘어가면 보증금 전액을 돌려받기 어려운 깡통전세 구간입니다.";
    }
    return "보증금과 선순위 빚이 시세의 80%를 넘습니다. 손실 가능성이 커서 보증보험과 특약 없이는 진행하지 마세요.";
  }

  function hugVerdict(c) {
    const fails = c.conds.filter((x) => !x.ok);
    if (!fails.length) return { tone: "safe", label: "가입 가능선" };
    const hard = fails.some((x) => x.key !== "limit");
    if (hard) return { tone: "danger", label: "가입 어려움" };
    return { tone: "warn", label: "한도 초과" };
  }

  /* ---------------------------------------------------------------- render: result */
  function renderResult() {
    const c = calc();
    const card = $("#resultCard");
    const sticky = $("#stickyBar");

    if (!c.valid) {
      card.innerHTML = EMPTY_HTML;
      sticky.hidden = true;
      $("#promoCalc").hidden = true;
      return;
    }

    $("#promoCalc").hidden = false;

    const tier = tierOf(c.ratio);
    const hug = hugVerdict(c);

    const zones = [58.333, 8.333, 16.667, 16.667];
    const pinPos = Math.min(c.ratio, 120) / 120 * 100;

    let html = "";
    html += '<div class="res-top">';
    html += '<div class="lights" data-tier="' + tier + '" aria-hidden="true"><i></i><i></i><i></i></div>';
    html += '<span class="tier-badge" data-tier="' + tier + '">' + TIER_LABEL[tier] + "</span>";
    html += "</div>";

    html += '<div class="ratio-row">';
    html += '<span class="ratio" data-tier="' + tier + '">' + pct(c.ratio) + "</span>";
    html += '<span class="ratio-unit">위험 비율</span>';
    html += '<span class="ratio-label">전세가율 ' + pct(c.jeonseRate) + "</span>";
    html += "</div>";
    html += '<p class="tier-desc">' + tierDesc(c.ratio, tier) + "</p>";

    html += '<div class="gauge">';
    html += '<div class="gauge-track">';
    zones.forEach(function (z) { html += '<span style="width:' + z + '%"></span>'; });
    html += "</div>";
    html += '<div class="gauge-pin" style="left:' + pinPos.toFixed(2) + '%"></div>';
    html += '<div class="gauge-ticks">';
    html += '<span style="left:0">0</span>';
    html += '<span style="left:58.333%">70</span>';
    html += '<span style="left:66.667%">80</span>';
    html += '<span style="left:83.333%">100%</span>';
    html += "</div>";
    html += "</div>";

    html += '<p class="formula">(근저당 ' + money(state.mortgage) + " + 선순위 보증금 " +
      money(state.seniorDeposit) + " + 내 보증금 " + money(state.deposit) + ") ÷ 시세 " +
      money(c.price) + "</p>";

    html += '<div class="metrics">';
    html += metric("전세가율", pct(c.jeonseRate), "내 보증금 ÷ 시세");
    html += metric("선순위 합계", money(c.senior), "근저당 + 선순위 보증금");
    html += metric("HUG 보증한도", money(c.hugLimit), "시세 × 90% − 선순위");
    html += metric("시세 -20% 가정", pct(c.stress[1].ratio), "위험 비율 재계산");
    html += "</div>";

    /* HUG block */
    html += '<div class="hug">';
    html += '<div class="hug-head">';
    html += '<div class="hug-title">전세보증금반환보증 <span>HUG 기준 · 2026.12</span></div>';
    html += '<span class="hug-badge" data-tone="' + hug.tone + '">' + hug.label + "</span>";
    html += "</div>";
    html += '<ul class="cond">';
    c.conds.forEach(function (x) {
      html += '<li class="' + (x.ok ? "ok" : "no") + '"><span class="ico">' +
        (x.ok ? "✓" : "✕") + "</span><div>" + (x.ok ? x.text : x.failText) + "</div></li>";
    });
    html += "</ul>";
    html += '<p class="hug-note">' + hugNote(c, hug) + "</p>";
    html += "</div>";

    if (c.ratio >= 100) {
      html += alertBox("danger", "깡통전세 위험 구간",
        "빚과 보증금의 합이 시세에 닿거나 넘었습니다. 경매로 넘어가면 보증금 전액을 돌려받기 어렵습니다. 계약을 다시 검토하세요.");
    } else if (tier === "danger") {
      html += alertBox("warn", "보증금 손실 가능성",
        "시세가 10~20%만 떨어져도 보증금이 위험해집니다. 보증보험 가입과 3단계 특약을 반드시 챙기세요.");
    }
    if (hug.tone === "danger") {
      html += alertBox("info", "보증보험 요건 미달",
        "이 조건으로는 보증 가입이 어렵습니다. 보증금을 낮추는 재협상이나 다른 매물을 검토하세요.");
    }

    html += '<button type="button" class="btn btn-ghost btn-block" data-goto="check">체크리스트로 이어서 확인</button>';

    card.innerHTML = html;

    /* sticky bar */
    sticky.hidden = false;
    $("#stickyDot").setAttribute("data-tier", tier);
    $("#stickyRatio").textContent = pct(c.ratio);
    $("#stickyTier").textContent = TIER_LABEL[tier] + (c.ratio >= 100 ? " · 깡통전세" : "");
  }

  function metric(label, value, sub) {
    return '<div class="metric"><span class="metric-label">' + label +
      '</span><span class="metric-value">' + value +
      '</span><span class="metric-sub">' + sub + "</span></div>";
  }

  function alertBox(tone, title, body) {
    return '<div class="alert" data-tone="' + tone + '"><span class="alert-ico" aria-hidden="true">' +
      (tone === "danger" ? "!" : tone === "warn" ? "!" : "i") +
      "</span><div><b>" + title + "</b><br>" + body + "</div></div>";
  }

  function hugNote(c, hug) {
    const caveat = hug && hug.tone === "safe" && c.ratio > 80
      ? " 보증 가입이 가능해도 위험 비율이 80%를 넘으면 시세가 떨어질 때 손실 가능성은 그대로 남습니다."
      : "";
    if (state.priceMode === "official") {
      let s = "공시가격 " + money(state.official) + " × 140% = " + money(c.price) +
        "을 시세로 계산했습니다. 공시가 기준에서 126% 룰을 적용하면 보증금+선순위의 상한은 " +
        money(Math.round(state.official * 1.26)) + "입니다.";
      if (state.houseType === "apt" || state.houseType === "officetel") {
        s += " 아파트·주거용 오피스텔은 HUG가 KB시세를 먼저 보므로 실제 한도가 더 클 수 있습니다.";
      }
      return s + caveat;
    }
    const notes = {
      apt: "아파트·주거용 오피스텔은 KB시세·한국부동산원 시세가 우선이라 매매 시세 기준이 실제와 가장 가깝습니다.",
      villa: "연립·다세대는 공시가격 × 140%가 먼저라 실질 상한이 공시가의 126%입니다. '공시가격으로 환산'을 골라 대조해 보세요.",
      multi: "다가구·단독은 공시가 기준에 다른 세입자 선순위 보증금까지 더해 심사합니다. 전입세대 열람으로 확인하세요.",
      officetel: "주거용 표기가 있는 오피스텔만 보증 대상입니다. 계약서·중개대상물 확인설명서의 표기를 확인하세요."
    };
    return notes[state.houseType] +
      " 등기부 갑구 권리침해, 위반건축물, 전입세대, 공인중개사 날인도 함께 봅니다." + caveat;
  }

  /* ---------------------------------------------------------------- render: checklist */
  function renderChecklist() {
    const wrap = $("#checkGroups");
    let html = "";
    GROUPS.forEach(function (g) {
      const list = ITEMS.filter(function (it) {
        if (it.group !== g.id) return false;
        const st = state.checks[it.id];
        if (state.filter === "must") return it.sev !== "good";
        if (state.filter === "bad") return st === "bad";
        return true;
      });
      if (!list.length) return;
      html += '<h3 class="group-title">' + g.name + "</h3>";
      list.forEach(function (it) { html += itemHTML(it); });
    });
    if (!html) {
      html = '<p class="hint" style="padding:18px 2px">이 조건에 해당하는 항목이 없습니다.</p>';
    }
    wrap.innerHTML = html;
    updateCheckMeta();
  }

  function itemHTML(it) {
    const st = state.checks[it.id] || "";
    const sevLabel = it.sev === "critical" ? "치명" : it.sev === "must" ? "필수" : "권장";
    let h = '<article class="item" data-id="' + it.id + '"' + (st ? ' data-state="' + st + '"' : "") + ">";
    h += '<div class="item-top"><span class="sev sev-' + it.sev + '">' + sevLabel + "</span>";
    h += "<h3>" + it.title + "</h3></div>";
    h += '<p class="item-desc">' + it.desc + "</p>";
    h += '<div class="item-actions" role="group" aria-label="확인 상태">';
    h += '<button type="button" class="mini" data-state="ok" aria-pressed="' + (st === "ok") + '">확인</button>';
    h += '<button type="button" class="mini" data-state="bad" aria-pressed="' + (st === "bad") + '">문제</button>';
    h += "</div>";
    h += '<div class="item-fix"' + (st === "bad" ? "" : " hidden") + "><b>대응</b> " + it.fix +
      '<div class="clause-chip">✓ 3단계 특약에 반영됩니다</div></div>';
    h += "</article>";
    return h;
  }

  function updateCheckMeta() {
    const total = ITEMS.length;
    const ok = ITEMS.filter((it) => state.checks[it.id] === "ok").length;
    const bad = ITEMS.filter((it) => state.checks[it.id] === "bad").length;

    $("#progressBar").style.width = (ok / total * 100).toFixed(1) + "%";
    $("#progressText").textContent = ok + " / " + total + " 확인" + (bad ? " · 문제 " + bad : "");
    $("#badCount").textContent = String(bad);

    const critBad = ITEMS.filter((it) => state.checks[it.id] === "bad" && it.sev === "critical");
    const mustBad = ITEMS.filter((it) => state.checks[it.id] === "bad" && it.sev !== "critical");
    const uncheckedCrit = ITEMS.filter((it) => it.sev === "critical" && !state.checks[it.id]);

    const box = $("#checkSummary");
    box.hidden = false;
    let tone, title, body, list = "";

    if (critBad.length) {
      tone = "danger";
      title = "치명 " + critBad.length + "건 — 계약을 멈추고 확인하세요";
      body = "그대로 진행하면 보증금을 잃을 수 있는 문제입니다. 해결 전에는 계약금도 보내지 마세요.";
      list = '<ul class="sum-list">' + critBad.slice(0, 3).map(function (it) {
        return "<li>" + it.title + "</li>";
      }).join("") + "</ul>";
    } else if (mustBad.length) {
      tone = "warn";
      title = "주의 " + mustBad.length + "건 확인됨";
      body = "치명 항목은 없지만, 손실로 이어질 수 있는 문제입니다. 대응 방법을 보고 특약에 반영하세요.";
    } else if (uncheckedCrit.length) {
      tone = "info";
      title = "아직 필수 항목 " + uncheckedCrit.length + "개가 남았습니다";
      body = "치명 항목은 계약 전에 반드시 확인해야 합니다. 모르는 항목은 '문제'로 두고 중개사·HUG에 물어보세요.";
    } else {
      tone = "safe";
      title = "필수 항목을 모두 확인했습니다";
      body = "잔금일 당일 등기부 재확인과 전입신고·확정일자만 남았습니다. 3단계 특약을 계약서에 넣으세요.";
    }

    box.setAttribute("data-tone", tone);
    box.innerHTML = "<strong>" + title + "</strong><p>" + body + "</p>" + list +
      '<button type="button" class="btn btn-primary btn-sm" data-goto="clause">특약에 반영하기</button>';
  }

  /* ---------------------------------------------------------------- clauses */
  function pushRightsClauses(out) {
    const c = calc();

    if (state.mortgage > 0) {
      if (state.opts.payoff) {
        out.push({
          title: "근저당 말소 조건",
          body:
            "이 계약 체결일 현재 목적물의 등기부 을구에는 채권최고액 " + money(state.mortgage) +
            "의 근저당권이 설정되어 있다. 임대인은 잔금 지급일까지 이를 모두 말소하고, 말소가 반영된 등기부등본을 임차인에게 제시한다. 말소되지 않으면 임차인은 잔금을 지급하지 않거나 계약을 해제할 수 있으며, 이 경우 임대인은 이미 받은 금액 전액을 즉시 반환한다."
        });
      } else {
        out.push({
          title: "근저당 유지·추가 설정 금지",
          body:
            "목적물에는 채권최고액 " + money(state.mortgage) +
            "의 근저당권이 설정되어 있으며, 임대인은 이 금액을 넘는 담보권을 새로 설정하지 않는다. 임차인의 보증금 반환에 우선하는 채무가 늘어난 경우 임차인은 계약을 해제할 수 있고, 임대인은 받은 금액 전액을 반환한다."
        });
      }
    }

    if (state.opts.trust) {
      out.push({
        title: "신탁등기 — 수탁자 승낙 조건",
        body:
          "목적물은 신탁재산으로 등기부상 소유자는 수탁자이다. 이 계약은 수탁자의 임대 승낙서(또는 수탁자 명의 계약)를 받은 것을 조건으로 하며, 임대인은 잔금 지급일까지 승낙서 원본과 신탁원부를 임차인에게 제시한다. 이를 제시하지 못하면 임차인은 계약을 해제할 수 있고, 임대인은 받은 금액 전액을 즉시 반환한다."
      });
    }

    if (state.opts.delegate) {
      out.push({
        title: "대리인 계약 — 위임 확인",
        body:
          "이 계약은 임대인 ○○○의 위임을 받은 대리인 ○○○이 체결한다. 대리인은 이 계약 체결 시 임대인 인감도장이 날인된 위임장 원본, 인감증명서, 임대인 신분증 사본을 제시하며, 위임 사항에 임대차계약 체결과 보증금 수령 권한이 포함되어 있음을 확인한다. 위임 사실이 확인되지 않으면 임차인은 계약을 해제할 수 있다."
      });
    }

    if (state.checks.tax === "bad") {
      out.push({
        title: "국세·지방세 체납 확인",
        body:
          "임대인은 잔금 지급일에 국세·지방세 완납증명서를 임차인에게 제시한다. 체납 사실이 확인되거나 완납증명서를 제시하지 못하면 임차인은 잔금 지급을 보류하거나 계약을 해제할 수 있고, 임대인은 받은 금액 전액을 즉시 반환한다."
      });
    }

    if (state.checks.seizure === "bad") {
      out.push({
        title: "권리 제한 해소 조건",
        body:
          "목적물에 압류·가압류·가처분·경매개시결정 등 임차인의 보증금 반환에 영향을 주는 권리가 있는 경우, 임대인은 잔금 지급일까지 이를 모두 말소한다. 말소가 확인되지 않으면 임차인은 계약을 해제할 수 있고, 임대인은 받은 금액 전액을 즉시 반환한다."
      });
    }

    if (state.houseType === "multi" || state.checks["sublet-senior"] === "bad") {
      out.push({
        title: "선순위 임차보증금 확인",
        body:
          "목적물은 다가구주택 등 여러 세대가 있는 주택으로, 임대인은 이 계약 체결일 현재 임차인보다 선순위인 다른 임차인의 보증금 합계가 " +
          moneyOr(state.seniorDeposit) + "임을 확인한다. 이를 넘는 선순위 보증금이 확인되면 임차인은 계약을 해제할 수 있고, 임대인은 받은 금액 전액을 반환한다."
      });
    }
  }

  function guaranteeClause() {
    return {
      title: "보증보험 가입 협조·거절 시 해제",
      body:
        "임대인은 임차인이 전세보증금반환보증(주택도시보증공사 또는 한국주택금융공사)에 가입하는 데 필요한 서류 제출과 확인에 협조한다. 보증기관 심사에서 가입이 거절되어 임차인이 계약을 해제하는 경우, 임대인은 계약금과 이미 받은 금액 전액을 즉시 반환하며, 임차인은 이로 인한 손해의 배상을 청구할 수 있다."
    };
  }

  function baseClauses() {
    return [
      {
        title: "보증금 반환채권 양도 동의",
        body:
          "임차인은 전세보증금반환보증 가입을 위하여 보증기관에 보증금 반환채권을 양도하거나 담보로 제공할 수 있으며, 임대인은 이에 동의한다. 임대인은 보증금 반환채권의 양도·담보를 제한하는 특약을 두지 않는다."
      },
      {
        title: "전입신고·확정일자 협조",
        body:
          "임대인은 임차인이 잔금 지급일 당일에 전입신고와 확정일자를 받는 데 필요한 협조를 하며, 주민등록 신고나 확정일자 부여를 이유로 이의를 제기하지 않는다."
      },
      {
        title: "잔금일까지 새 담보권·처분 금지",
        body:
          "임대인은 이 계약 체결일부터 잔금 지급일까지 목적물에 근저당권·질권·가압류 등 임차인의 보증금 반환에 영향을 주는 권리를 새로 설정하거나 소유권을 제3자에게 처분하지 않는다. 이를 어기면 임차인은 계약을 해제할 수 있고, 임대인은 계약금의 배액을 지급하고, 임차인에게 그 밖의 손해가 있으면 이를 배상한다."
      },
      {
        title: "보증금 반환 기한과 지연이자",
        body:
          "임대인은 임대차 기간이 끝나거나 계약이 해제·해지된 날부터 14일 이내에 보증금 " +
          moneyOr(state.deposit) + "을(를) 임차인 명의 계좌로 반환한다. 기한을 넘기면 그때부터 반환일까지 연 5%의 이자를 더하여 지급한다."
      }
    ];
  }

  function leaseClauses() {
    const out = [];
    pushRightsClauses(out);
    out.push(baseClauses()[0]);
    if (state.opts.guarantee) out.push(guaranteeClause());
    out.push(baseClauses()[1]);
    out.push(baseClauses()[2]);
    out.push(baseClauses()[3]);

    if (state.deal === "monthly") {
      out.push({
        title: "차임 지급과 연체",
        body:
          "차임은 매월 ○일까지 임대인 명의 계좌로 지급한다. 차임 연체가 2기(2개월)에 이르면 임대인은 계약을 해지할 수 있으며, 임차인은 연체 차임을 지급하고 계약을 유지할 수 있다. 관리비·공과금은 임차인이 사용한 부분을 정산한다."
      });
    }

    out.push({
      title: "해약금",
      body:
        "임대인 또는 임차인은 잔금 지급 전까지 상대방에게 서면으로 통지하고 이 계약을 해약할 수 있다. 이 경우 임대인은 계약금의 배액을, 임차인은 계약금을 상대방에게 지급한다."
    });
    out.push({
      title: "준용",
      body: "이 계약에 정하지 않은 사항은 「주택임대차보호법」과 민법에 따른다."
    });
    return out;
  }

  function transferClauses() {
    const out = [];
    pushRightsClauses(out);
    out.push({
      title: "임차권 승계 3자 합의",
      body:
        "이 계약은 기존 임차인 ○○○의 임차권을 양수인이 승계하는 계약으로, 임대인·양도인·양수인 3자가 서면으로 합의한다. 임대인은 기존 임대차의 보증금 " +
        moneyOr(state.deposit) + " 반환 채무와 권리관계(근저당·선순위 보증금·체납)에 이의가 없음을 확인하고, 양도인은 승계 이후 보증금 반환 채무에서 벗어난다."
    });
    out.push({
      title: "보증금 지급 순서",
      body:
        "양도인의 기존 보증금은 잔금 지급일에 임대인이 양도인에게 직접 반환하고, 양수인은 같은 날 임대인에게 새 보증금을 지급한다. 3자는 이 지급이 동시에 이뤄졌음을 확인하는 영수증을 각각 보관한다."
    });
    out.push({
      title: "대항력 재취득",
      body:
        "양수인은 잔금 지급일 당일 전입신고와 확정일자를 새로 받아 대항력을 취득한다. 양도인이 가진 대항력과 우선변제권은 양수인에게 승계되지 않는다는 점을 3자가 확인하며, 임대인은 이에 협조한다."
    });
    out.push(baseClauses()[0]);
    if (state.opts.guarantee) out.push(guaranteeClause());
    out.push(baseClauses()[1]);
    out.push({
      title: "준용",
      body: "이 계약에 정하지 않은 사항은 「주택임대차보호법」과 민법에 따른다."
    });
    return out;
  }

  function subletClauses() {
    return [
      {
        title: "임대인 동의 확인",
        body:
          "전대인은 원 임대차계약의 임대인으로부터 전대차에 대한 서면 동의를 받아 이 계약 체결 시 전차인에게 원본을 제시한다. 동의가 확인되지 않으면 전차인은 계약을 해제할 수 있고, 전대인은 받은 금액 전액을 즉시 반환한다."
      },
      {
        title: "원 임대차 정보 고지",
        body:
          "전대인은 원 임대차계약의 보증금, 남은 임대차 기간, 등기부상 근저당·선순위 보증금·체납 내역을 사실대로 고지한다. 허위로 고지한 사실이 확인되면 전차인은 계약을 해제할 수 있고, 전대인은 받은 금액 전액을 즉시 반환하며 손해를 배상한다."
      },
      {
        title: "전대차 기간",
        body:
          "이 전대차의 기간은 원 임대차계약의 남은 기간을 넘지 않는다. 원 임대차계약이 해지·갱신·종료되면 전대인은 전차인에게 7일 전까지 서면으로 알린다."
      },
      {
        title: "보증금 반환",
        body:
          "전차인의 보증금 " + moneyOr(state.deposit) +
          "은 전대차가 끝난 날부터 14일 이내에 전차인 명의 계좌로 반환한다. 기한을 넘기면 그때부터 반환일까지 연 5%의 이자를 더하여 지급한다."
      },
      {
        title: "전입신고·확정일자",
        body:
          "전차인은 잔금 지급일 당일 전입신고와 확정일자를 받고, 전대인은 이에 협조한다. 전대인은 전차인의 주민등록 신고를 이유로 이의를 제기하지 않는다."
      },
      {
        title: "해제 사유",
        body:
          "원 임대차의 임대인이 전대차를 승인하지 않거나, 근저당·체납 등으로 보증금 반환이 어려운 사정이 확인되면 전차인은 계약을 해제할 수 있다. 이 경우 전대인은 받은 금액 전액과 이사 비용을 배상한다."
      },
      {
        title: "준용",
        body: "이 계약에 정하지 않은 사항은 「주택임대차보호법」과 민법에 따른다."
      }
    ];
  }

  function usedClauses() {
    return [
      {
        title: "소유권·권리관계 확인",
        body:
          "매도인은 매매 목적물의 소유권을 보유하고 있고, 담보권·압류·저당 등 소유권을 제한하는 권리가 없음을 확인한다. 매수인은 대금 지급 전에 소유권과 등록 서류를 직접 확인한다."
      },
      {
        title: "안전거래·대금 지급",
        body:
          "대금은 안전거래(에스크로) 또는 소유권 이전 접수 확인과 동시에 지급한다. 매도인은 명의이전에 필요한 서류를 즉시 제공하고, 이전 절차가 끝나기 전에는 대금을 수령하지 않는다."
      },
      {
        title: "이중 처분 금지",
        body:
          "매도인은 계약 후 목적물을 제3자에게 처분하거나 소유권 이전을 거부하지 않는다. 이를 어기면 계약금의 배액을 지급하고, 매수인에게 그 밖의 손해가 있으면 이를 배상한다."
      },
      {
        title: "하자·구성품",
        body:
          "매수인은 인도일까지 물건의 상태와 구성품을 확인하며, 인도 후 발견된 은닉 하자(침수·개조·부품 교체 등)는 매도인이 부담한다. 계약서에 적힌 상태와 다른 사실이 확인되면 매수인은 계약을 해제할 수 있다."
      },
      {
        title: "준용",
        body: "이 계약에 정하지 않은 사항은 민법과 관습에 따른다."
      }
    ];
  }

  function buildClauses() {
    if (state.deal === "used") return usedClauses();
    if (state.deal === "sublet") return subletClauses();
    if (state.deal === "transfer") return transferClauses();
    return leaseClauses();
  }

  function renderClauses() {
    const list = buildClauses();
    let html = "";
    list.forEach(function (cl, i) {
      html += '<div class="clause">';
      html += '<div class="clause-title"><span class="num">' + (i + 1) + "</span>" + cl.title + "</div>";
      html += '<p class="clause-body">' + cl.body + "</p>";
      html += "</div>";
    });
    $("#clauses").innerHTML = html;
    $("#clauseCount").textContent = String(list.length);
    $("#dealHint").textContent = DEAL_HINT[state.deal];
  }

  function clauseText(includeTitle) {
    const list = buildClauses();
    return list.map(function (cl, i) {
      return (i + 1) + ". " + (includeTitle ? "[" + cl.title + "] " : "") + cl.body;
    }).join("\n\n");
  }

  function checklistText() {
    const bad = ITEMS.filter((it) => state.checks[it.id] === "bad");
    const ok = ITEMS.filter((it) => state.checks[it.id] === "ok");
    let s = "확인 " + ok.length + " / " + ITEMS.length + "\n";
    if (bad.length) {
      s += "문제로 표시한 항목:\n" + bad.map(function (it) { return "- " + it.title; }).join("\n") + "\n";
    } else {
      s += "문제로 표시한 항목 없음\n";
    }
    return s;
  }

  /* ---------------------------------------------------------------- toast */
  let toastTimer = null;
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("is-show"); }, 2200);
  }

  function copyText(text, doneMsg) {
    const ok = function () { toast(doneMsg || "복사했어요. 계약서에 붙여 넣으세요."); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(ok).catch(function () { fallbackCopy(text, ok); });
      return;
    }
    fallbackCopy(text, ok);
  }

  function fallbackCopy(text, ok) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      ok();
    } catch (e) {
      toast("복사가 막혔습니다. 화면에서 직접 선택해 주세요.");
    }
    document.body.removeChild(ta);
  }

  /* ---------------------------------------------------------------- tabs */
  function switchTab(name) {
    state.tab = name;
    $$(".tab").forEach(function (t) {
      const on = t.getAttribute("data-tab") === name;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
    });
    $$(".panel").forEach(function (p) {
      const on = p.id === "panel-" + name;
      p.classList.toggle("is-active", on);
      p.hidden = !on;
    });
    if (name === "clause") renderClauses();
    const tabs = $(".tabs");
    const top = tabs.getBoundingClientRect().top;
    if (top < 0) tabs.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  /* ---------------------------------------------------------------- inputs */
  function bindMoneyInput(el, key) {
    el.addEventListener("input", function () {
      const digits = el.value.replace(/[^\d]/g, "").slice(0, 9);
      const n = digits ? parseInt(digits, 10) : 0;
      el.value = digits ? n.toLocaleString("ko-KR") : "";
      state[key] = n;
      renderResult();
    });
    el.addEventListener("blur", function () {
      const digits = el.value.replace(/[^\d]/g, "");
      el.value = digits ? parseInt(digits, 10).toLocaleString("ko-KR") : "";
    });
  }

  function syncPriceField() {
    const priceInput = $("#in-price");
    const isMarket = state.priceMode === "market";
    const key = isMarket ? "market" : "official";
    const val = state[key];
    priceInput.value = val ? val.toLocaleString("ko-KR") : "";
    priceInput.placeholder = isMarket ? "36,000" : "25,700";
    $("#priceLabel").textContent = isMarket ? "매매 시세" : "공시가격";
    $("#priceHint").innerHTML = isMarket
      ? '국토교통부 실거래가에서 같은 단지·비슷한 면적의 최근 거래가를 보수적으로 넣으세요. <a href="https://rt.molit.go.kr" target="_blank" rel="noopener">실거래가 열기</a>'
      : '공시가격 × 140%를 시세로 환산합니다. <a href="https://www.realtyprice.kr" target="_blank" rel="noopener">공시가격 알리미</a>에서 조회하세요.';
  }

  /* ---------------------------------------------------------------- print */
  function buildPrint() {
    const c = calc();
    const list = buildClauses();
    let h = '<h1>전세·직거래 안전거래 점검표</h1>';
    h += '<p class="p-meta">자취생 머니노트 안전거래 스캐너 · ' + today() + " · 참고용(법적 자문 아님)</p>";

    if (c.valid) {
      const tier = tierOf(c.ratio);
      h += "<h2>1. 안전도 계산</h2>";
      h += "<table>";
      h += "<tr><th>매매 시세</th><td>" + money(c.price) +
        (state.priceMode === "official" ? " (공시가 " + money(state.official) + " × 140%)" : "") + "</td></tr>";
      h += "<tr><th>내 보증금</th><td>" + money(state.deposit) + "</td></tr>";
      h += "<tr><th>선순위 근저당</th><td>" + money(state.mortgage) + "</td></tr>";
      h += "<tr><th>선순위 임차보증금</th><td>" + money(state.seniorDeposit) + "</td></tr>";
      h += "<tr><th>위험 비율</th><td>" + pct(c.ratio) + " (" + TIER_LABEL[tier] + ") / 전세가율 " + pct(c.jeonseRate) + "</td></tr>";
      h += "<tr><th>HUG 보증한도</th><td>" + money(c.hugLimit) + " · " + hugVerdict(c).label + "</td></tr>";
      h += "<tr><th>시세 20% 하락 시</th><td>" + pct(c.stress[1].ratio) + "</td></tr>";
      h += "</table>";
    }

    h += "<h2>2. 체크리스트</h2>";
    h += '<p class="p-meta">' + checklistText().replace(/\n/g, " ").replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</p>";
    const bad = ITEMS.filter((it) => state.checks[it.id] === "bad");
    const unchecked = ITEMS.filter((it) => !state.checks[it.id]);
    if (bad.length) {
      h += "<ul>" + bad.map(function (it) {
        return "<li><b>[문제]</b> " + it.title + " — " + it.fix + "</li>";
      }).join("") + "</ul>";
    }
    if (unchecked.length) {
      h += "<p>미확인 " + unchecked.length + "건: " + unchecked.map(function (it) { return it.title; }).join(" / ") + "</p>";
    }

    h += "<h2>3. 계약서 특약사항</h2>";
    h += '<ol class="p-clauses">' + list.map(function (cl) {
      return "<li>" + cl.body + "</li>";
    }).join("") + "</ol>";
    h += '<p class="p-foot">이 문서는 참고용이며 법률 자문이 아닙니다. 계약 전 등기부등본·건축물대장을 다시 확인하고 HUG·공인중개사·변호사에게 해당 매물로 확인하세요. 기준 2026년 12월.</p>';
    $("#printArea").innerHTML = h;
  }

  /* ---------------------------------------------------------------- init */
  function init() {
    /* tabs */
    $$(".tab").forEach(function (t) {
      t.addEventListener("click", function () { switchTab(t.getAttribute("data-tab")); });
      t.addEventListener("keydown", function (e) {
        const names = ["calc", "check", "clause"];
        const i = names.indexOf(t.getAttribute("data-tab"));
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          const next = names[(i + (e.key === "ArrowRight" ? 1 : names.length - 1)) % names.length];
          switchTab(next);
          $("#tab-" + next).focus();
        }
      });
    });

    document.addEventListener("click", function (e) {
      const goto = e.target.closest("[data-goto]");
      if (goto) { switchTab(goto.getAttribute("data-goto")); }
    });

    /* segments */
    function bindSeg(id, key, after) {
      const root = $("#" + id);
      root.addEventListener("click", function (e) {
        const btn = e.target.closest(".seg-btn");
        if (!btn) return;
        const val = btn.getAttribute("data-value");
        $$(".seg-btn", root).forEach(function (b) {
          const on = b === btn;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-pressed", on ? "true" : "false");
        });
        state[key] = val;
        if (after) after(val);
        renderResult();
      });
    }

    function setSeg(id, value) {
      const root = $("#" + id);
      if (!root) return;
      $$(".seg-btn", root).forEach(function (b) {
        const on = b.getAttribute("data-value") === value;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
    }

    bindSeg("seg-house", "houseType", function (v) {
      $("#houseHint").textContent = HOUSE_HINT[v];
      renderClauses();
    });
    bindSeg("seg-region", "region");
    bindSeg("seg-price", "priceMode", function () { syncPriceField(); });
    bindSeg("seg-deal", "deal", function () { renderClauses(); });

    /* money inputs */
    bindMoneyInput($("#in-deposit"), "deposit");
    bindMoneyInput($("#in-mortgage"), "mortgage");
    bindMoneyInput($("#in-senior"), "seniorDeposit");

    /* price field writes to whatever mode is selected right now */
    const priceEl = $("#in-price");
    priceEl.addEventListener("input", function () {
      const key = state.priceMode === "market" ? "market" : "official";
      const digits = priceEl.value.replace(/[^\d]/g, "").slice(0, 9);
      const n = digits ? parseInt(digits, 10) : 0;
      priceEl.value = digits ? n.toLocaleString("ko-KR") : "";
      state[key] = n;
      renderResult();
    });
    priceEl.addEventListener("blur", function () {
      const digits = priceEl.value.replace(/[^\d]/g, "");
      priceEl.value = digits ? parseInt(digits, 10).toLocaleString("ko-KR") : "";
    });

    /* example */
    $("#fillExample").addEventListener("click", function () {
      state.houseType = "villa";
      state.market = 36000;
      state.official = 0;
      state.deposit = 18000;
      state.mortgage = 12000;
      state.seniorDeposit = 0;
      state.priceMode = "market";
      setSeg("seg-house", "villa");
      setSeg("seg-price", "market");
      $("#houseHint").textContent = HOUSE_HINT.villa;
      syncPriceField();
      $("#in-deposit").value = (18000).toLocaleString("ko-KR");
      $("#in-mortgage").value = (12000).toLocaleString("ko-KR");
      $("#in-senior").value = "";
      renderResult();
      toast("예시를 채웠어요. 숫자를 바꿔 보세요.");
    });

    /* checklist */
    $("#checkFilter").addEventListener("click", function (e) {
      const chip = e.target.closest(".chip");
      if (!chip) return;
      state.filter = chip.getAttribute("data-filter");
      $$(".chip", $("#checkFilter")).forEach(function (b) {
        const on = b === chip;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      renderChecklist();
    });

    $("#checkGroups").addEventListener("click", function (e) {
      const btn = e.target.closest(".mini");
      if (!btn) return;
      const item = btn.closest(".item");
      const id = item.getAttribute("data-id");
      const want = btn.getAttribute("data-state");
      const cur = state.checks[id];
      const next = cur === want ? "" : want;
      if (next) state.checks[id] = next; else delete state.checks[id];

      if (next) item.setAttribute("data-state", next);
      else item.removeAttribute("data-state");

      $$(".mini", item).forEach(function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-state") === next ? "true" : "false");
      });
      const fix = $(".item-fix", item);
      if (fix) fix.hidden = next !== "bad";

      updateCheckMeta();
      renderClauses();
    });

    /* clause options */
    [["opt-delegate", "delegate"], ["opt-trust", "trust"], ["opt-payoff", "payoff"], ["opt-guarantee", "guarantee"]]
      .forEach(function (pair) {
        const el = $("#" + pair[0]);
        el.addEventListener("change", function () {
          state.opts[pair[1]] = el.checked;
          renderClauses();
        });
      });

    /* copy / save / print */
    $("#copyAll").addEventListener("click", function () {
      const text = "■ 특약사항\n\n" + clauseText(false);
      copyText(text, "특약 " + buildClauses().length + "개를 복사했어요. 계약서에 붙여 넣으세요.");
    });

    $("#saveTxt").addEventListener("click", function () {
      const c = calc();
      let txt = "자취생 머니노트 — 전세·직거래 안전거래 스캐너\n생성일 " + today() + "\n\n";
      txt += "[계산 요약]\n";
      if (c.valid) {
        txt += "매매 시세: " + money(c.price) + "\n";
        txt += "내 보증금: " + money(state.deposit) + "\n";
        txt += "선순위 근저당: " + money(state.mortgage) + "\n";
        txt += "선순위 임차보증금: " + money(state.seniorDeposit) + "\n";
        txt += "위험 비율: " + pct(c.ratio) + " (" + TIER_LABEL[tierOf(c.ratio)] + ")\n";
        txt += "HUG 보증한도: " + money(c.hugLimit) + " / " + hugVerdict(c).label + "\n\n";
      } else {
        txt += "계산값 없음\n\n";
      }
      txt += "[체크리스트]\n" + checklistText() + "\n";
      txt += "[특약사항]\n" + clauseText(true) + "\n\n";
      txt += "※ 참고용입니다. 법률 자문이 아니며, 계약 전 등기부등본·건축물대장을 다시 확인하고 HUG·공인중개사·변호사에게 확인하세요. (2026.12 기준)\n";
      const blob = new Blob([txt], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "안전거래-특약-" + today() + ".txt";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
      toast("텍스트 파일로 저장했어요.");
    });

    $("#printAll").addEventListener("click", function () {
      buildPrint();
      window.print();
    });

    renderChecklist();
    renderClauses();
    renderResult();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
