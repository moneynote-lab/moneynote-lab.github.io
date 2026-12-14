/* 혼놀 보드 — app
   정적 웹앱. 서버·로그인 없음. 찜/완료/내 스팟은 localStorage에만 저장됩니다. */
(function () {
  'use strict';

  var DATA = window.SOLO_DATA;
  var CATS = DATA.cats;
  var SEED = DATA.spots;
  var CATMAP = {};
  CATS.forEach(function (c) { CATMAP[c.id] = c; });

  var STORE_KEY = 'solo-board.v1';
  var VIEW_EMPTY = {
    all: '다른 취향을 골라보거나, 내 스팟을 직접 추가해 보세요.',
    liked: '마음에 드는 루트의 ♡를 눌러두면 여기에 모입니다.',
    done: '코스를 다녀온 뒤 상세 화면에서 "완료"를 누르면 기록에 남습니다.',
    mine: '아래 "내 혼놀 스팟 추가하기"로 나만 아는 스팟을 넣어보세요.'
  };

  var state = { cat: 'all', q: '', view: 'all', time: 60, budget: 10000, lastPick: null };
  var store = loadStore();
  var lastFocus = null;
  var toastTimer = null;

  /* ── storage ─────────────────────────────────── */
  function loadStore() {
    var empty = { liked: [], done: [], custom: [] };
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return empty;
      var p = JSON.parse(raw);
      return {
        liked: Array.isArray(p.liked) ? p.liked : [],
        done: Array.isArray(p.done) ? p.done : [],
        custom: Array.isArray(p.custom) ? p.custom.filter(function (s) { return s && s.id && s.title; }) : []
      };
    } catch (e) {
      return empty;
    }
  }

  function saveStore() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) { /* 사생활 모드 등: 저장 실패해도 동작 */ }
  }

  /* ── helpers ─────────────────────────────────── */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var NF = new Intl.NumberFormat('ko-KR');
  function costText(c) { return c === 0 ? '0원' : NF.format(c) + '원'; }
  function durText(m) {
    if (m < 60) return m + '분';
    var h = Math.floor(m / 60), r = m % 60;
    return r === 0 ? h + '시간' : h + '시간 ' + r + '분';
  }
  function lvlBars(level) {
    var out = '';
    for (var i = 1; i <= 5; i++) out += '<i class="' + (i <= level ? 'on' : '') + '"></i>';
    return out;
  }
  function catOf(s) { return CATMAP[s.cat] || { icon: '🌙', name: '기타', sub: '' }; }
  function allSpots() { return SEED.concat(store.custom); }
  function byId(id) {
    var list = allSpots();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  /* ── filtering ───────────────────────────────── */
  function filteredList() {
    var list = allSpots();
    if (state.view === 'liked') list = list.filter(function (s) { return store.liked.indexOf(s.id) !== -1; });
    else if (state.view === 'done') list = list.filter(function (s) { return store.done.indexOf(s.id) !== -1; });
    else if (state.view === 'mine') list = store.custom.slice();
    if (state.cat !== 'all') list = list.filter(function (s) { return s.cat === state.cat; });
    var q = state.q.trim().toLowerCase();
    if (q) {
      list = list.filter(function (s) {
        var hay = [s.title, s.area, s.line, (s.tags || []).join(' '), catOf(s).name].join(' ').toLowerCase();
        return hay.indexOf(q) !== -1;
      });
    }
    return list;
  }

  /* ── render: category chips ──────────────────── */
  function renderCatChips() {
    var box = $('.cat-chips');
    var html = '<button type="button" class="chip cat' + (state.cat === 'all' ? ' is-active' : '') +
      '" data-cat="all" aria-pressed="' + (state.cat === 'all') + '">전체</button>';
    CATS.forEach(function (c) {
      var on = state.cat === c.id;
      html += '<button type="button" class="chip cat' + (on ? ' is-active' : '') + '" data-cat="' + c.id +
        '" aria-pressed="' + on + '"><span class="emo" aria-hidden="true">' + c.icon + '</span>' + esc(c.name) + '</button>';
    });
    box.innerHTML = html;
  }

  /* ── render: cards ───────────────────────────── */
  function cardHTML(s) {
    var c = catOf(s);
    var liked = store.liked.indexOf(s.id) !== -1;
    var done = store.done.indexOf(s.id) !== -1;
    var cls = 'card' + (liked ? ' is-liked' : '') + (done ? ' is-done' : '');
    var flag = s.custom ? '<span class="card-flag">내 스팟</span>' : (done ? '<span class="card-flag">완료</span>' : '');
    return '' +
      '<article class="' + cls + '" data-card="' + esc(s.id) + '">' +
        '<div class="card-top">' +
          '<span class="card-cat"><span class="emo" aria-hidden="true">' + c.icon + '</span>' + esc(c.name) + '</span>' +
          flag +
          '<button type="button" class="card-fav' + (liked ? ' is-on' : '') + '" data-fav="' + esc(s.id) + '" ' +
            'aria-pressed="' + liked + '" aria-label="' + esc(s.title) + ' 찜하기">' + (liked ? '♥' : '♡') + '</button>' +
        '</div>' +
        '<h3><button type="button" class="card-open" data-open="' + esc(s.id) + '">' + esc(s.title) + '</button></h3>' +
        '<p class="card-area">' + esc(s.area || '내가 추가한 스팟') + '</p>' +
        '<p class="card-line">' + esc(s.line || '내가 직접 추가한 혼놀 스팟') + '</p>' +
        '<div class="card-foot">' +
          '<span class="pill">⏱ ' + durText(s.minutes) + '</span>' +
          '<span class="pill' + (s.cost === 0 ? ' free' : '') + '">' + costText(s.cost) + '</span>' +
          '<span class="lvl" data-lv="' + s.level + '"><span class="lvl-bars" aria-hidden="true">' + lvlBars(s.level) +
            '</span>Lv.' + s.level + '</span>' +
        '</div>' +
      '</article>';
  }

  function renderGrid() {
    var list = filteredList();
    var grid = $('#grid');
    var empty = $('#empty');

    grid.innerHTML = list.map(cardHTML).join('');

    var total = allSpots().length;
    var count = $('#count');
    if (state.cat === 'all' && !state.q.trim() && state.view === 'all') {
      count.innerHTML = '<b>' + total + '</b>개 루트';
    } else {
      count.innerHTML = '<b>' + list.length + '</b>개 루트 · 전체 ' + total + '개';
    }

    if (list.length === 0) {
      grid.hidden = true;
      empty.hidden = false;
      $('#emptySub').textContent = VIEW_EMPTY[state.view] || VIEW_EMPTY.all;
    } else {
      grid.hidden = false;
      empty.hidden = true;
    }
  }

  /* ── render: badges & counts ─────────────────── */
  function renderCounts() {
    $('#badgeLiked').textContent = store.liked.length;
    $('#badgeDone').textContent = store.done.length;
    $('#badgeMine').textContent = store.custom.length;
    $('#mineLiked').textContent = store.liked.length;
    $('#mineDone').textContent = store.done.length;
    $('#mineMine').textContent = store.custom.length;

    var mins = 0;
    store.done.forEach(function (id) {
      var s = byId(id);
      if (s) mins += Number(s.minutes) || 0;
    });
    $('#mineMinutes').textContent = (mins >= 60 ? Math.floor(mins / 60) + '시간 ' + (mins % 60 ? (mins % 60) + '분' : '') : mins + '분').trim();

    $('#heroCount').textContent = allSpots().length;
    $('#heroBtnCount').textContent = allSpots().length;
    $('#statSpots').textContent = allSpots().length;
    $('#statFree').textContent = allSpots().filter(function (s) { return s.cost === 0; }).length;
  }

  function syncCatChips() {
    $$('.chip[data-cat]').forEach(function (b) {
      var on = b.dataset.cat === state.cat;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
  }

  function renderAll() {
    renderGrid();
    renderCounts();
  }

  /* ── picker ──────────────────────────────────── */
  function candidates() {
    return allSpots().filter(function (s) {
      return Number(s.minutes) <= state.time && Number(s.cost) <= state.budget;
    });
  }

  function updatePickHint() {
    var n = candidates().length;
    var hint = $('#pickHint');
    if (n === 0) {
      hint.innerHTML = '조건에 맞는 코스가 없어요. 예산을 조금 올려보세요.';
    } else {
      hint.innerHTML = '조건에 맞는 코스 <b>' + n + '</b>개 중에서 골라요';
    }
  }

  function chipGroupHandlers() {
    $$('.pick-row .chips').forEach(function (group) {
      group.addEventListener('click', function (e) {
        var btn = e.target.closest('.chip');
        if (!btn || !group.contains(btn)) return;
        var val = Number(btn.dataset.value);
        if (group.dataset.group === 'time') state.time = val;
        else state.budget = val;
        $$('.chip', group).forEach(function (b) {
          b.setAttribute('aria-pressed', String(b === btn));
        });
        updatePickHint();
      });
    });
  }

  var rollTimer = null, rollEnd = null;

  function pickResultShell() {
    return '' +
      '<div class="result-inner">' +
        '<div class="result-emoji" id="rEmoji" aria-hidden="true">🌙</div>' +
        '<div>' +
          '<p class="result-cat" id="rCat">오늘의 혼놀 코스</p>' +
          '<p class="result-title" id="rTitle">고르는 중…</p>' +
          '<p class="result-area" id="rArea"></p>' +
          '<p class="result-why" id="rWhy"></p>' +
          '<div class="result-meta" id="rMeta"></div>' +
          '<div class="result-actions" id="rActions"></div>' +
        '</div>' +
      '</div>';
  }

  function pickWeighted(list) {
    // 남은 시간을 더 채우는 코스에 가중치 (30분 코스보다 2시간 코스가 4배 자주)
    var weights = list.map(function (s) { return Math.max(1, Math.min(Number(s.minutes) || 30, state.time)); });
    var total = weights.reduce(function (a, b) { return a + b; }, 0);
    var r = Math.random() * total;
    for (var i = 0; i < list.length; i++) {
      r -= weights[i];
      if (r <= 0) return list[i];
    }
    return list[list.length - 1];
  }

  function roll() {
    var cands = candidates();
    var box = $('#pickResult');
    if (!cands.length) {
      box.hidden = false;
      box.classList.remove('rolling');
      box.innerHTML = '<p class="result-why">지금 고른 조건(남은 시간 ' + durText(state.time) + ' · 예산 ' +
        costText(state.budget) + ')에 맞는 코스가 없어요. 예산을 2만원 이하로 올려보세요.</p>';
      return;
    }

    if (rollTimer) clearInterval(rollTimer);
    if (rollEnd) clearTimeout(rollEnd);

    box.hidden = false;
    box.innerHTML = pickResultShell();
    box.classList.add('rolling');

    var emojiEl = $('#rEmoji'), catEl = $('#rCat'), titleEl = $('#rTitle'), areaEl = $('#rArea');

    catEl.textContent = '남은 시간 ' + durText(state.time) + ' · 예산 ' + costText(state.budget);

    rollTimer = setInterval(function () {
      var s = cands[Math.floor(Math.random() * cands.length)];
      var c = catOf(s);
      emojiEl.textContent = c.icon;
      titleEl.textContent = s.title;
      areaEl.textContent = s.area || '';
    }, 80);

    rollEnd = setTimeout(function () {
      clearInterval(rollTimer);
      rollTimer = null;
      rollEnd = null;

      var pool = cands.filter(function (s) { return s.id !== state.lastPick; });
      if (!pool.length) pool = cands;
      var pick = pickWeighted(pool);
      state.lastPick = pick.id;
      renderPick(pick);
      box.classList.remove('rolling');
    }, 1250);
  }

  function renderPick(s) {
    var c = catOf(s);
    var liked = store.liked.indexOf(s.id) !== -1;
    $('#rEmoji').textContent = c.icon;
    $('#rCat').textContent = c.name + ' · 남은 시간 ' + durText(state.time) + ' · 예산 ' + costText(state.budget);
    $('#rTitle').textContent = s.title;
    $('#rArea').textContent = s.area || '내가 추가한 스팟';
    $('#rWhy').textContent = s.why || s.line || '';
    $('#rMeta').innerHTML =
      '<span class="pill">⏱ ' + durText(s.minutes) + '</span>' +
      '<span class="pill' + (s.cost === 0 ? ' free' : '') + '">' + costText(s.cost) + '</span>' +
      '<span class="lvl" data-lv="' + s.level + '"><span class="lvl-bars">' + lvlBars(s.level) + '</span>Lv.' + s.level + '</span>';
    $('#rActions').innerHTML =
      '<button type="button" class="btn primary" data-open="' + esc(s.id) + '">코스 자세히 보기</button>' +
      '<button type="button" class="btn ghost" data-reroll="1">다시 뽑기</button>' +
      '<button type="button" class="btn ghost" data-fav="' + esc(s.id) + '">' + (liked ? '♥ 찜됨' : '♡ 찜해두기') + '</button>';
    $('#rActions').setAttribute('data-picked', s.id);
  }

  /* ── modal ───────────────────────────────────── */
  function detailHTML(s) {
    var c = catOf(s);
    var liked = store.liked.indexOf(s.id) !== -1;
    var done = store.done.indexOf(s.id) !== -1;
    var steps = (s.steps || []).map(function (st, i) {
      return '<li><b>' + (i + 1) + '</b><span>' + esc(st) + '</span></li>';
    }).join('');
    var tags = (s.tags || []).map(function (t) { return '<span>#' + esc(t) + '</span>'; }).join('');

    return '' +
      '<p class="d-cat"><span aria-hidden="true">' + c.icon + '</span> ' + esc(c.name) +
        (s.custom ? ' · 내가 추가' : '') + '</p>' +
      '<h3 class="d-title" id="modalTitle">' + esc(s.title) + '</h3>' +
      '<p class="d-area">' + esc(s.area || '내가 추가한 스팟') + '</p>' +
      (s.line ? '<p class="d-line">' + esc(s.line) + '</p>' : '') +
      '<div class="d-grid">' +
        '<div class="d-stat"><span>소요 시간</span><b>' + durText(s.minutes) + '</b></div>' +
        '<div class="d-stat"><span>예상 비용</span><b>' + costText(s.cost) + '</b></div>' +
        '<div class="d-stat"><span>혼놀 난이도</span><b>Lv.' + s.level + '</b><small>/5</small></div>' +
      '</div>' +
      (s.why ?
        '<div class="d-block"><h4>혼자 가기 좋은 이유</h4><p>' + esc(s.why) + '</p></div>' :
        '<div class="d-block"><h4>혼자 가기 좋은 이유</h4><p>내가 직접 추가한 스팟이라 아직 설명이 없어요. 다녀온 뒤 기억나는 대로 적어두면 좋습니다.</p></div>') +
      (steps ? '<div class="d-block"><h4>이렇게 하면 됩니다</h4><ol class="d-steps">' + steps + '</ol></div>' : '') +
      (s.tip ? '<div class="d-block"><h4>눈치 포인트</h4><p>' + esc(s.tip) + '</p></div>' : '') +
      (tags ? '<div class="d-tags">' + tags + '</div>' : '') +
      '<div class="d-actions">' +
        '<button type="button" class="btn ' + (liked ? 'ghost' : 'ghost') + '" data-fav="' + esc(s.id) + '">' +
          (liked ? '♥ 찜 해제' : '♡ 찜하기') + '</button>' +
        '<button type="button" class="btn ' + (done ? 'ghost' : 'primary') + '" data-done="' + esc(s.id) + '">' +
          (done ? '✓ 완료 취소' : '✓ 다녀왔어요') + '</button>' +
        '<button type="button" class="btn ghost" data-share="' + esc(s.id) + '">공유</button>' +
        (s.custom ? '<button type="button" class="btn danger" data-del="' + esc(s.id) + '">삭제</button>' : '') +
      '</div>';
  }

  function openDetail(id, fromButton) {
    var s = byId(id);
    if (!s) return;
    lastFocus = fromButton || document.activeElement;
    $('#modalBody').innerHTML = detailHTML(s);
    $('#modalBody').setAttribute('data-id', id);
    var modal = $('#modal');
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    var panel = $('.modal-panel');
    if (panel) panel.scrollTop = 0;
    $('#modalClose').focus();
  }

  function closeDetail() {
    var modal = $('#modal');
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
    lastFocus = null;
  }

  function refreshOpenDetail() {
    var modal = $('#modal');
    if (modal.hidden) return;
    var id = $('#modalBody').getAttribute('data-id');
    if (id) {
      var s = byId(id);
      if (s) $('#modalBody').innerHTML = detailHTML(s);
    }
  }

  /* ── actions ─────────────────────────────────── */
  function toast(msg) {
    var el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2100);
  }

  function toggleFav(id) {
    var i = store.liked.indexOf(id);
    var name = (byId(id) || {}).title || '코스';
    if (i === -1) { store.liked.push(id); toast('찜했어요 · ' + name); }
    else { store.liked.splice(i, 1); toast('찜을 풀었어요'); }
    saveStore();
    renderAll();
    refreshOpenDetail();
    syncPickButtons();
  }

  function toggleDone(id) {
    var i = store.done.indexOf(id);
    var name = (byId(id) || {}).title || '코스';
    if (i === -1) { store.done.push(id); toast('완료 기록에 남겼어요 · ' + name); }
    else { store.done.splice(i, 1); toast('완료를 취소했어요'); }
    saveStore();
    renderAll();
    refreshOpenDetail();
  }

  function syncPickButtons() {
    var box = $('#rActions');
    if (!box || box.hidden) return;
    var id = box.getAttribute('data-picked');
    if (!id) return;
    var btn = box.querySelector('[data-fav]');
    if (!btn) return;
    var on = store.liked.indexOf(id) !== -1;
    btn.textContent = on ? '♥ 찜됨' : '♡ 찜해두기';
  }

  function shareSpot(s) {
    var url = location.href.split('#')[0];
    var text = s.title + ' · ' + (s.area || '') + '\n' +
      durText(s.minutes) + ' · ' + costText(s.cost) + ' · 혼놀 Lv.' + s.level +
      (s.why ? '\n' + s.why : '');
    if (navigator.share) {
      navigator.share({ title: '혼놀 보드 — ' + s.title, text: text, url: url }).catch(function () {});
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text + '\n' + url).then(
        function () { toast('코스 정보를 복사했어요'); },
        function () { toast('복사가 안 됐어요. 길게 눌러 복사해 주세요'); }
      );
      return;
    }
    toast('이 브라우저는 공유를 지원하지 않아요');
  }

  function deleteCustom(id) {    store.custom = store.custom.filter(function (s) { return s.id !== id; });
    store.liked = store.liked.filter(function (x) { return x !== id; });
    store.done = store.done.filter(function (x) { return x !== id; });
    saveStore();
    closeDetail();
    renderAll();
    toast('내 스팟에서 지웠어요');
  }

  /* ── add form ────────────────────────────────── */
  function fillCatSelect() {
    var sel = $('#addCat');
    sel.innerHTML = CATS.map(function (c) {
      return '<option value="' + c.id + '">' + c.icon + ' ' + esc(c.name) + '</option>';
    }).join('');
  }

  function handleAdd(e) {
    e.preventDefault();
    var f = e.target;
    var title = (f.title.value || '').trim();
    var err = $('#addError');
    if (!title) {
      err.hidden = false;
      f.title.focus();
      return;
    }
    err.hidden = true;

    var spot = {
      id: 'u' + Date.now().toString(36),
      cat: f.cat.value,
      title: title.slice(0, 40),
      area: (f.area.value || '').trim().slice(0, 30) || '내가 추가한 스팟',
      minutes: Number(f.minutes.value) || 60,
      cost: Number(f.cost.value) || 0,
      level: Number(f.level.value) || 2,
      line: (f.line.value || '').trim().slice(0, 70) || '내가 직접 추가한 혼놀 스팟',
      why: (f.why.value || '').trim().slice(0, 200),
      tip: '', steps: [], tags: ['내 스팟'], custom: true
    };

    store.custom.unshift(spot);
    saveStore();

    f.reset();
    f.cat.value = spot.cat;
    $('#addForm').hidden = true;
    $('#addToggle').setAttribute('aria-expanded', 'false');

    if (state.view === 'liked' || state.view === 'done') setView('mine');
    else if (state.view === 'mine') { state.cat = 'all'; syncCatChips(); }
    else { state.cat = 'all'; syncCatChips(); setView('mine'); }
    renderAll();
    toast('내 보드에 추가했어요');
  }

  /* ── view tabs ───────────────────────────────── */
  function setView(v) {
    state.view = v;
    $$('.view').forEach(function (b) {
      var on = b.dataset.view === v;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
    renderGrid();
    var board = $('#board');
    if (board) {
      var top = board.getBoundingClientRect().top + window.pageYOffset - 70;
      if (window.pageYOffset > top || window.pageYOffset < top - 600) {
        window.scrollTo({ top: top, behavior: 'smooth' });
      }
    }
  }

  /* ── wire up ─────────────────────────────────── */
  function init() {
    renderCatChips();
    fillCatSelect();
    renderAll();
    updatePickHint();
    chipGroupHandlers();

    // topbar shadow
    var topbar = $('.topbar');
    function onScroll() {
      topbar.classList.toggle('is-stuck', window.scrollY > 6);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    // category chips (re-rendered, so delegate)
    $('.cat-chips').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-cat]');
      if (!btn) return;
      state.cat = btn.dataset.cat;
      $$('[data-cat]', this).forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      renderGrid();
    });

    // search
    var qEl = $('#q');
    var qTimer = null;
    qEl.addEventListener('input', function () {
      if (qTimer) clearTimeout(qTimer);
      qTimer = setTimeout(function () {
        state.q = qEl.value;
        renderGrid();
      }, 120);
    });

    // view tabs
    $$('.view').forEach(function (b) {
      b.addEventListener('click', function () { setView(b.dataset.view); });
    });

    // board clicks (cards, fav, detail)
    $('#board').addEventListener('click', function (e) {
      var fav = e.target.closest('[data-fav]');
      if (fav) { e.preventDefault(); toggleFav(fav.dataset.fav); return; }
      var open = e.target.closest('[data-open]');
      if (open) { e.preventDefault(); openDetail(open.dataset.open, open); return; }
    });

    // keyboard: open card with Enter/Space on title button works natively

    // roll
    $('#rollBtn').addEventListener('click', roll);

    $('#pickResult').addEventListener('click', function (e) {
      var open = e.target.closest('[data-open]');
      if (open) { openDetail(open.dataset.open, open); return; }
      var fav = e.target.closest('[data-fav]');
      if (fav) { toggleFav(fav.dataset.fav); return; }
      if (e.target.closest('[data-reroll]')) { roll(); }
    });

    // empty reset
    $('#emptyReset').addEventListener('click', function () {
      state.cat = 'all'; state.q = ''; state.view = 'all';
      qEl.value = '';
      syncCatChips();
      $$('.view').forEach(function (b) {
        var on = b.dataset.view === 'all';
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      renderAll();
    });

    // add form
    $('#addToggle').addEventListener('click', function () {
      var form = $('#addForm');
      var open = form.hidden;
      form.hidden = !open;
      this.setAttribute('aria-expanded', String(open));
      if (open) {
        form.querySelector('input[name="title"]').focus();
        form.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
    $('#addCancel').addEventListener('click', function () {
      $('#addForm').hidden = true;
      $('#addToggle').setAttribute('aria-expanded', 'false');
    });
    $('#addForm').addEventListener('submit', handleAdd);

    // detail actions
    $('#modalBody').addEventListener('click', function (e) {
      var fav = e.target.closest('[data-fav]');
      if (fav) { toggleFav(fav.dataset.fav); return; }
      var done = e.target.closest('[data-done]');
      if (done) { toggleDone(done.dataset.done); return; }
      var del = e.target.closest('[data-del]');
      if (del) {
        if (window.confirm('이 스팟을 내 보드에서 지울까요?')) deleteCustom(del.dataset.del);
        return;
      }
      var share = e.target.closest('[data-share]');
      if (share) {
        var sp = byId(share.dataset.share);
        if (sp) shareSpot(sp);
        return;
      }
    });

    $('#modalClose').addEventListener('click', closeDetail);
    $('#modal').addEventListener('click', function (e) {
      if (e.target.hasAttribute('data-close')) closeDetail();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeDetail();
    });

    // mine links
    $$('.mine-link[data-view]').forEach(function (b) {
      b.addEventListener('click', function () { setView(b.dataset.view); });
    });

    // reset record
    $('#resetBtn').addEventListener('click', function () {
      if (!store.liked.length && !store.done.length && !store.custom.length) {
        toast('아직 기록이 없어요');
        return;
      }
      if (window.confirm('찜·완료·내 스팟 기록을 모두 지울까요? 되돌릴 수 없습니다.')) {
        store = { liked: [], done: [], custom: [] };
        saveStore();
        renderAll();
        updatePickHint();
        toast('기록을 초기화했어요');
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
