/* 퇴실 방어 — deposit-guard
   정적 계산기. 외부 요청·저장·추적 없음. */
(function () {
  "use strict";

  var won = function (n) {
    n = Math.round(Number(n) || 0);
    return n.toLocaleString("ko-KR") + "원";
  };
  var num = function (el) {
    if (!el) return 0;
    var v = Number(String(el.value).replace(/[^0-9.-]/g, ""));
    return isFinite(v) ? v : 0;
  };
  var floor100 = function (n) { return Math.max(0, Math.floor(n / 100) * 100); };
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  /* ---------- 내용연수 (LH 별표4 + 판례 참고) ---------- */
  var TYPES = [
    { id: "wallpaper", label: "도배·벽지", life: 10, note: "LH 별표4 · 판례도 10년" },
    { id: "floor", label: "장판(비닐 바닥재)", life: 10, note: "LH 별표4" },
    { id: "maru", label: "강화·합판마루", life: 10, note: "바닥재 기준 준용(참고값)" },
    { id: "sink", label: "주방 가구(싱크대·수납장)", life: 20, note: "LH 별표4 가구류" },
    { id: "closet", label: "신발장·붙박이장", life: 20, note: "LH 별표4 가구류" },
    { id: "tile", label: "타일 (욕실·주방)", life: 20, note: "LH 별표4 (현관·발코니 바닥 25년)" },
    { id: "window", label: "창호(창틀·유리)", life: 25, note: "LH 별표4" },
    { id: "door", label: "문짝·문틀", life: 20, note: "목재·가구류 기준 준용(참고값)" },
    { id: "boiler", label: "보일러", life: 11.3, note: "LH 별표4" },
    { id: "aircon", label: "에어컨", life: 7, note: "LH 별표4 빌트인" },
    { id: "fridge", label: "냉장고", life: 7, note: "LH 별표4 빌트인" },
    { id: "washer", label: "세탁기", life: 5, note: "LH 별표4 빌트인" },
    { id: "lock", label: "디지털 도어락", life: 5, note: "LH 별표4 빌트인" },
    { id: "desk", label: "책상·침대(빌트인)", life: 8, note: "LH 별표4" },
    { id: "induction", label: "인덕션·가스쿡탑", life: 6, note: "LH 별표4 빌트인" },
    { id: "custom", label: "기타(직접 입력)", life: 10, note: "직접 입력한 내용연수" }
  ];
  var NO_PARTIAL_DEP = { wallpaper: 1, floor: 1 }; // 부분 보수여도 감가 적용
  var typeOf = function (id) {
    for (var i = 0; i < TYPES.length; i++) if (TYPES[i].id === id) return TYPES[i];
    return TYPES[0];
  };

  /* ---------- state ---------- */
  var seq = 0;
  var items = [];
  function newItem(type) {
    seq += 1;
    return { uid: "i" + seq, type: type || "wallpaper", label: "", life: 10, amount: 0, damage: "partial", prior: 0, part: false };
  }
  items.push(newItem("wallpaper"));

  var $ = function (id) { return document.getElementById(id); };
  var yearsEl = $("years"), monthsEl = $("months"), itemsEl = $("items");

  function residenceYears() {
    var y = Math.max(0, num(yearsEl));
    var m = Math.min(11, Math.max(0, num(monthsEl)));
    return y + m / 12;
  }

  /* ---------- item 계산 ---------- */
  function computeItem(it) {
    var t = typeOf(it.type);
    var life = it.type === "custom" ? Math.max(0.5, Number(it.life) || 10) : t.life;
    var elapsed = Math.max(0, Number(it.prior) || 0) + residenceYears();
    var amount = Math.max(0, Number(it.amount) || 0);
    var ratio = Math.min(1, elapsed / life);
    var cap, why;
    if (it.damage === "normal") {
      cap = 0; why = "통상 손모 — 특약이 없으면 부담 없음";
    } else if (it.part && !NO_PARTIAL_DEP[it.type]) {
      cap = amount; why = "부분 보수 — 감가 없이 실비 전액";
    } else {
      cap = floor100(amount * (1 - ratio));
      why = ratio >= 1 ? "내용연수 경과 — 부담 없음" : "감가 " + Math.round(ratio * 100) + "% 반영";
    }
    return {
      label: it.type === "custom" ? (String(it.label || "").trim() || "기타 항목") : t.label,
      life: life, elapsed: elapsed, amount: amount, cap: cap, diff: Math.max(0, amount - cap), why: why, note: t.note
    };
  }

  /* ---------- 01 렌더 ---------- */
  function optionsHTML(sel) {
    return TYPES.map(function (t) {
      return '<option value="' + t.id + '"' + (t.id === sel ? " selected" : "") + ">" + esc(t.label) + "</option>";
    }).join("");
  }

  function renderItems() {
    itemsEl.innerHTML = items.map(function (it, idx) {
      var t = typeOf(it.type);
      return '' +
        '<div class="item" data-uid="' + it.uid + '">' +
          '<div class="item-head">' +
            '<span class="item-title"><span class="idx">' + (idx + 1) + "</span>항목 " + (idx + 1) + "</span>" +
            '<button type="button" class="del" data-act="del" data-uid="' + it.uid + '" aria-label="' + (idx + 1) + '번 항목 삭제">삭제</button>' +
          "</div>" +
          '<div class="field-grid">' +
            '<div class="field"><label for="' + it.uid + '-type">항목</label>' +
              '<select id="' + it.uid + '-type" data-field="type">' + optionsHTML(it.type) + "</select></div>" +
            (it.type === "custom"
              ? '<div class="field"><label for="' + it.uid + '-label">항목 이름</label>' +
                  '<input type="text" id="' + it.uid + '-label" data-field="label" value="' + esc(it.label) + '" placeholder="예: 거실 등박스" maxlength="20"></div>' +
                '<div class="field"><label for="' + it.uid + '-life">내용연수</label>' +
                  '<div class="inline"><input type="number" id="' + it.uid + '-life" data-field="life" min="1" max="50" step="1" value="' + esc(it.life) + '" inputmode="numeric"><span class="unit">년</span></div></div>'
              : "") +
            '<div class="field"><label for="' + it.uid + '-amount">집주인 청구 금액</label>' +
              '<div class="inline"><input type="text" id="' + it.uid + '-amount" data-field="amount" data-money="1" inputmode="numeric" autocomplete="off" value="' + (it.amount ? it.amount.toLocaleString("ko-KR") : "") + '" placeholder="0"><span class="unit">원</span></div></div>' +
            '<div class="field"><label for="' + it.uid + '-damage">손상 구분</label>' +
              '<select id="' + it.uid + '-damage" data-field="damage">' +
                '<option value="partial"' + (it.damage === "partial" ? " selected" : "") + ">일부 파손·오염</option>" +
                '<option value="full"' + (it.damage === "full" ? " selected" : "") + ">전체 교체·심한 훼손</option>" +
                '<option value="normal"' + (it.damage === "normal" ? " selected" : "") + ">통상 마모(생활 흔적)</option>" +
              "</select></div>" +
            '<div class="field"><label for="' + it.uid + '-prior">입주 전 이미 사용한 연수</label>' +
              '<div class="inline"><input type="number" id="' + it.uid + '-prior" data-field="prior" min="0" max="60" step="1" value="' + (it.prior || "") + '" inputmode="numeric" placeholder="0"><span class="unit">년</span></div>' +
              '<span class="unit">신축·올수리면 0, 기존 사용감이면 대략</span></div>' +
            '<div class="field"><span class="lab">보수 범위</span>' +
              '<label class="check" style="padding:2px 0"><input type="checkbox" data-field="part"' + (it.part ? " checked" : "") + "><span>부분만 보수 (도배·장판은 감가 적용)</span></label></div>" +
          "</div>" +
          '<div class="item-out" id="' + it.uid + '-out"></div>' +
        "</div>";
    }).join("");
    updateResults();
  }

  function updateResults() {
    var rows = [], totalAmount = 0, totalCap = 0, anyAmount = false;
    items.forEach(function (it) {
      var r = computeItem(it);
      rows.push(r);
      totalAmount += r.amount;
      totalCap += r.cap;
      if (r.amount > 0) anyAmount = true;
      var out = $(it.uid + "-out");
      if (out) {
        out.innerHTML = r.amount > 0
          ? "<span>적정 상한 <b>" + won(r.cap) + "</b></span><span>다툴 수 있는 금액 <b>" + won(r.diff) + "</b></span><span>" + esc(r.why) + "</span>"
          : "<span>청구 금액을 넣으면 계산됩니다 · 내용연수 " + r.life + "년</span><span>" + esc(r.note) + "</span>";
      }
    });

    /* verdict */
    var diff = Math.max(0, totalAmount - totalCap);
    var v = $("calc-verdict");
    if (!anyAmount) {
      v.innerHTML = '<div class="top"><h3>청구 금액을 넣어주세요</h3><span class="pill mute">대기</span></div>' +
        '<p class="lede-sm">항목과 금액을 넣으면 감가상각을 반영한 적정 상한과 판정이 나옵니다. 거주 기간이 짧을수록, 입주 당시가 새것일수록 부담 범위가 커집니다.</p>';
    } else {
      var pill, headline, tail;
      if (diff <= 0) {
        pill = '<span class="pill good">기준 이내</span>';
        headline = "청구액이 감가상각 기준 안에 있습니다";
        tail = "항목별 견적서로 실제 공사 범위가 맞는지만 확인하면 됩니다.";
      } else if (diff >= totalAmount * 0.5) {
        pill = '<span class="pill bad">과다 청구 의심</span>';
        headline = "청구액의 절반 이상이 근거 없는 금액일 수 있습니다";
        tail = "항목별 견적서·사진과 감가 반영 재산정을 요구하고, 3번 탭의 문장을 그대로 보내보세요.";
      } else {
        pill = '<span class="pill warn">감액 요청 근거 있음</span>';
        headline = "감가를 반영하면 줄어들 금액이 있습니다";
        tail = "특약이 있어도 문구가 구체적이어야 효력이 있으니, 계약서 원문을 함께 확인하세요.";
      }
      v.innerHTML = '<div class="top"><h3>' + esc(headline) + "</h3>" + pill + "</div>" +
        '<div class="amounts">' +
          '<div class="amt"><div class="k">청구 총액</div><div class="v">' + won(totalAmount) + "</div></div>" +
          '<div class="amt safe"><div class="k">적정 상한 합계</div><div class="v">' + won(totalCap) + "</div></div>" +
          '<div class="amt hi"><div class="k">다툴 수 있는 금액</div><div class="v">' + won(diff) + "</div></div>" +
        "</div>" +
        '<p class="lede-sm">' + esc(tail) + "</p>";
    }

    /* table */
    var tb = $("calc-table").querySelector("tbody");
    tb.innerHTML = rows.map(function (r) {
      return "<tr>" +
        '<td data-th="항목">' + esc(r.label) + '<span class="src">' + esc(r.note) + "</span></td>" +
        '<td data-th="내용연수">' + r.life + "년</td>" +
        '<td class="num" data-th="경과">' + (Math.round(r.elapsed * 10) / 10) + "년</td>" +
        '<td class="num" data-th="청구액">' + won(r.amount) + "</td>" +
        '<td class="num" data-th="적정 상한">' + won(r.cap) + "</td>" +
        '<td class="num" data-th="차액">' + won(r.diff) + "</td>" +
        "</tr>";
    }).join("") + '<tr><td data-th="합계"><b>합계</b></td><td data-th=" ">—</td><td class="num" data-th=" ">—</td>' +
      '<td class="num" data-th="청구액"><b>' + won(totalAmount) + "</b></td>" +
      '<td class="num" data-th="적정 상한"><b>' + won(totalCap) + "</b></td>" +
      '<td class="num" data-th="차액"><b>' + won(Math.max(0, totalAmount - totalCap)) + "</b></td></tr>";

    if (document.querySelector('.tpl[aria-pressed="true"]') && document.querySelector('.tpl[aria-pressed="true"]').dataset.tpl === "dep") {
      renderLetter();
    }
    refreshCta();
  }

  itemsEl.addEventListener("input", function (e) {
    var el = e.target;
    var field = el.getAttribute("data-field");
    if (!field) return;
    var uid = el.closest(".item").getAttribute("data-uid");
    var it = items.filter(function (x) { return x.uid === uid; })[0];
    if (!it) return;
    if (field === "type") {
      it.type = el.value;
      it.life = typeOf(el.value).life;
      renderItems();
      return;
    }
    if (field === "part") { it.part = el.checked; }
    else if (field === "label") { it.label = el.value; }
    else if (field === "damage") { it.damage = el.value; }
    else { it[field] = Number(String(el.value).replace(/[^0-9]/g, "")) || 0; }
    updateResults();
  });
  itemsEl.addEventListener("change", function (e) {
    if (e.target.tagName === "SELECT") return; /* input 이벤트가 처리 */
  });
  itemsEl.addEventListener("click", function (e) {
    var btn = e.target.closest('[data-act="del"]');
    if (!btn) return;
    var uid = btn.getAttribute("data-uid");
    if (items.length === 1) {
      items[0] = newItem(items[0].type);
    } else {
      items = items.filter(function (x) { return x.uid !== uid; });
    }
    renderItems();
  });

  $("add-item").addEventListener("click", function () {
    items.push(newItem("floor"));
    renderItems();
  });
  yearsEl.addEventListener("input", updateResults);
  monthsEl.addEventListener("input", updateResults);

  $("demo").addEventListener("click", function () {
    yearsEl.value = 3; monthsEl.value = 2;
    items = [
      Object.assign(newItem("wallpaper"), { amount: 800000, damage: "partial", prior: 0 }),
      Object.assign(newItem("floor"), { amount: 600000, damage: "partial", prior: 2 }),
      Object.assign(newItem("aircon"), { amount: 450000, damage: "normal", prior: 0 })
    ];
    renderItems();
  });
  $("reset-calc").addEventListener("click", function () {
    yearsEl.value = 3; monthsEl.value = 0;
    items = [newItem("wallpaper")];
    renderItems();
  });

  /* 금액 입력: 숫자만 받고 콤마를 붙여 표시 */
  document.addEventListener("input", function (e) {
    var el = e.target;
    if (!el || !el.getAttribute || !el.getAttribute("data-money")) return;
    var raw = String(el.value).replace(/[^0-9]/g, "").slice(0, 12);
    var pretty = raw ? Number(raw).toLocaleString("ko-KR") : "";
    if (el.value !== pretty) el.value = pretty;
  });

  /* ---------- 02 진단기 ---------- */
  var D = {
    housing: $("housing"), liveMonths: $("liveMonths"),
    ltaMonthly: $("ltaMonthly"), ltaPaid: $("ltaPaid"), ltaClause: $("ltaClause"),
    cleanFee: $("cleanFee"), cleanClause: $("cleanClause"), cleanProof: $("cleanProof"),
    mgmtType: $("mgmtType"), mgmtFixed: $("mgmtFixed"),
    utilShare: $("utilShare"), tvFee: $("tvFee"), tvNone: $("tvNone"), tileClause: $("tileClause"), arrears: $("arrears")
  };

  function diagnose() {
    var housing = D.housing.value;
    var common = housing === "apt" || housing === "villa";
    var months = num(D.ltaPaid) > 0 ? Math.min(480, num(D.ltaPaid)) : Math.max(0, Math.min(480, num(D.liveMonths)));
    var monthly = num(D.ltaMonthly);
    var ltaSum = monthly * months;
    var clause = D.ltaClause.checked;
    var refundable = common && !clause ? ltaSum : 0;
    var cleanFee = num(D.cleanFee);
    var disputeClean = !D.cleanClause.checked ? cleanFee : 0;
    var total = refundable + disputeClean;
    var finds = [];

    /* 장기수선충당금 */
    if (monthly > 0) {
      if (!common) {
        finds.push({
          tone: "warn", title: "장기수선충당금 — 반환 근거가 약한 주거 형태",
          body: "「공동주택관리법」상 장기수선충당금은 아파트·다세대·연립 같은 공동주택의 소유자 부담입니다. 오피스텔은 건축법상 업무시설이라 이 규정이 그대로 적용되지 않습니다. 다만 건물 관리규약에 장기수선충당금이 정해져 있고 임차인이 냈으며 반환 조항이 있다면 관리사무소에 확인해 청구할 수 있습니다.",
          law: "공동주택관리법 제2조 제1항(공동주택·사용자 정의) · 제30조 제1항 · 시행령 제31조 제8항"
        });
      } else if (clause) {
        finds.push({
          tone: "warn", title: "장기수선충당금 — 특약이 있어 청구가 어려울 수 있습니다",
          body: "「장기수선충당금은 임차인이 부담한다」는 특약이 있으면 그 약정이 우선합니다. 다만 ① 특약 문구가 장기수선충당금을 특정했는지, ② '관리비 부담' 수준의 문구인지에 따라 해석이 갈립니다. 문구를 그대로 확인해 보고, 애매하면 분쟁조정을 이용하세요.",
          law: "민법 제105조(임의규정과 다른 약정) · 공동주택관리법 시행령 제31조 제8항"
        });
      } else {
        finds.push({
          tone: "good", title: "장기수선충당금 " + won(ltaSum) + " — 돌려받을 수 있습니다",
          body: months + "개월분(월 " + won(monthly) + ")입니다. 관리사무소에서 「장기수선충당금 납부확인서」를 발급받아 집주인에게 함께 보내세요. 확인서 발급은 요구만 하면 되고 소유자 동의가 필요 없습니다. 청구권 소멸시효는 10년(민법 제162조)이지만 기산점은 사안마다 달라질 수 있으니 늦지 않게 청구하세요.",
          law: "공동주택관리법 제30조 제1항 · 시행령 제31조 제8항·제9항 · 민법 제162조 제1항"
        });
      }
    } else if (common) {
      finds.push({
        tone: "mute", title: "장기수선충당금 — 고지서를 한 번 확인해 보세요",
        body: "관리비 고지서에 「장기수선충당금」 항목이 따로 적혀 있다면 그 금액은 집주인이 내야 할 돈입니다. 항목이 보이면 월 금액을 위에 넣어 계산해 보세요. 많게는 몇십만 원이 됩니다.",
        law: "공동주택관리법 제30조 제1항"
      });
    }

    /* 청소비 */
    if (cleanFee > 0) {
      if (!D.cleanClause.checked) {
        finds.push({
          tone: "bad", title: "청소비 " + won(cleanFee) + " — 특약 없이 공제할 근거가 없습니다",
          body: "계약서에 청소비 부담 조항이 없다면 보증금에서 공제할 근거가 없습니다. 살면서 생기는 통상적인 오염과 퇴실 청소는 임대인 부담으로 본 판결이 여러 건 있습니다. 이미 공제됐다면 부당이득 반환을 청구할 수 있습니다.",
          law: "서울중앙지법 2007. 5. 31. 선고 2005가합100279 · 수원지법 2021나67046 · 민법 제741조"
        });
      } else if (!D.cleanProof.checked) {
        finds.push({
          tone: "warn", title: "청소비 " + won(cleanFee) + " — 특약은 있지만 지출 증빙이 없습니다",
          body: "특약이 있어도 실제로 지출했다는 견적서·영수증이 없으면 그 금액을 그대로 공제하기 어렵습니다. 금액이 적힌 특약이라면 그 범위까지만 부담하면 되고, 특약 금액을 넘는 추가 공제는 거절할 수 있습니다.",
          law: "수원지법 2025. 1. 8. 선고 2024가단565083(원룸 18.24㎡ 통상 청소비 15만 원 인정)"
        });
      } else if (cleanFee > 200000) {
        finds.push({
          tone: "warn", title: "청소비 " + won(cleanFee) + " — 통상 범위를 넘습니다",
          body: "원룸(전용 18.24㎡) 기준 통상 청소비를 15만 원으로 인정한 판결이 있습니다. 특약에 적힌 금액과 견적서의 작업 범위를 대조해 과도한 부분은 감액을 요청하세요.",
          law: "수원지법 2025. 1. 8. 선고 2024가단565083"
        });
      } else {
        finds.push({
          tone: "mute", title: "청소비 " + won(cleanFee) + " — 특약과 증빙이 갖춰졌습니다",
          body: "특약이 있고 금액도 통상 범위라면 부담하는 쪽이 맞습니다. 다만 계약서에 적힌 금액을 넘는 공제는 거절하고, 영수증 사본을 받아 두세요.",
          law: "민법 제105조 · 수원지법 2025. 1. 8. 선고 2024가단565083"
        });
      }
    }

    /* 공용전기·공용수도 */
    if (D.utilShare.checked) {
      finds.push({
        tone: "mute", title: "공용전기·공용수도 — 항목과 기간을 확인하세요",
        body: "공용부 전기·수도는 관리비 항목이라 거주 기간분은 임차인이 부담하는 것이 일반적입니다. 다만 ① 퇴거 후 발생한 부과분이 정산에 섞이지 않았는지, ② 세대에서 쓴 전기·수도까지 공용으로 중복 부과되지 않았는지 확인하세요. 고지서의 항목별 금액을 요구하면 바로 대조됩니다.",
        law: "공동주택관리법 시행령 제23조(관리비 비목·명세 공개) · 민법 제741조"
      });
    }

    /* TV 수신료 */
    if (D.tvFee.checked) {
      if (D.tvNone.checked) {
        finds.push({
          tone: "good", title: "TV수신료 — 내지 않아도 되는 돈입니다",
          body: "TV 수상기가 없으면 월 2,500원은 부과 대상이 아닙니다. KBS 수신료 콜센터(1588-1801)나 한국전력(123)에 미보유 신고를 하면 다음 고지분부터 빠지고, 그동안 낸 돈도 증빙을 갖춰 환불을 신청할 수 있습니다. 소급 인정 기간은 접수 창구와 증빙에 따라 달라지니 신청할 때 함께 확인하세요.",
          law: "방송법 · KBS 수신료(월 2,500원), 2025년 11월 고지분부터 전기요금 결합 징수"
        });
      } else {
        finds.push({
          tone: "mute", title: "TV수신료 — 퇴거일 이후 고지분은 내지 않아도 됩니다",
          body: "TV가 있으면 보유 기준으로 부과되니 거주 기간분은 부담 대상입니다. 다만 퇴거 후 발생한 고지분까지 정산에서 빠지지 않았는지 확인하고, 퇴거일을 한전·KBS에 알려 부과를 끊으세요.",
          law: "방송법(수신료는 수상기 보유 기준) · KBS 1588-1801 · 한전 123"
        });
      }
    }

    /* 관리비 정액 */
    if (D.mgmtType.value === "fixed") {
      finds.push({
        tone: "warn", title: "정액 관리비 — 항목별 내역을 요구하세요",
        body: "정액으로 걷는 관리비는 실제 사용분보다 많이 걷히기 쉽습니다." + (num(D.mgmtFixed) > 0 ? " 월 " + won(num(D.mgmtFixed)) + " 기준으로 " + months + "개월이면 " + won(num(D.mgmtFixed) * months) + "입니다." : "") + " 고지서에 공용전기·공용수도·수선유지비가 얼마씩인지 내역을 요청하고, 실사용을 넘는 금액은 부당이득 반환을 청구할 수 있습니다.",
        law: "민법 제741조(부당이득) · 공동주택관리법 시행령 제23조(관리비 부과·공개)"
      });
    } else if (D.mgmtType.value === "meter") {
      finds.push({
        tone: "mute", title: "실비 관리비 — 마지막 달 고지서까지 챙기세요",
        body: "검침 방식이면 퇴거 직전 달의 전기·수도·가스 사용분까지 정산 대상입니다. 마지막 고지서와 계량기 사진을 남겨 두면 나중에 다툴 일이 줄어듭니다.",
        law: "민법 제618조 이하(임대차) · 계약서 공과금 조항"
      });
    }

    /* 도배·장판 특약 */
    if (D.tileClause.checked) {
      finds.push({
        tone: "warn", title: "도배·장판 특약 — 문구가 구체적이어야 효력이 있습니다",
        body: "「원상복구하여 반환한다」 정도의 문구만으로는 통상 손모까지 임차인에게 부담시키는 특약으로 보기 어렵다는 판결이 있습니다. 어떤 손모를 얼마나 부담하는지 구체적으로 적혀 있어야 합니다. 01번 계산기로 감가를 반영한 금액을 먼저 확인하세요.",
        law: "서울중앙지법 2007. 5. 31. 선고 2005가합100279 · 창원지법 2018가단106923"
      });
    }

    /* 미납 */
    if (D.arrears.checked) {
      finds.push({
        tone: "mute", title: "미납 관리비·공과금 — 영수증과 대조하세요",
        body: "미납분은 정당한 공제 대상입니다. 다만 금액이 정확한지 영수증·고지서와 하나씩 맞춰 보고, 이미 낸 돈이 미납으로 잡혀 있지 않은지 확인하세요.",
        law: "민법 제618조 이하 · 계약서 관리비 조항"
      });
    }

    /* verdict */
    var tone = total > 0 ? "good" : "mute";
    var pillMap = { good: '<span class="pill good">청구 가능</span>', mute: '<span class="pill mute">확인 필요</span>', warn: '<span class="pill warn">주의</span>', bad: '<span class="pill bad">근거 없음</span>' };
    $("diag-verdict").innerHTML =
      '<div class="top"><h3>' + (total > 0 ? "지금 챙길 수 있는 돈 " + won(total) : "아직 챙길 돈이 계산되지 않았습니다") + "</h3>" + pillMap[tone] + "</div>" +
      '<div class="amounts">' +
        '<div class="amt safe"><div class="k">장기수선충당금 반환</div><div class="v">' + won(refundable) + "</div></div>" +
        '<div class="amt safe"><div class="k">근거 없는 청소비</div><div class="v">' + won(disputeClean) + "</div></div>" +
        '<div class="amt"><div class="k">합계</div><div class="v">' + won(total) + "</div></div>" +
      "</div>" +
      '<p class="lede-sm">03번 탭에서 이 금액이 채워진 문자를 그대로 복사해 보낼 수 있습니다.</p>';

    $("finds").innerHTML = finds.length
      ? finds.map(function (f) {
          return '<div class="find">' +
            '<div class="fh">' + pillMap[f.tone] + '<span class="ft">' + esc(f.title) + "</span></div>" +
            "<p>" + esc(f.body) + "</p>" +
            '<div class="law"><b>근거</b> ' + esc(f.law) + "</div>" +
          "</div>";
        }).join("")
      : '<p class="empty">값을 넣으면 항목별로 근거와 함께 진단합니다.</p>';

    if (document.querySelector('.tpl[aria-pressed="true"]') && document.querySelector('.tpl[aria-pressed="true"]').dataset.tpl !== "dep") {
      renderLetter();
    }
    refreshCta();
  }

  Object.keys(D).forEach(function (k) {
    D[k].addEventListener("input", diagnose);
    D[k].addEventListener("change", diagnose);
  });

  /* ---------- 03 문자 ---------- */
  var tpl = "lta";
  var M = { to: $("mTo"), me: $("mMe"), place: $("mPlace"), date: $("mDate"), due: $("mDue"), acct: $("mAcct") };
  var TPL_NAME = { lta: "장기수선충당금 반환 요청", clean: "청소비 과다 청구 정중 거절", dep: "원상복구 감가상각 근거 제시" };

  function sig() {
    var acct = M.acct.value.trim();
    return (acct ? "입금 계좌: " + acct + "\n\n" : "") + M.me.value.trim() + " 드림";
  }
  function head() {
    return "안녕하세요, " + M.to.value.trim() + ".\n" + M.place.value.trim() + " " + M.me.value.trim() + "입니다.\n\n";
  }
  /* 값이 비어 있으면 0원 대신 채워 넣을 자리(○)로 표시 */
  function money(n) { return n > 0 ? won(n) : "○,○○○원"; }
  function period(n) { return n > 0 ? n + "개월" : "○개월"; }

  function letterLTA() {
    var months = num(D.ltaPaid) > 0 ? num(D.ltaPaid) : num(D.liveMonths);
    var monthly = num(D.ltaMonthly);
    var sum = monthly * months;
    var t = head() + M.date.value.trim() + "부로 임대차계약이 끝나 보증금 정산을 앞두고 연락드립니다.\n\n";
    if (D.ltaClause.checked) {
      return t +
        "관리비에 포함해 제가 납부해 온 장기수선충당금 정산을 확인하고 싶습니다.\n\n" +
        "계약서 특약에 장기수선충당금 부담에 관한 문구가 있는 것으로 알고 있습니다. 다만 장기수선충당금은 「공동주택관리법」 제30조 제1항에서 소유자가 부담하는 비용으로 정하고 있고, 임차인이 대신 낸 경우 같은 법 시행령 제31조 제8항에서 반환하도록 하고 있습니다. 특약 문구가 장기수선충당금을 직접 특정한 것인지, 제가 낸 금액이 얼마인지 서로 확인한 뒤 정산하고 싶습니다.\n\n" +
        "· 고지서상 월 장기수선충당금: " + money(monthly) + "\n· 납부 기간: " + period(months) + "\n· 합계: " + money(sum) + "\n\n" +
        "관리사무소에서 납부확인서를 발급받아 보내드리겠습니다. " + M.due.value.trim() + "까지 회신 부탁드립니다.\n\n" + sig();
    }
    return t +
      "관리비에 포함해 제가 대신 납부한 장기수선충당금 반환을 요청드립니다.\n\n" +
      "· 고지서상 월 장기수선충당금: " + money(monthly) + "\n" +
      "· 납부 기간: " + period(months) + "\n" +
      "· 반환 요청 금액: " + money(sum) + "\n\n" +
      "장기수선충당금은 「공동주택관리법」 제30조 제1항에 따라 소유자가 부담하는 비용이고, 임차인이 대신 납부한 경우 같은 법 시행령 제31조 제8항에 따라 그 금액을 반환받을 수 있습니다. 관리사무소에서 납부확인서를 발급받아 함께 보내드리겠습니다.\n\n" +
      "보증금 반환 때 함께 정산해 주시면 감사하겠습니다. " + M.due.value.trim() + "까지 회신 부탁드립니다.\n\n" + sig();
  }

  function letterClean() {
    var fee = num(D.cleanFee);
    var t = head() + "퇴실 정산에서 청소비 " + money(fee) + "을(를) 공제하겠다고 하셔서 연락드립니다.\n\n";
    if (D.cleanClause.checked) {
      return t +
        "계약서 특약에 따라 청소비를 부담하는 점은 인정합니다. 다만 지급 전에 실제 지출 내역과 작업 범위를 확인하고 싶습니다.\n\n" +
        "청소업체 견적서나 영수증을 보내주시면 확인 후 정산하겠습니다. 특약에 적힌 금액을 넘는 추가 공제는 받아들이기 어렵고, 통상적인 청소 범위를 넘는 부분은 조정을 요청드릴 수 있습니다.\n\n" +
        M.due.value.trim() + "까지 회신 부탁드립니다.\n\n" + sig();
    }
    return t +
      "계약서에 청소비 부담 특약이 없어 공제에 동의하기 어렵습니다.\n\n" +
      "살면서 통상적으로 사용해 생기는 오염과 마모는 임차인이 부담하는 것이 아니라는 것이 법원의 판단입니다(서울중앙지방법원 2007. 5. 31. 선고 2005가합100279). 퇴실 청소비도 특약이 없으면 임대인 부담으로 본 사례가 있습니다(수원지방법원 2021나67046).\n\n" +
      "계약서에 청소비 조항이 있거나 실제로 지출한 청소 용역 견적서·영수증이 있으시면 보내주세요. 그러면 그 범위 안에서 협의하겠습니다. " + M.due.value.trim() + "까지 회신 부탁드립니다.\n\n" + sig();
  }

  function letterDep() {
    var rows = items.map(computeItem).filter(function (r) { return r.amount > 0; });
    var totalAmount = rows.reduce(function (s, r) { return s + r.amount; }, 0);
    var totalCap = rows.reduce(function (s, r) { return s + r.cap; }, 0);
    var diff = Math.max(0, totalAmount - totalCap);
    var t = head() + M.date.value.trim() + " 퇴실 후 원상복구비로 " + money(totalAmount) + "을(를) 청구(공제)하셨습니다. 항목별로 내용연수에 따른 감가상각을 반영하면 아래와 같이 산정됩니다.\n\n";

    if (!rows.length) {
      return t +
        "아직 항목별 금액을 확인하지 못했습니다. 항목별 청구 내역서와 견적서를 보내주시면 감가상각을 반영해 다시 계산하겠습니다.\n\n" +
        "살면서 통상적으로 생기는 변색·눌린 자국·못자국 같은 손모는 특약이 없는 한 임대인 부담이라는 것이 법원의 판단입니다(서울중앙지방법원 2005가합100279). " +
        M.due.value.trim() + "까지 회신 부탁드립니다.\n\n" + sig();
    }
    var lines = rows.map(function (r) {
      if (r.amount > 0 && r.cap === 0) return "· " + r.label + ": " + won(r.amount) + " 청구 — " + r.why;
      return "· " + r.label + ": 청구 " + won(r.amount) + " → 적정 상한 " + won(r.cap) + " (내용연수 " + r.life + "년, 경과 " + (Math.round(r.elapsed * 10) / 10) + "년)";
    }).join("\n");

    return t + lines + "\n\n" +
      "합계: 청구 " + won(totalAmount) + " / 감가 반영 적정 상한 " + won(totalCap) + " / 차액 " + won(diff) + "\n\n" +
      "도배·장판은 내용연수 10년을 기준으로 감가하고(창원지방법원 2018가단106923), 통상의 손모는 특약이 없는 한 임대인 부담입니다(서울중앙지방법원 2005가합100279). 항목별 견적서와 손상 사진을 보내주시면 제가 본 상태와 대조해 확인하겠습니다.\n\n" +
      "감가를 반영해 다시 정산해 주시면 감사하겠습니다. " + M.due.value.trim() + "까지 회신 부탁드립니다.\n\n" + sig();
  }

  function renderLetter() {
    var text = tpl === "lta" ? letterLTA() : tpl === "clean" ? letterClean() : letterDep();
    var ta = $("letter");
    ta.value = text;
    $("letter-meta").textContent = TPL_NAME[tpl] + " · " + text.replace(/\s/g, "").length + "자";
    /* 내용에 맞춰 높이를 늘려 스크롤 없이 다 보이게 */
    ta.style.height = "auto";
    ta.style.height = Math.max(290, ta.scrollHeight + 6) + "px";
  }

  document.querySelectorAll(".tpl").forEach(function (btn) {
    btn.addEventListener("click", function () {
      tpl = btn.getAttribute("data-tpl");
      document.querySelectorAll(".tpl").forEach(function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      renderLetter();
    });
  });
  Object.keys(M).forEach(function (k) {
    M[k].addEventListener("input", renderLetter);
  });
  $("clear-name").addEventListener("click", function () {
    M.me.value = "임차인";
    M.acct.value = "";
    renderLetter();
    toast("이름·계좌를 지웠습니다");
  });

  function toast(msg) {
    var el = $("toast");
    el.textContent = msg;
    el.classList.add("on");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove("on"); }, 1900);
  }

  $("copy").addEventListener("click", function () {
    var ta = $("letter");
    var text = ta.value;
    var done = function () { toast("문자 내용을 복사했습니다"); };
    var fallback = function () {
      try {
        ta.removeAttribute("readonly");
        ta.select();
        ta.setSelectionRange(0, text.length);
        document.execCommand("copy");
        ta.setAttribute("readonly", "readonly");
        window.getSelection().removeAllRanges();
        done();
      } catch (err) {
        ta.setAttribute("readonly", "readonly");
        toast("복사가 안 되면 길게 눌러 직접 복사해 주세요");
      }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else {
      fallback();
    }
  });


  /* ---------- 공통 CTA (진단 결과 5분기) ----------
     · 청소비 청구              → cleaning
     · 도배·장판·마루 원상복구   → wear
     · 과다 청구 의심(다툴 금액 50%↑) → deposit_delay
     · 시설·옵션(보일러·에어컨 등) 수선 → defect
     · 그 밖(장기수선충당금·관리비·미납 정산) → settlement (기본값)
     출시 전이라 링크는 모두 포스타입 1호입니다. data-item-id만 크몽 5호 항목으로
     유지해 두었으니, 승인 뒤 href·data-dest-type만 크몽 URL로 바꾸면 됩니다. */
  var CTA_MAP = {
    cleaning: {
      badge: "청소비 부당 청구 대응",
      title: "청소비·원상복구비 부당 청구, 말로만 거절하면 밀립니다",
      desc: "계약서에 근거가 없는데 공제된 청소비는 부당이득 반환을 청구할 수 있습니다. 위 판정 금액을 근거로 쓰고, 계약서 특약 문구와 퇴실 정산 순서는 12쪽 체크리스트로 챙기세요.",
      btn: "청소비 부당 청구 거절 문자 3종 + 특약 대응표 받기 →",
      item: "pack_05_cleaning"
    },
    wear: {
      badge: "원상복구 감가 협상",
      title: "벽지·장판은 내용연수 10년, 새로 깔라는 청구는 감가부터 따져야 합니다",
      desc: "도배·장판은 내용연수 10년을 기준으로 감가합니다(창원지법 2018가단106923). 위 표의 적정 상한을 근거로 감액을 요구하고, 원상복구 범위 특약 문구는 체크리스트에서 확인하세요.",
      btn: "자연 마모 입증 기준표 + 감가상각 협상 문구 보기 →",
      item: "pack_05_wear"
    },
    deposit_delay: {
      badge: "보증금 반환 지연 대응",
      title: "다툴 돈이 정해졌다면, 독촉은 말이 아니라 기록으로 남겨야 합니다",
      desc: "청구액의 절반 이상이 근거 없는 금액일 수 있는 상황입니다. 청구 → 회신 기한 → 내용증명 순서로 날짜를 남기면 지연될수록 근거가 쌓입니다. 회신 기한이 들어간 문자는 3번 탭에서 바로 복사할 수 있습니다.",
      btn: "보증금 지연 대응 타임라인 + 내용증명 작성 양식 받기 →",
      item: "pack_05_deposit_delay"
    },
    defect: {
      badge: "노후·옵션 수선 분담",
      title: "결로·곰팡이·보일러 고장은 노후인지 사용 부주의인지로 부담이 갈립니다",
      desc: "노후로 생긴 하자와 옵션 고장은 임대인 수선 의무 범위인 경우가 많습니다. 입주 당시 사진과 고장 시점을 남기고, 수선비 분담 기준과 거절 문구를 확인하세요.",
      btn: "시설·옵션 수선비 분담 기준표 + 거절 스크립트 보기 →",
      item: "pack_05_defect"
    },
    settlement: {
      badge: "퇴실 정산 자료",
      title: "장기수선충당금·관리비 정산, 순서만 맞추면 새는 돈이 줄어듭니다",
      desc: "장기수선충당금은 소유자 부담입니다(공동주택관리법 제30조). 반환 청구 문구와 관리비·공과금 정산, 보증금 반환 체크포인트를 A4 12쪽으로 정리했습니다.",
      btn: "퇴실 정산 자동 계산 시트 + 장기수선충당금 청구 문구 →",
      item: "pack_05_settlement"
    }
  };
  var FACILITY_TYPES = { tile: 1, window: 1, door: 1, boiler: 1, aircon: 1, fridge: 1, washer: 1, lock: 1, induction: 1, sink: 1, closet: 1, desk: 1, custom: 1 };

  function ctaKind() {
    if (num(D.cleanFee) > 0) return "cleaning";

    var totalAmount = 0, totalCap = 0, wearAmount = 0, facilityAmount = 0;
    items.forEach(function (it) {
      var r = computeItem(it);
      totalAmount += r.amount;
      totalCap += r.cap;
      if (r.amount <= 0) return;
      if (it.type === "wallpaper" || it.type === "floor" || it.type === "maru") wearAmount += r.amount;
      else if (FACILITY_TYPES[it.type]) facilityAmount += r.amount;
    });

    if (wearAmount > 0) return "wear";
    if (totalAmount > 0 && (totalAmount - totalCap) >= totalAmount * 0.5) return "deposit_delay";
    if (facilityAmount > 0) return "defect";
    return "settlement";
  }

  function applyCta(kind) {
    var conf = CTA_MAP[kind] || CTA_MAP.settlement;
    var boxes = document.querySelectorAll('[data-mn-cta-box="toesil"]');
    for (var i = 0; i < boxes.length; i++) {
      var box = boxes[i];
      var badge = box.querySelector('[data-mn-cta-part="badge"]');
      var title = box.querySelector('[data-mn-cta-part="title"]');
      var desc = box.querySelector('[data-mn-cta-part="desc"]');
      var btn = box.querySelector('[data-mn-cta-part="btn"]');
      if (badge) badge.textContent = conf.badge;
      if (title) title.textContent = conf.title;
      if (desc) desc.textContent = conf.desc;
      if (btn) {
        btn.textContent = conf.btn;
        btn.setAttribute("data-item-id", conf.item);
        btn.setAttribute("data-cta-kind", kind);
      }
    }
  }

  /* 수동 확인용: 화면에서 mnSetDepositCta('wear') 처럼 호출하면 그 문구로 고정됩니다. */
  var ctaLocked = false;
  window.mnSetDepositCta = function (kind) {
    if (!CTA_MAP[kind]) return false;
    ctaLocked = true;
    applyCta(kind);
    return true;
  };

  function refreshCta() {
    if (ctaLocked) return;
    applyCta(ctaKind());
  }

  /* ---------- tabs ---------- */
  var tabs = [].slice.call(document.querySelectorAll('[role="tab"]'));
  function selectTab(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { selectTab(t); });
    t.addEventListener("keydown", function (e) {
      var next = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next = tabs[(i + 1) % tabs.length];
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === "Home") next = tabs[0];
      else if (e.key === "End") next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); next.focus(); selectTab(next); }
    });
  });

  /* ---------- init ---------- */
  renderItems();
  diagnose();
  renderLetter();
  refreshCta();
})();
