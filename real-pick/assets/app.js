/* 광고뺀 픽 — app
   바닐라 JS. 외부 라이브러리 없음. 네트워크 요청 없음(폰트 제외). */
(function () {
  'use strict';

  var P = window.PRODUCTS.slice();
  var CATS = window.CATEGORIES;
  var CAT_LABEL = {};
  CATS.forEach(function (c) { CAT_LABEL[c.id] = c.label; });

  var state = { q: '', cat: 'all', sort: 'value', sel: [] };

  var $ = function (id) { return document.getElementById(id); };
  var grid = $('grid'), chips = $('chips'), empty = $('empty'), countEl = $('count');
  var bar = $('comparebar'), selBox = $('sel'), hint = $('compare-hint');
  var modal = $('modal'), panel = $('modal-panel');
  var toastEl = $('toast');

  /* ── helpers ────────────────────────── */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function won(n) {
    if (n === 0) return '0원';
    return n.toLocaleString('en-US') + '원';
  }
  function manwon(n) {
    if (n >= 10000) {
      var m = n / 10000;
      var s = (Math.round(m * 10) / 10).toString();
      return s + '만원';
    }
    return won(n);
  }
  var toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2200);
  }
  function byId(id) {
    for (var i = 0; i < P.length; i++) if (P[i].id === id) return P[i];
    return null;
  }

  /* ── filters ────────────────────────── */
  function buildChips() {
    var html = '';
    CATS.forEach(function (c) {
      html += '<button class="chip" type="button" data-cat="' + c.id + '" aria-pressed="' +
        (state.cat === c.id ? 'true' : 'false') + '">' + esc(c.label) + '</button>';
    });
    chips.innerHTML = html;
    chips.addEventListener('click', function (e) {
      var b = e.target.closest('.chip');
      if (!b) return;
      state.cat = b.dataset.cat;
      [].forEach.call(chips.querySelectorAll('.chip'), function (x) {
        x.setAttribute('aria-pressed', x.dataset.cat === state.cat ? 'true' : 'false');
      });
      render();
    });
  }

  function filtered() {
    var q = state.q.trim().toLowerCase();
    var list = P.filter(function (p) {
      if (state.cat !== 'all' && p.cat !== state.cat) return false;
      if (!q) return true;
      return (p.name + ' ' + p.brand + ' ' + p.model + ' ' + p.summary).toLowerCase().indexOf(q) > -1;
    });
    var s = state.sort;
    list.sort(function (a, b) {
      if (s === 'annual') return a.annual - b.annual || a.price - b.price;
      if (s === 'cons') return a.cons.length - b.cons.length || b.value - a.value;
      if (s === 'price') return a.price - b.price;
      return b.value - a.value || a.price - b.price;
    });
    return list;
  }

  /* ── card ───────────────────────────── */
  function factsOf(p) {
    // 카드에는 짧은 값 3개만. 긴 값은 상세에서 보여준다.
    var scored = p.specs.map(function (s, i) {
      var v = String(s[1]);
      var cost = v.length + (v.match(/[(/]/g) || []).length * 6 + (v.match(/×/g) || []).length * 2;
      return { s: s, i: i, cost: cost };
    });
    scored.sort(function (a, b) { return a.cost - b.cost || a.i - b.i; });
    return scored.slice(0, 3).sort(function (a, b) { return a.i - b.i; }).map(function (x) { return x.s; });
  }

  function cardHTML(p) {
    var sel = state.sel.indexOf(p.id) > -1;
    var pros = factsOf(p).map(function (s) {
      return '<div><dt>' + esc(s[0]) + '</dt><dd>' + esc(s[1]) + '</dd></div>';
    }).join('');
    var brandLine = p.name.indexOf(p.model) > -1 ? esc(p.brand) : esc(p.brand) + ' <span class="model">' + esc(p.model) + '</span>';

    return '<li class="card' + (sel ? ' is-selected' : '') + '" data-id="' + p.id + '">' +
      '<div class="card-top">' +
        '<span class="cat-tag">' + esc(CAT_LABEL[p.cat]) + '</span>' +
        '<button class="pickbox" type="button" data-pick="' + p.id + '" aria-pressed="' + (sel ? 'true' : 'false') +
          '" aria-label="' + esc(p.name) + ' 비교에 담기"><span class="box" aria-hidden="true"></span>비교</button>' +
      '</div>' +
      '<h3><a href="#" data-open="' + p.id + '">' + esc(p.name) + '</a></h3>' +
      '<p class="brandline">' + brandLine + '</p>' +
      '<div class="money">' +
        '<div class="m-cell"><span class="m-label">가격</span><span class="m-val">' + won(p.price) + '</span></div>' +
        '<div class="m-cell"><span class="m-label">1년 유지비</span><span class="m-val' + (p.annual === 0 ? ' zero' : '') + '">' +
          (p.annual ? manwon(p.annual) : '0원') + '</span></div>' +
      '</div>' +
      '<dl class="facts">' + pros + '</dl>' +
      '<p class="summary">' + esc(p.summary) + '</p>' +
      '<div class="avoid-strip"><b>이런 분은 비추</b>' + esc(p.avoid) + '</div>' +
      '<div class="card-foot">' +
        '<a class="btn btn-ghost" href="' + searchUrl(p) + '" target="_blank" rel="noopener nofollow" data-cta="' + p.id + '">가격 검색 ↗</a>' +
        '<button class="btn-link" type="button" data-open="' + p.id + '">단점 ' + p.cons.length + '개 보기</button>' +
      '</div>' +
    '</li>';
  }

  function searchUrl(p) {
    return 'https://search.shopping.naver.com/search/all?query=' +
      encodeURIComponent(p.brand + ' ' + p.name + (p.model ? ' ' + p.model : ''));
  }

  function render() {
    var list = filtered();
    grid.innerHTML = list.map(cardHTML).join('');
    empty.hidden = list.length !== 0;
    countEl.textContent = list.length + '개' + (list.length !== P.length ? ' / ' + P.length : '');
    renderBar();
  }

  /* ── selection ──────────────────────── */
  function toggleSel(id) {
    var i = state.sel.indexOf(id);
    if (i > -1) state.sel.splice(i, 1);
    else {
      if (state.sel.length >= 3) { toast('비교는 3개까지입니다. 하나를 빼고 고르세요.'); return; }
      state.sel.push(id);
    }
    syncSelection();
  }
  function syncSelection() {
    [].forEach.call(grid.querySelectorAll('.card'), function (c) {
      c.classList.toggle('is-selected', state.sel.indexOf(c.dataset.id) > -1);
    });
    [].forEach.call(grid.querySelectorAll('.pickbox'), function (b) {
      b.setAttribute('aria-pressed', state.sel.indexOf(b.dataset.pick) > -1 ? 'true' : 'false');
    });
    renderBar();
  }
  function renderBar() {
    var n = state.sel.length;
    bar.classList.toggle('is-open', n > 0);
    document.body.classList.toggle('has-bar', n > 0);
    bar.setAttribute('aria-hidden', n > 0 ? 'false' : 'true');
    selBox.innerHTML = state.sel.map(function (id) {
      var p = byId(id);
      return '<span class="sel-chip">' + esc(p.name) +
        '<button type="button" data-unpick="' + id + '" aria-label="' + esc(p.name) + ' 빼기">×</button></span>';
    }).join('');
    hint.textContent = n < 2 ? '하나 더 고르면 나란히 볼 수 있습니다' : n + '개 나란히 비교';
    $('open-compare').disabled = n < 2;
    $('open-compare').style.opacity = n < 2 ? .5 : 1;
  }

  /* ── modal ──────────────────────────── */
  var lastFocus = null;
  function openModal(html, narrow) {
    lastFocus = document.activeElement;
    panel.className = 'modal-panel' + (narrow ? ' narrow' : '');
    panel.innerHTML = '<button class="modal-close" type="button" aria-label="닫기">✕</button>' + html;
    modal.hidden = false;
    modal.classList.add('is-open');
    document.body.classList.add('is-locked');
    panel.focus();
  }
  function closeModal() {
    modal.classList.remove('is-open');
    modal.hidden = true;
    panel.innerHTML = '';
    document.body.classList.remove('is-locked');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function detailHTML(p) {
    var specRows = p.specs.map(function (s) {
      return '<tr><th>' + esc(s[0]) + '</th><td>' + esc(s[1]) + '</td></tr>';
    }).join('');
    var cons = p.cons.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('');
    var src = p.sources.map(function (s) {
      return '<li><a href="' + esc(s[1]) + '" target="_blank" rel="noopener nofollow">' + esc(s[0]) + '</a></li>';
    }).join('');

    return '<div class="modal-head">' +
        '<span class="cat-tag">' + esc(CAT_LABEL[p.cat]) + '</span>' +
        '<h2 id="modal-title">' + esc(p.name) + '</h2>' +
        '<p class="sub">' + esc(p.brand) + ' · ' + esc(p.model) + ' · ' + esc(p.grade) + '</p>' +
      '</div>' +
      '<div class="detail-grid">' +
        '<div>' +
          '<p class="block-title">스펙</p>' +
          '<table class="spec-table"><tbody>' + specRows +
            '<tr><th>가격</th><td>' + won(p.price) + '</td></tr>' +
            '<tr><th>1년 유지비</th><td>' + (p.annual ? manwon(p.annual) : '0원') + '</td></tr>' +
          '</tbody></table>' +
          '<p class="block-title" style="margin-top:18px">유지비 계산</p>' +
          '<p class="mini" style="font-family:var(--sans);font-size:12.5px;line-height:1.6;color:var(--ink-soft)">' + esc(p.annualNote) + '</p>' +
          '<p class="mini" style="margin-top:8px">가격 메모: ' + esc(p.priceNote) + '</p>' +
          '<div class="editorial">' +
            '<span class="mini">가성비 점수 <b>' + p.value + '</b>/100</span>' +
            '<span class="mini">단점 ' + p.cons.length + '개</span>' +
            '<span class="mini">유지비 ' + (p.annual ? manwon(p.annual) + '/년' : '0원/년') + '</span>' +
          '</div>' +
        '</div>' +
        '<div>' +
          '<p class="block-title">단점 ' + p.cons.length + '개</p>' +
          '<ol class="cons-list">' + cons + '</ol>' +
          '<div class="note-block no"><b>이런 분은 비추</b><p>' + esc(p.avoid) + '</p></div>' +
          '<div class="note-block yes"><b>이런 분께</b><p>' + esc(p.pick) + '</p></div>' +
          '<a class="btn" href="' + searchUrl(p) + '" target="_blank" rel="noopener nofollow">판매처 가격 검색 ↗</a>' +
          '<ul class="sources">' + src + '</ul>' +
          '<p class="disclosure">이 버튼은 검색 링크이며 제휴 수수료를 받지 않습니다. 카드 하단의 CTA 자리는 제휴 링크를 넣을 수 있게 비워둔 자리이고, 넣게 되면 그 사실을 여기에 적습니다.</p>' +
        '</div>' +
      '</div>';
  }

  function compareHTML(items) {
    var head = '<tr><th scope="col">항목</th>' + items.map(function (p) {
      return '<th scope="col"><span class="head-brand">' + esc(p.brand) + '</span>' + esc(p.name) + '</th>';
    }).join('') + '</tr>';

    function bestFor(vals) {
      var min = Math.min.apply(null, vals);
      var n = vals.filter(function (v) { return v === min; }).length;
      if (n > 1) return [];
      var idx = vals.indexOf(min);
      return [idx];
    }
    function row(label, cells, best) {
      return '<tr><th scope="row">' + esc(label) + '</th>' + cells.map(function (c, i) {
        return '<td' + (best.indexOf(i) > -1 ? ' class="has-best"' : '') + '>' + c + '</td>';
      }).join('') + '</tr>';
    }

    var prices = items.map(function (p) { return p.price; });
    var annuals = items.map(function (p) { return p.annual; });
    var consN = items.map(function (p) { return p.cons.length; });
    var values = items.map(function (p) { return p.value; });

    var rows = '';
    rows += row('가격', items.map(function (p) { return won(p.price); }), prices.length > 1 ? bestFor(prices) : []);
    rows += row('1년 유지비', items.map(function (p) { return p.annual ? won(p.annual) : '0원'; }), annuals.length > 1 ? bestFor(annuals) : []);
    rows += row('단점 개수', items.map(function (p) { return p.cons.length + '개'; }), consN.length > 1 ? bestFor(consN) : []);
    rows += row('가성비 점수', items.map(function (p) { return p.value + '/100'; }), values.length > 1 ? (function () {
      var max = Math.max.apply(null, values);
      return values.filter(function (v) { return v === max; }).length === 1 ? [values.indexOf(max)] : [];
    })() : []);

    // 두 개 이상 제품에 공통인 스펙만. '—'만 늘어놓는 표를 피한다.
    var counts = {};
    items.forEach(function (p) {
      p.specs.forEach(function (s) { counts[s[0]] = (counts[s[0]] || 0) + 1; });
    });
    var keys = [];
    items.forEach(function (p) {
      p.specs.forEach(function (s) {
        if (counts[s[0]] > 1 && keys.indexOf(s[0]) === -1) keys.push(s[0]);
      });
    });
    keys.slice(0, 7).forEach(function (k) {
      rows += row(k, items.map(function (p) {
        var hit = p.specs.filter(function (s) { return s[0] === k; })[0];
        return hit ? esc(hit[1]) : '—';
      }), []);
    });

    rows += row('단점', items.map(function (p) {
      return '<ul>' + p.cons.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>';
    }), []);
    rows += row('이런 분은 비추', items.map(function (p) { return esc(p.avoid); }), []);
    rows += row('이런 분께', items.map(function (p) { return esc(p.pick); }), []);
    rows += row('가격 확인', items.map(function (p) {
      return '<a class="btn-link" href="' + searchUrl(p) + '" target="_blank" rel="noopener nofollow">검색 ↗</a>';
    }), []);

    return '<div class="modal-head"><h2 id="modal-title">나란히 비교</h2>' +
      '<p class="sub">노란 칸은 그 항목에서 가장 낮은 값입니다. 유지비는 1년 기준.</p></div>' +
      '<div class="compare-scroll"><table class="ctable"><thead>' + head + '</thead><tbody>' + rows + '</tbody></table></div>' +
      '<p class="disclosure">가격은 확인일(2026-12-15) 기준 판매처 표기이며, 실제 결제 금액은 배송비·쿠폰에 따라 달라집니다.</p>';
  }

  /* ── events ─────────────────────────── */
  grid.addEventListener('click', function (e) {
    var pick = e.target.closest('[data-pick]');
    if (pick) { e.preventDefault(); toggleSel(pick.dataset.pick); return; }
    var open = e.target.closest('[data-open]');
    if (open) { e.preventDefault(); openModal(detailHTML(byId(open.dataset.open))); return; }
  });
  selBox.addEventListener('click', function (e) {
    var b = e.target.closest('[data-unpick]');
    if (b) toggleSel(b.dataset.unpick);
  });
  $('clear-sel').addEventListener('click', function () { state.sel = []; syncSelection(); });
  $('open-compare').addEventListener('click', function () {
    if (state.sel.length < 2) return;
    openModal(compareHTML(state.sel.map(byId)), false);
  });
  modal.addEventListener('click', function (e) {
    if (e.target === modal) closeModal();
    if (e.target.closest('.modal-close')) closeModal();
  });
  document.addEventListener('keydown', function (e) {
    if (!modal.classList.contains('is-open')) return;
    if (e.key === 'Escape') { closeModal(); return; }
    if (e.key === 'Tab') {
      var f = panel.querySelectorAll('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])');
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  $('q').addEventListener('input', function (e) { state.q = e.target.value; render(); });
  $('sort').addEventListener('change', function (e) { state.sort = e.target.value; render(); });

  /* ── 광고 판별기 ────────────────────── */
  var CHECKS = [
    { id: 'c1', t: '원고료·체험단·협찬이라는 문구가 있다', w: 14 },
    { id: 'c2', t: '제품을 무상으로 받았다는 말이 있다', w: 12 },
    { id: 'c3', t: '단점이 한 개도 없다', w: 12 },
    { id: 'c4', t: '비슷한 문장·말투가 반복된다', w: 8 },
    { id: 'c5', t: '최상급 표현이 세 번 이상 나온다', w: 8 },
    { id: 'c6', t: '쿠폰·공구·구매 링크가 붙어 있다', w: 10 },
    { id: 'c7', t: '사진이 제품 단독 컷뿐이다', w: 6 },
    { id: 'c8', t: '작성자가 짧은 기간에 리뷰를 여러 개 올렸다', w: 10 },
    { id: 'c9', t: '별점은 최고인데 글이 두세 줄이다', w: 6 },
    { id: 'c10', t: '"지인에게 선물" 같은 모호한 구매 경로', w: 6 }
  ];
  var checksOn = {};

  function buildChecks() {
    $('checks').innerHTML = CHECKS.map(function (c) {
      return '<li><button class="check" type="button" data-check="' + c.id + '" aria-pressed="false">' +
        '<span class="tick" aria-hidden="true"></span><span>' + esc(c.t) + '</span>' +
        '<span class="w">+' + c.w + '</span></button></li>';
    }).join('');
  }

  var POS = /(원고료|체험단|협찬|서포터즈|제공\s*받|무상\s*제공|무상으로|광고비|소정의\s*대가|제품을\s*받아)/;
  var BUY = /(쿠폰|할인\s*코드|공구|구매\s*링크|링크\s*타|최저가|쇼핑몰|http|스토어)/;
  var SUPER = /(최고|완벽|인생\s*템|인생템|역대급|무조건|강추|대박|필수\s*템|필수템|미쳤|갓|찐|혜자)/g;
  var CONS = /(단점|아쉬|아쉽|불편|별로|실망|다만|부족|소음|무겁|비싸|한계|걸린다|아깝)/;
  var EXP = /(써\s*보니|쓰다\s*보|사용해\s*보|느꼈|적응|불편했|좋았|아쉬웠|바꿨|반품|교환)/;
  var OWN = /(내돈|직접\s*사|지난달|2주|3주|한\s*달|두\s*달|며칠|구매했|샀)/;
  var CMP = /(보다|대비|비교|기존|이전|쓰던|바꾸기\s*전)/;
  var BOILER = /(별점|포토\s*리뷰|사진\s*첨부|재구매|도움돼요|도움이\s*됐)/;

  function countMatches(re, t, global) {
    if (global) {
      var m = t.match(re);
      return m ? m.length : 0;
    }
    return re.test(t) ? 1 : 0;
  }
  function snippet(t, re) {
    var m = t.match(re instanceof RegExp && re.global ? new RegExp(re.source) : re);
    if (!m) return '';
    var i = t.indexOf(m[0]);
    var end = i + m[0].length;
    // 하이라이트가 단어 중간에서 끊기지 않게 한글 음절만 이어 붙인다.
    while (end < t.length && end - i < 22 && /[\uAC00-\uD7A3]/.test(t.charAt(end))) end++;
    var s = Math.max(0, i - 26), e = Math.min(t.length, end + 34);
    var hit = t.slice(i, end);
    return (s > 0 ? '…' : '') + esc(t.slice(s, i)) + '<em>' + esc(hit) + '</em>' + esc(t.slice(end, e)) + (e < t.length ? '…' : '');
  }
  function repeatedPhrase(t) {
    var words = t.replace(/[^\p{L}\p{N} ]/gu, ' ').split(/\s+/).filter(function (w) { return w.length > 1; });
    var seen = {}, dup = null;
    for (var i = 0; i + 3 < words.length; i++) {
      var key = words.slice(i, i + 4).join(' ');
      seen[key] = (seen[key] || 0) + 1;
      if (seen[key] > 1 && !dup) dup = key;
    }
    return dup;
  }

  function analyzeText(raw) {
    var t = raw.replace(/\s+/g, ' ').trim();
    var hits = [];
    if (t.length < 15) return null;

    if (POS.test(t)) {
      hits.push({ label: '협찬·무상 제공 문구', pt: 24, ev: snippet(t, POS) });
    }
    var sup = t.match(SUPER);
    var supN = sup ? sup.length : 0;
    if (supN >= 3) hits.push({ label: '최상급 표현 ' + supN + '회', pt: 16, ev: snippet(t, /(최고|완벽|인생\s*템|인생템|역대급|무조건|강추|대박|필수\s*템|필수템|미쳤|갓)/) });
    else if (supN === 2) hits.push({ label: '최상급 표현 2회', pt: 8, ev: '' });

    if (!CONS.test(t)) hits.push({ label: '단점·아쉬움 언급 없음', pt: 20, ev: '글 전체에서 "단점·아쉬움·불편" 같은 단어를 찾지 못했습니다.' });
    if (BUY.test(t)) hits.push({ label: '구매 링크·쿠폰 신호', pt: 12, ev: snippet(t, BUY) });

    var dup = repeatedPhrase(t);
    if (dup) hits.push({ label: '같은 표현 반복', pt: 10, ev: '"' + esc(dup) + '" 반복' });

    var nums = (t.match(/\d+\s*(cm|mm|kg|W|L|원|시간|분|개월|dB|㎡)/g) || []).length;
    if (nums >= 6 && !EXP.test(t)) hits.push({ label: '스펙 나열 위주', pt: 8, ev: '숫자·단위 ' + nums + '회, 사용 경험 표현 없음' });

    if (!CMP.test(t)) hits.push({ label: '다른 제품과 비교 없음', pt: 6, ev: '기존에 쓰던 것과 견주는 문장이 없습니다.' });
    if (BOILER.test(t)) hits.push({ label: '리뷰 양식 문구', pt: 6, ev: snippet(t, BOILER) });

    if (OWN.test(t)) hits.push({ label: '직접 구매·사용 기간 언급', pt: -12, ok: true, ev: snippet(t, OWN) });
    if (CONS.test(t)) hits.push({ label: '단점을 구체적으로 언급', pt: -10, ok: true, ev: snippet(t, CONS) });
    if (EXP.test(t)) hits.push({ label: '사용 경험 표현 있음', pt: -6, ok: true, ev: snippet(t, EXP) });

    var score = 0;
    hits.forEach(function (h) { score += h.pt; });
    return { score: Math.max(0, Math.min(100, score)), hits: hits };
  }

  function revealResult() {
    if (window.innerWidth <= 900) {
      var r = $('result');
      r.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function levelOf(score) {
    if (score >= 70) return { key: 'high', flag: '광고 가능성 높음', color: '#BE3A24', title: '협찬 글의 전형적인 모양입니다', desc: '광고 문구·최상급 표현·구매 링크가 함께 나옵니다. 이 글만 보고 결정하지 마세요.' };
    if (score >= 45) return { key: 'mid', flag: '확인 필요', color: '#8A6A12', title: '협찬 흔적이 여러 개 보입니다', desc: '단점이나 사용 기간 문장이 있는지 다시 읽어보세요. 없다면 광고로 보는 편이 안전합니다.' };
    if (score >= 20) return { key: 'low2', flag: '경계', color: '#6B7A3A', title: '광고라고 단정하기 어렵습니다', desc: '신호가 몇 개 걸렸지만 단점이나 사용 경험이 함께 있습니다. 판매처의 최신 가격만 확인하세요.' };
    return { key: 'low', flag: '광고 신호 적음', color: '#2B5A49', title: '실사용 글에 가깝습니다', desc: '협찬 문구와 최상급 표현이 거의 없습니다. 다만 점수가 낮다고 좋은 제품이라는 뜻은 아닙니다.' };
  }

  function renderResult(textScore) {
    var checkSum = 0;
    CHECKS.forEach(function (c) { if (checksOn[c.id]) checkSum += c.w; });
    var textPart = textScore ? textScore.score : 0;
    var total = Math.min(100, textPart + Math.min(40, checkSum));
    if (!textScore && checkSum === 0) {
      $('gauge').style.setProperty('--p', 0);
      $('gauge').style.background = 'conic-gradient(var(--line) 0%, var(--line) 0)';
      $('score').textContent = '0';
      $('flag').textContent = '대기';
      $('flag').className = 'flag lvl-low';
      $('verdict-title').textContent = '아직 아무것도 세지 않았습니다';
      $('verdict-desc').textContent = '리뷰 글을 붙여넣거나 아래 항목을 체크하면 점수가 매겨집니다.';
      $('hits').innerHTML = '';
      $('scorebar').style.width = '0';
      return;
    }
    var lv = levelOf(total);
    $('gauge').style.background = 'conic-gradient(' + lv.color + ' ' + total + '%, var(--line) 0)';
    $('gauge').setAttribute('aria-label', '광고 의심도 ' + total + '점, ' + lv.flag);
    $('score').textContent = total;
    $('flag').textContent = lv.flag;
    $('flag').className = 'flag lvl-' + (total >= 70 ? 'high' : total >= 45 ? 'mid' : 'low');
    $('flag').style.color = lv.color;
    $('verdict-title').textContent = lv.title;
    $('verdict-desc').textContent = lv.desc;
    $('scorebar').style.width = total + '%';

    var html = '';
    if (textScore) {
      textScore.hits.sort(function (a, b) { return b.pt - a.pt; });
      html += textScore.hits.map(function (h) {
        return '<li><span class="nm"' + (h.ok ? ' style="color:#2B5A49"' : '') + '>' + esc(h.label) + '</span>' +
          '<span></span><span class="pt"' + (h.ok ? ' style="color:#2B5A49"' : '') + '>' +
          (h.pt > 0 ? '+' : '') + h.pt + '</span>' +
          (h.ev ? '<span class="ev">' + h.ev + '</span>' : '') + '</li>';
      }).join('');
    }
    var on = CHECKS.filter(function (c) { return checksOn[c.id]; });
    if (on.length) {
      html += '<li><span class="nm" style="color:#4B463B">직접 체크 ' + on.length + '개</span><span></span><span class="pt">+' + Math.min(40, checkSum) + '</span>' +
        '<span class="ev">' + on.map(function (c) { return esc(c.t); }).join(' · ') + '</span></li>';
    }
    if (!html) html = '<li class="ok">걸린 신호가 없습니다. 그래도 결제 전 가격과 교환 조건은 확인하세요.</li>';
    $('hits').innerHTML = html;
  }

  var SAMPLE_AD = '체험단으로 제품을 무상으로 제공받아 작성한 후기입니다. 일주일 써봤는데 정말 완벽한 제품이에요. 디자인도 최고고 성능도 최고, 가성비도 최고입니다. 이 가격에 이 품질이면 무조건 사야 해요. 강력 추천합니다! 지금 아래 링크로 들어가면 할인 쿠폰도 받을 수 있어요.';
  var SAMPLE_REAL = '지난달에 샀습니다. 2주 써보니 소음이 생각보다 커서 밤에는 못 켜겠더군요. 물통이 3L라 새벽에 한 번은 비워야 하고, 무게가 14kg이라 방을 옮길 때 듭니다. 대신 장마철 습도는 확실히 잡혀서 이전에 쓰던 제습기보다는 낫습니다. 필터가 없어서 유지비는 0원인 점이 마음에 듭니다.';

  $('analyze').addEventListener('click', function () {
    var res = analyzeText($('review').value);
    if (!res) { toast('리뷰 글을 15자 이상 붙여넣어 주세요.'); return; }
    renderResult(res);
    revealResult();
  });
  $('review').addEventListener('input', function () {
    if ($('review').value.trim().length >= 15) renderResult(analyzeText($('review').value));
  });
  $('sample-ad').addEventListener('click', function () { $('review').value = SAMPLE_AD; renderResult(analyzeText(SAMPLE_AD)); revealResult(); });
  $('sample-real').addEventListener('click', function () { $('review').value = SAMPLE_REAL; renderResult(analyzeText(SAMPLE_REAL)); revealResult(); });
  $('reset-all').addEventListener('click', function () {
    $('review').value = ''; $('link').value = ''; $('link-note').textContent = '도메인만 보고 어느 플랫폼 리뷰인지 알려드립니다. 본문은 열지 않습니다.';
    checksOn = {};
    [].forEach.call(document.querySelectorAll('[data-check]'), function (b) { b.setAttribute('aria-pressed', 'false'); });
    renderResult(null);
  });
  $('checks').addEventListener('click', function (e) {
    var b = e.target.closest('[data-check]');
    if (!b) return;
    var id = b.dataset.check;
    checksOn[id] = !checksOn[id];
    b.setAttribute('aria-pressed', checksOn[id] ? 'true' : 'false');
    renderResult(analyzeText($('review').value));
  });

  var PLATFORMS = [
    { re: /coupang|쿠팡/i, msg: '쿠팡 리뷰입니다. "체험단·무상 제공" 표기, 짧은 기간에 몰린 리뷰, 사진 재사용을 먼저 보세요.' },
    { re: /naver|blog\.naver|네이버/i, msg: '네이버 블로그입니다. 본문 상단의 "업체로부터 제품을 제공받음" 문구와 이웃 커뮤니티 언급을 확인하세요.' },
    { re: /oliveyoung|올리브영/i, msg: '올리브영 리뷰입니다. 체험단 표기와 함께 "재구매" 문구가 반복되는지 보세요.' },
    { re: /danawa|다나와/i, msg: '다나와는 판매처 비교 사이트입니다. 리뷰보다 판매처별 실제 결제 금액을 보는 게 낫습니다.' },
    { re: /youtube|youtu\.be/i, msg: '영상 리뷰입니다. 설명란 첫 줄의 협찬 표기와 제품을 반납했는지 여부를 보세요.' },
    { re: /instagram|insta/i, msg: '인스타그램입니다. "#광고 #협찬" 해시태그와 본문 맨 앞 문구를 확인하세요.' }
  ];
  $('link').addEventListener('input', function (e) {
    var v = e.target.value;
    var note = '도메인만 보고 어느 플랫폼 리뷰인지 알려드립니다. 본문은 열지 않습니다.';
    if (v) {
      var hit = null;
      for (var i = 0; i < PLATFORMS.length; i++) if (PLATFORMS[i].re.test(v)) { hit = PLATFORMS[i]; break; }
      if (hit) note = hit.msg;
      else if (/^https?:\/\//.test(v)) note = '모르는 주소입니다. 링크 본문은 사이트가 막아 열 수 없으니 리뷰 글을 복사해 붙여넣어 주세요.';
    }
    $('link-note').textContent = note;
  });

  /* ── boot ───────────────────────────── */
  buildChips();
  buildChecks();
  render();
  renderResult(null);
})();
