/* 한끼값 — 앱 로직 (외부 요청 없음, 저장은 localStorage만) */
(function () {
  'use strict';

  var D = window.MEAL_DATA;
  var ING = D.INGREDIENTS;
  var MENUS = D.MENUS;
  var CORNERS = D.CORNERS;
  var BY_ID = {};
  MENUS.forEach(function (m) { BY_ID[m.id] = m; });

  var DAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
  var DAY_NAMES = ['월', '화', '수', '목', '금', '토', '일'];
  var SLOTS = [{ k: 'lunch', n: '점심' }, { k: 'dinner', n: '저녁' }];
  var STORE_KEY = 'hankkigap.v1';
  var WEEKS = 52 / 12;
  var DEFAULT_HOME = 3400;
  var CONV = [
    { icon: '🍗', label: '치킨', unit: '마리', price: 23000 },
    { icon: '☕', label: '아메리카노', unit: '잔', price: 4500 },
    { icon: '🍿', label: '넷플릭스', unit: '개월', price: 13500 }
  ];

  /* ── 상태 ───────────────────────────────── */
  function defaultPlan() {
    var map = {
      'mon-lunch': ['tofuKimchiRice'], 'mon-dinner': ['spamKimchiFriedRice'],
      'tue-lunch': ['tunaMayoRice'], 'tue-dinner': ['udonNabe'],
      'wed-lunch': ['mushroomPasta'], 'wed-dinner': ['tunaKimchiStew'],
      'thu-lunch': ['chickenSteakRice'], 'thu-dinner': ['cornCheeseRice'],
      'fri-lunch': ['curryRice'], 'fri-dinner': ['porkDuruchigi'],
      'sat-lunch': ['eggToast'], 'sat-dinner': ['out'],
      'sun-lunch': ['yogurtGranola'], 'sun-dinner': ['out']
    };
    var plan = {};
    Object.keys(map).forEach(function (k) {
      plan[k] = map[k][0] === 'out' ? { out: true, servings: 1 } : { menuId: map[k][0], servings: 1 };
    });
    return plan;
  }

  function defaultState() {
    return { sim: { deliveries: 5, deliveryCost: 16500, homeCost: null }, plan: defaultPlan(), have: {} };
  }

  var state = load();

  function load() {
    var base = defaultState();
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return base;
      var s = JSON.parse(raw);
      if (s && typeof s === 'object') {
        if (s.sim && typeof s.sim === 'object') {
          ['deliveries', 'deliveryCost'].forEach(function (k) {
            if (typeof s.sim[k] === 'number' && isFinite(s.sim[k])) base.sim[k] = s.sim[k];
          });
          if (typeof s.sim.homeCost === 'number' && isFinite(s.sim.homeCost)) base.sim.homeCost = s.sim.homeCost;
        }
        if (s.plan && typeof s.plan === 'object') {
          var plan = {};
          DAY_KEYS.forEach(function (d) {
            SLOTS.forEach(function (sl) {
              var key = d + '-' + sl.k;
              var cell = s.plan[key];
              if (!cell) return;
              if (cell.out) { plan[key] = { out: true, servings: 1 }; return; }
              if (cell.menuId && BY_ID[cell.menuId]) {
                var sv = Math.min(4, Math.max(1, parseInt(cell.servings, 10) || 1));
                plan[key] = { menuId: cell.menuId, servings: sv };
              }
            });
          });
          base.plan = plan;
        }
        if (s.have && typeof s.have === 'object') {
          Object.keys(s.have).forEach(function (k) { if (ING[k] && s.have[k]) base.have[k] = true; });
        }
      }
    } catch (e) { /* 저장값이 깨졌으면 기본값으로 */ }
    return base;
  }

  var saveTimer = null;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
    }, 120);
  }

  /* ── 계산 ───────────────────────────────── */
  function unitPrice(id) { return ING[id].price / ING[id].per; }

  function menuCost(m, sv) {
    var c = 0;
    for (var k in m.ing) c += unitPrice(k) * m.ing[k] * sv;
    return Math.round(c);
  }

  function planStats() {
    var usage = {}, meals = 0, out = 0, homeCost = 0, minutes = 0, servings = 0;
    var daily = [0, 0, 0, 0, 0, 0, 0];
    DAY_KEYS.forEach(function (dk, di) {
      SLOTS.forEach(function (sl) {
        var cell = state.plan[dk + '-' + sl.k];
        if (!cell) return;
        var sv = cell.servings || 1;
        if (cell.out) { out += 1; daily[di] += state.sim.deliveryCost; return; }
        var m = BY_ID[cell.menuId];
        if (!m) return;
        meals += 1; servings += sv; minutes += m.minutes;
        var c = menuCost(m, sv);
        homeCost += c; daily[di] += c;
        for (var k in m.ing) usage[k] = (usage[k] || 0) + m.ing[k] * sv;
      });
    });

    var items = Object.keys(usage).map(function (id) {
      var ing = ING[id], used = usage[id];
      var packs = Math.max(1, Math.ceil(used / ing.per - 1e-9));
      return {
        id: id, ing: ing, used: used, packs: packs,
        price: ing.price * packs, raw: unitPrice(id) * used, have: !!state.have[id]
      };
    });
    items.sort(function (a, b) {
      var d = CORNERS.indexOf(a.ing.corner) - CORNERS.indexOf(b.ing.corner);
      return d !== 0 ? d : a.ing.name.localeCompare(b.ing.name, 'ko');
    });

    var total = 0, raw = 0, checked = 0;
    items.forEach(function (it) {
      if (it.have) return;
      total += it.price; raw += it.raw; checked += 1;
    });

    return {
      usage: usage, items: items, meals: meals, out: out, homeCost: homeCost,
      minutes: minutes, servings: servings, daily: daily,
      groceryTotal: total, groceryRaw: Math.round(raw), leftover: Math.round(total - raw), checked: checked
    };
  }

  function monthlyGrocery(st) {
    // 이 식단을 4주 반복한다고 보고, 포장 단위로 사는 실제 결제액을 계산
    var cost = 0, used = 0;
    st.items.forEach(function (it) {
      used += it.used * 4;
      if (it.have) return;
      var packs = Math.max(1, Math.ceil(it.used * 4 / it.ing.per - 1e-9));
      cost += packs * it.ing.price;
    });
    var meals = st.meals * 4;
    return { cost: Math.round(cost), meals: meals, perMeal: meals ? Math.round(cost / meals) : 0 };
  }

  function simNumbers() {
    var st = planStats();
    var avgHome = st.meals ? Math.round(st.homeCost / st.meals) : DEFAULT_HOME;
    var home = state.sim.homeCost == null ? avgHome : state.sim.homeCost;
    var mealsMonth = state.sim.deliveries * WEEKS;
    var deliveryMonth = Math.round(mealsMonth * state.sim.deliveryCost);
    var homeMonth = Math.round(mealsMonth * home);
    var saveMonth = deliveryMonth - homeMonth;
    var avgMinutes = st.meals ? Math.round(st.minutes / st.meals) : 9;
    return {
      plan: st, avgHome: avgHome, home: home, auto: state.sim.homeCost == null,
      mealsMonth: mealsMonth, deliveryMonth: deliveryMonth, homeMonth: homeMonth,
      saveMonth: saveMonth, saveYear: saveMonth * 12,
      perMeal: state.sim.deliveryCost - home,
      cookMonth: Math.round(mealsMonth * avgMinutes)
    };
  }

  /* ── 포맷 ───────────────────────────────── */
  function won(n) { return Math.round(n).toLocaleString('ko-KR'); }
  function compact(n) {
    var a = Math.abs(Math.round(n)), sign = n < 0 ? '-' : '';
    if (a >= 100000000) return { num: sign + (a / 100000000).toFixed(a >= 1000000000 ? 0 : 1), unit: '억원' };
    if (a >= 100000) return { num: sign + Math.round(a / 10000).toLocaleString('ko-KR'), unit: '만원' };
    return { num: sign + a.toLocaleString('ko-KR'), unit: '원' };
  }
  function qty(n) { return (Math.round(n * 10) / 10).toLocaleString('ko-KR'); }
  function elapsed(min) {
    var h = Math.floor(min / 60), m = min % 60;
    return h ? h + '시간' + (m ? ' ' + m + '분' : '') : m + '분';
  }

  /* ── DOM ────────────────────────────────── */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var el = {
    kpiWeek: $('#kpiWeek'), kpiMeal: $('#kpiMeal'), kpiSave: $('#kpiSave'),
    deliveries: $('#simDeliveries'), deliveryCost: $('#simCost'), homeCost: $('#simHome'),
    outDeliveries: $('#outDeliveries'), outCost: $('#outCost'), outHome: $('#outHome'),
    autoHome: $('#autoHome'),
    saveBig: $('#saveBig'), saveSub: $('#saveSub'), resultNote: $('#resultNote'),
    barDelivery: $('#barDelivery'), barHome: $('#barHome'),
    amtDelivery: $('#amtDelivery'), amtHome: $('#amtHome'),
    convChips: $('#convChips'), simSummary: $('#simSummary'),
    planGrid: $('#planGrid'), planSum: $('#planSum'), recipeList: $('#recipeList'), recipeCount: $('#recipeCount'),
    grocery: $('#grocery'), gTotal: $('#gTotal'), gSplit: $('#gSplit'), gProgress: $('#gProgress'),
    gCap: $('#gCap'), gBody: $('#gBody'), gFootNote: $('#gFootNote'), copyList: $('#copyList'),
    cmpMineMeal: $('#cmpMineMeal'), cmpMineMonth: $('#cmpMineMonth'), cmpMinePrep: $('#cmpMinePrep'),
    overlay: $('#overlay'), sheet: $('#sheet'), sheetTitle: $('#sheetTitle'),
    sheetBody: $('#sheetBody'), filters: $('#filters'), search: $('#pickSearch'),
    stepperVal: $('#stepperVal'), stepMinus: $('#stepMinus'), stepPlus: $('#stepPlus'),
    toast: $('#toast'), stapleToggle: $('#stapleToggle')
  };

  var pick = { key: null, filter: '전체', q: '', servings: 1 };
  var createdFocus = null;

  /* ── 히어로 KPI ─────────────────────────── */
  function renderHero() {
    var s = simNumbers(), st = s.plan;
    var week = st.homeCost;
    var c1 = compact(week), c2 = compact(st.meals ? Math.round(st.homeCost / st.meals) : 0), c3 = compact(s.saveMonth);
    el.kpiWeek.innerHTML = c1.num + '<small>' + c1.unit + '</small>';
    el.kpiMeal.innerHTML = c2.num + '<small>' + c2.unit + '</small>';
    el.kpiSave.innerHTML = c3.num + '<small>' + c3.unit + '</small>';
  }

  /* ── 계산기 ─────────────────────────────── */
  function paintRange(input) {
    var min = +input.min, max = +input.max, v = +input.value;
    input.style.setProperty('--pct', ((v - min) / (max - min) * 100) + '%');
  }

  function renderSim() {
    var s = simNumbers();
    el.deliveries.value = state.sim.deliveries;
    el.deliveryCost.value = state.sim.deliveryCost;
    el.homeCost.value = s.home;

    el.outDeliveries.innerHTML = state.sim.deliveries + '<small>회/주</small>';
    el.outCost.innerHTML = won(state.sim.deliveryCost) + '<small>원</small>';
    el.outHome.innerHTML = won(s.home) + '<small>원</small>';
    [el.deliveries, el.deliveryCost, el.homeCost].forEach(paintRange);

    el.autoHome.hidden = s.auto;
    el.autoHome.textContent = '계획 평균 ' + won(s.avgHome) + '원';

    var neg = s.saveMonth < 0;
    var main = compact(s.saveMonth);
    el.saveBig.innerHTML = (neg ? '−' : '') + Math.abs(s.saveMonth).toLocaleString('ko-KR') + '<small>원</small>';
    el.saveBig.style.color = neg ? 'var(--red)' : '';
    el.saveBig.parentNode.querySelector('[data-role="saveLabel"]').textContent = neg ? '한 달에 더 나가는 돈' : '한 달에 남는 돈';

    el.saveSub.innerHTML = '1년이면 <b>' + (neg ? '−' : '') + won(Math.abs(s.saveYear)) + '원</b> · 한 끼 바꿀 때마다 <b>' +
      (s.perMeal < 0 ? '−' : '') + won(Math.abs(s.perMeal)) + '원</b>';

    var maxV = Math.max(s.deliveryMonth, s.homeMonth, 1);
    el.barDelivery.style.width = '0%';
    el.barHome.style.width = '0%';
    el.amtDelivery.textContent = won(s.deliveryMonth) + '원';
    el.amtHome.textContent = won(s.homeMonth) + '원';
    requestAnimationFrame(function () {
      el.barDelivery.style.width = Math.max(2, s.deliveryMonth / maxV * 100) + '%';
      el.barHome.style.width = Math.max(2, s.homeMonth / maxV * 100) + '%';
    });

    if (state.sim.deliveries === 0) {
      el.resultNote.innerHTML = '배달 횟수가 <b>0회</b>라 절약액도 0원이에요. 지금 한 주에 몇 번 시키는지 슬라이더를 올려보세요.';
    } else if (neg) {
      el.resultNote.innerHTML = '이 조합에서는 <b>집밥이 더 비싸요</b>. 1끼 단가를 낮추거나, 배달에 붙는 배달팁·최소주문 금액을 함께 넣어보세요.';
    } else {
      el.resultNote.innerHTML = '배달 ' + state.sim.deliveries + '회를 그대로 집밥으로 바꿨을 때 기준이에요. 월 요리 시간은 약 <b>' +
        elapsed(s.cookMonth) + '</b> — 하루 ' + Math.round(s.cookMonth / 30) + '분 정도예요. 장보기에서 남는 재료값은 빼지 않았으니 실제 절약액은 조금 줄 수 있어요.';
    }

    var chips = CONV.map(function (c) {
      var n = Math.floor(Math.abs(s.saveMonth) / c.price);
      if (n < 1) return '';
      return '<span class="chip-static">' + c.icon + ' ' + c.label + ' <b>' + n + c.unit + '</b></span>';
    }).filter(Boolean).join('');
    el.convChips.innerHTML = s.saveMonth > 0 && chips
      ? '<span class="chip-static">한 달 절약액이면</span>' + chips
      : '';

    el.simSummary.textContent = '한 달 배달 ' + won(s.deliveryMonth) + '원, 집밥 ' + won(s.homeMonth) + '원, 차액 ' + won(s.saveMonth) + '원';
    renderHero();
    renderCompare();
  }

  /* ── 주간 식단 ──────────────────────────── */
  function todayIndex() { return (new Date().getDay() + 6) % 7; }

  function renderPlan() {
    var st = planStats(), ti = todayIndex();
    var html = '';
    DAY_KEYS.forEach(function (dk, di) {
      var dayCost = st.daily[di];
      html += '<article class="day"><div class="day-top"><span class="day-name' + (di === ti ? ' today' : '') + '">' +
        DAY_NAMES[di] + '</span><span class="day-cost">' + (dayCost ? won(dayCost) + '원' : '—') + '</span></div>';
      SLOTS.forEach(function (sl) {
        var key = dk + '-' + sl.k;
        var cell = state.plan[key];
        var label = sl.n;
        if (cell && cell.out) {
          html += '<button class="slot is-out" data-slot="' + key + '" aria-label="' + DAY_NAMES[di] + '요일 ' + label + ' 외식 변경">' +
            '<span class="slot-ico">🥡</span><span class="slot-txt"><span class="slot-name">외식 · 배달</span>' +
            '<span class="slot-meta">' + label + ' · ' + won(state.sim.deliveryCost) + '원</span></span></button>';
        } else if (cell && BY_ID[cell.menuId]) {
          var m = BY_ID[cell.menuId], sv = cell.servings || 1;
          html += '<button class="slot" data-slot="' + key + '" aria-label="' + DAY_NAMES[di] + '요일 ' + label + ' ' + m.name + ' 변경">' +
            '<span class="slot-ico">' + m.emoji + '</span><span class="slot-txt"><span class="slot-name">' + m.name + '</span>' +
            '<span class="slot-meta">' + label + ' · ' + m.minutes + '분 · ' + won(menuCost(m, sv)) + '원' + (sv > 1 ? ' (' + sv + '인분)' : '') + '</span></span></button>';
        } else {
          html += '<button class="slot is-empty" data-slot="' + key + '" aria-label="' + DAY_NAMES[di] + '요일 ' + label + ' 메뉴 담기">' +
            '<span class="slot-ico">＋</span><span class="slot-txt"><span class="slot-name">' + label + ' 메뉴 담기</span>' +
            '<span class="slot-meta">눌러서 고르기</span></span></button>';
        }
      });
      html += '</article>';
    });
    el.planGrid.innerHTML = html;

    var totalMeals = st.meals + st.out;
    el.planSum.innerHTML =
      '<span class="chip-static">집밥 <b>' + st.meals + '끼</b></span>' +
      '<span class="chip-static">외식·배달 <b>' + st.out + '끼</b></span>' +
      '<span class="chip-static">1끼 평균 <b>' + won(st.meals ? Math.round(st.homeCost / st.meals) : 0) + '원</b></span>' +
      '<span class="chip-static">요리 시간 <b>' + elapsed(st.minutes) + '</b></span>' +
      (totalMeals === 0 ? '<span class="chip-static">아직 담긴 메뉴가 없어요</span>' : '');

    renderRecipes();
    renderGrocery();
  }

  function renderRecipes() {
    var seen = {}, list = [];
    DAY_KEYS.forEach(function (dk) {
      SLOTS.forEach(function (sl) {
        var cell = state.plan[dk + '-' + sl.k];
        if (!cell || cell.out || !BY_ID[cell.menuId] || seen[cell.menuId]) return;
        seen[cell.menuId] = true;
        list.push(BY_ID[cell.menuId]);
      });
    });
    el.recipeCount.textContent = list.length ? list.length + '개' : '';
    if (!list.length) {
      el.recipeList.innerHTML = '<p class="g-empty">메뉴를 담으면 레시피가 여기에 모여요.</p>';
      return;
    }
    el.recipeList.innerHTML = list.map(function (m) {
      var names = Object.keys(m.ing).map(function (k) { return ING[k].name.replace(/\(.*\)/, ''); }).join(' · ');
      return '<details class="recipe"><summary><span>' + m.emoji + ' ' + m.name +
        '<em>' + m.method + ' ' + m.minutes + '분 · 1인분 ' + won(menuCost(m, 1)) + '원</em></span></summary>' +
        '<div class="recipe-body"><p class="r-ing">재료(1인분): ' + names + '</p><ol>' +
        m.steps.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol></div></details>';
    }).join('');
  }

  /* ── 장보기 ─────────────────────────────── */
  function renderGrocery() {
    var st = planStats();
    if (!st.items.length) {
      el.gTotal.innerHTML = '0<small>원</small>';
      el.gSplit.innerHTML = '<span class="chip-static">메뉴를 담으면 자동으로 만들어져요</span>';
      el.gProgress.style.width = '0%';
      el.gCap.textContent = '담긴 메뉴 없음';
      el.gBody.innerHTML = '<p class="g-empty">🍚 위 식단표에서 메뉴를 담으면<br>필요한 재료와 예상 장보기 금액이 여기에 쌓여요.</p>';
      el.gFootNote.textContent = '';
      return;
    }

    var total = 0, raw = 0, checked = 0;
    st.items.forEach(function (it) { if (!it.have) { total += it.price; raw += it.raw; checked += 1; } });

    var mo = monthlyGrocery(st);
    var staplesAll = STAPLES.every(function (id) { return state.have[id]; });
    el.stapleToggle.textContent = staplesAll ? '쌀·양념 되돌리기' : '쌀·양념 빼기';
    el.stapleToggle.setAttribute('aria-pressed', staplesAll ? 'true' : 'false');
    el.gTotal.innerHTML = won(total) + '<small>원</small>';
    el.gSplit.innerHTML =
      '<span class="chip-static">재료 쓴 만큼 <b>' + won(raw) + '원</b></span>' +
      '<span class="chip-static">다음 주로 <b>' + won(total - raw) + '원</b></span>' +
      '<span class="chip-static">' + st.checked + '개 품목</span>' +
      (mo.meals ? '<span class="chip-static">4주 반복하면 월 <b>' + won(mo.cost) + '원</b> · 1끼 <b>' + won(mo.perMeal) + '원</b></span>' : '');

    var pct = st.items.length ? Math.round(checked / st.items.length * 100) : 0;
    el.gProgress.style.width = pct + '%';
    el.gCap.textContent = '담은 품목 ' + checked + ' / ' + st.items.length + ' · 체크를 풀면 "집에 있는 재료"로 빼요';

    var html = '';
    CORNERS.forEach(function (corner) {
      var rows = st.items.filter(function (it) { return it.ing.corner === corner; });
      if (!rows.length) return;
      var sum = 0, cnt = 0;
      rows.forEach(function (it) { if (!it.have) { sum += it.price; cnt += 1; } });
      html += '<details class="g-group" open><summary>' + corner + '<span class="cnt">' + cnt + '개 · ' + won(sum) + '원</span></summary>';
      rows.forEach(function (it) {
        var qtext = '필요 ' + qty(it.used) + '인분 · 포장 ' + qty(it.packs * it.ing.per) + '인분';
        html += '<label class="g-row' + (it.have ? ' is-have' : '') + '">' +
          '<input type="checkbox" data-have="' + it.id + '"' + (it.have ? '' : ' checked') + '>' +
          '<span class="box"></span>' +
          '<span class="g-name">' + it.ing.name + '<i>' + it.ing.pack + ' × ' + it.packs + '</i><span class="g-qty">' + qtext + '</span></span>' +
          '<span class="leader"></span>' +
          '<span class="g-price">' + won(it.price) + '원</span></label>';
      });
      html += '</details>';
    });
    el.gBody.innerHTML = html;

    var outCost = st.out * state.sim.deliveryCost;
    el.gFootNote.innerHTML = '장보기 ' + won(total) + '원' +
      (outCost ? ' + 외식 ' + st.out + '끼 ' + won(outCost) + '원' : '') +
      ' = 이번 주 <b>' + won(total + outCost) + '원</b>';
  }

  function copyList() {
    var st = planStats();
    if (!st.items.length) { toast('먼저 메뉴를 담아 주세요'); return; }
    var lines = ['🛒 이번 주 장보기 (' + DAY_NAMES[0] + '~' + DAY_NAMES[6] + ')'];
    CORNERS.forEach(function (corner) {
      var rows = st.items.filter(function (it) { return it.ing.corner === corner && !it.have; });
      if (!rows.length) return;
      lines.push('', '[' + corner + ']');
      rows.forEach(function (it) {
        lines.push('· ' + it.ing.name + ' (' + it.ing.pack + ' × ' + it.packs + ') ' + won(it.price) + '원');
      });
    });
    lines.push('', '합계 ' + won(st.groceryTotal) + '원');
    var text = lines.join('\n');
    var done = function () { toast('장보기 목록을 복사했어요'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, done) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { toast('복사가 안 됐어요. 목록을 직접 선택해 주세요'); }
    document.body.removeChild(ta);
  }

  /* ── 비교표 ─────────────────────────────── */
  function renderCompare() {
    var s = simNumbers();
    var avg = s.plan.meals ? Math.round(s.plan.homeCost / s.plan.meals) : s.home;
    el.cmpMineMeal.innerHTML = '<b>' + won(avg) + '원</b><span class="tag">내 식단</span>';
    el.cmpMineMonth.innerHTML = '<b>' + won(avg * 20) + '원</b> <span style="color:var(--ink-3)">(20끼)</span>';
    var prep = s.plan.meals ? Math.round(s.plan.minutes / s.plan.meals) : 8;
    el.cmpMinePrep.innerHTML = '<b>' + prep + '분</b> (조리+설거지)';
  }

  /* ── 메뉴 시트 ──────────────────────────── */
  var FILTERS = ['전체', '전자레인지', '원팬', '무조리', '3,500원 이하'];
  function renderFilters() {
    el.filters.innerHTML = FILTERS.map(function (f) {
      return '<button class="chip" type="button" data-filter="' + f + '" aria-pressed="' + (pick.filter === f) + '">' + f + '</button>';
    }).join('');
  }

  function renderMenuList() {
    var q = pick.q.trim().toLowerCase();
    var list = MENUS.filter(function (m) {
      if (pick.filter === '3,500원 이하' && menuCost(m, 1) > 3500) return false;
      if (pick.filter !== '전체' && pick.filter !== '3,500원 이하' && m.method !== pick.filter) return false;
      if (!q) return true;
      var hay = (m.name + ' ' + m.method + ' ' + m.note + ' ' + Object.keys(m.ing).map(function (k) { return ING[k].name; }).join(' ')).toLowerCase();
      return hay.indexOf(q) >= 0;
    });
    if (!list.length) {
      el.sheetBody.innerHTML = '<p class="g-empty">조건에 맞는 메뉴가 없어요.<br>다른 필터를 눌러보세요.</p>';
      return;
    }
    el.sheetBody.innerHTML = list.map(function (m) {
      return '<button class="menu" type="button" data-menu="' + m.id + '">' +
        '<span class="m-ico">' + m.emoji + '</span>' +
        '<span class="m-body"><span class="m-name">' + m.name + '</span>' +
        '<span class="m-tags"><span class="m-tag">' + m.method + '</span><span class="m-tag">' + m.minutes + '분</span><span class="m-tag">' + m.note + '</span></span></span>' +
        '<span class="m-cost"><b>' + won(menuCost(m, 1)) + '원</b><span>1인분</span></span></button>';
    }).join('');
  }

  function openPicker(key) {
    pick.key = key;
    var cell = state.plan[key];
    pick.servings = cell ? cell.servings || 1 : 1;
    pick.q = '';
    pick.filter = '전체';
    el.search.value = '';
    createdFocus = document.activeElement;
    var parts = key.split('-');
    var di = DAY_KEYS.indexOf(parts[0]);
    var slotName = parts[1] === 'lunch' ? '점심' : '저녁';
    el.sheetTitle.textContent = DAY_NAMES[di] + '요일 ' + slotName + ' 메뉴';
    renderFilters();
    renderMenuList();
    el.stepperVal.textContent = pick.servings + '인분';
    el.overlay.classList.add('open');
    el.sheet.classList.add('open');
    el.sheet.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setTimeout(function () { el.search.focus(); }, 160);
  }

  function closePicker() {
    el.overlay.classList.remove('open');
    el.sheet.classList.remove('open');
    el.sheet.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    pick.key = null;
    if (createdFocus && createdFocus.focus) { try { createdFocus.focus(); } catch (e) {} }
  }

  function assign(menuId) {
    if (!pick.key) return;
    state.plan[pick.key] = { menuId: menuId, servings: pick.servings };
    save();
    closePicker();
    renderPlan(); renderSim();
    toast(BY_ID[menuId].name + ' 담았어요');
  }

  function setOut() {
    if (!pick.key) return;
    state.plan[pick.key] = { out: true, servings: 1 };
    save();
    closePicker();
    renderPlan(); renderSim();
    toast('외식으로 표시했어요');
  }

  function clearSlot() {
    if (!pick.key) return;
    delete state.plan[pick.key];
    save();
    closePicker();
    renderPlan(); renderSim();
    toast('칸을 비웠어요');
  }

  /* ── 토스트 ─────────────────────────────── */
  var toastTimer = null;
  function toast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.toast.classList.remove('show'); }, 1900);
  }

  /* ── 이벤트 ─────────────────────────────── */
  el.deliveries.addEventListener('input', function (e) {
    state.sim.deliveries = +e.target.value; save(); renderSim(); renderPlan();
  });
  el.deliveryCost.addEventListener('input', function (e) {
    state.sim.deliveryCost = +e.target.value; save(); renderSim(); renderPlan();
  });
  el.homeCost.addEventListener('input', function (e) {
    state.sim.homeCost = +e.target.value; save(); renderSim();
  });
  el.autoHome.addEventListener('click', function () {
    state.sim.homeCost = null; save(); renderSim(); toast('계획에서 계산한 1끼 단가로 맞췄어요');
  });

  el.planGrid.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-slot]');
    if (btn) openPicker(btn.getAttribute('data-slot'));
  });

  $('#fillDefault').addEventListener('click', function () {
    state.plan = defaultPlan(); save(); renderPlan(); renderSim(); toast('기본 식단으로 채웠어요');
  });
  $('#clearPlan').addEventListener('click', function () {
    state.plan = {}; save(); renderPlan(); renderSim(); toast('식단표를 비웠어요');
  });

  el.gBody.addEventListener('change', function (e) {
    var id = e.target.getAttribute('data-have');
    if (!id) return;
    if (e.target.checked) delete state.have[id]; else state.have[id] = true;
    save(); renderGrocery();
  });
  el.copyList.addEventListener('click', copyList);

  var STAPLES = ['rice', 'seasoning', 'gochujang', 'mayo', 'curry', 'flour'];
  $('#stapleToggle').addEventListener('click', function () {
    var all = STAPLES.every(function (id) { return state.have[id]; });
    STAPLES.forEach(function (id) { if (all) delete state.have[id]; else state.have[id] = true; });
    save(); renderGrocery();
    toast(all ? '상비 재료를 다시 넣었어요' : '쌀·양념은 이미 있다고 했어요');
  });

  el.filters.addEventListener('click', function (e) {
    var b = e.target.closest('[data-filter]');
    if (!b) return;
    pick.filter = b.getAttribute('data-filter');
    renderFilters(); renderMenuList();
  });
  el.sheetBody.addEventListener('click', function (e) {
    var b = e.target.closest('[data-menu]');
    if (b) assign(b.getAttribute('data-menu'));
  });
  el.search.addEventListener('input', function (e) { pick.q = e.target.value; renderMenuList(); });
  el.stepMinus.addEventListener('click', function () {
    pick.servings = Math.max(1, pick.servings - 1);
    el.stepperVal.textContent = pick.servings + '인분';
  });
  el.stepPlus.addEventListener('click', function () {
    pick.servings = Math.min(4, pick.servings + 1);
    el.stepperVal.textContent = pick.servings + '인분';
  });
  $('#pickOut').addEventListener('click', setOut);
  $('#pickClear').addEventListener('click', clearSlot);
  $('#sheetClose').addEventListener('click', closePicker);
  el.overlay.addEventListener('click', closePicker);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && el.sheet.classList.contains('open')) closePicker();
  });

  $('#resetAll').addEventListener('click', function () {
    if (!window.confirm('저장된 식단과 장보기 체크를 처음 상태로 되돌릴까요?')) return;
    state = defaultState();
    try { localStorage.removeItem(STORE_KEY); } catch (e) {}
    save(); renderAll(); toast('처음 상태로 되돌렸어요');
  });

  var topbar = $('.topbar');
  var onScroll = function () {
    if (window.scrollY > 6) topbar.classList.add('is-stuck');
    else topbar.classList.remove('is-stuck');
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ── 시작 ───────────────────────────────── */
  function renderAll() {
    renderSim(); renderPlan();
  }
  renderAll();
  onScroll();
})();
