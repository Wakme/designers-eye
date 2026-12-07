import { BUILTIN_CARDS, CATEGORIES, PRINCIPLES, getCategoryMeta, getPrincipleMeta } from './cards.js?v=4';

const NATURAL_WIDTHS = {
  'frame-bizcard': 470,
  'frame-portrait': 410,
  'frame-book': 330,
  'frame-square': 420,
  'frame-landscape': 560,
  'frame-doc': 540,
  'frame-wide': 610,
};

const DIM_META = [
  { key: 'observation', label: '观察敏锐' },
  { key: 'principles', label: '原则判断' },
  { key: 'reasoning', label: '归因深度' },
  { key: 'redesign', label: '改稿可行' },
  { key: 'coverage', label: '问题覆盖' },
];

const state = {
  view: 'deck',
  submissions: [],
  reviews: {},
  customCards: [],

  // Deck filters
  category: 'all',
  difficulty: 'all',
  unpracticedOnly: false,
  lastDrawnId: null,
  revealedCardId: null,
  sprintIds: [],
  sprintCompletedIds: new Set(),

  // Studio session
  activeCardId: null,
  editingSubmissionId: null,
  viewingSubmissionId: null,
  compareMode: 'before',
  compareUnlocked: false,

  // Studio toolkit
  pinMode: true,
  pinsVisible: true,
  squintOn: false,
  squintBlur: 4.5,
  squintGray: true,
  gridOn: false,
  guides: [], // { id, axis: 'v'|'h', pos: 0..100 }
  usedSquint: false,
  usedGuides: false,
  usedHint: false,

  // Critique draft
  visualStops: '',
  selectedPrinciples: new Set(),
  pins: [], // { id, x, y, note }
  activePinId: null,
  suppressNextCanvasClick: false,
  timerStartMs: null,
  timerInterval: null,
  elapsedSec: 0,

  // History view
  historyTab: 'all',

  // Upload draft
  uploadDataUrl: '',
  lastStateSig: '',
};

const $ = (id) => document.getElementById(id);

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function getAllCards() {
  const custom = state.customCards.map((c) => ({
    ...c,
    type: 'custom',
    categoryLabel: getCategoryMeta(c.category).label,
    frameClass: 'frame-custom',
  }));
  const builtin = BUILTIN_CARDS.map((c) => ({ ...c, type: 'builtin' }));
  return [...custom, ...builtin];
}

function getCardById(cardId) {
  return getAllCards().find((c) => c.id === cardId) || null;
}

function getSubmissionsForCard(cardId) {
  return state.submissions.filter((s) => s.cardId === cardId);
}

function getLatestSubmissionForCard(cardId) {
  return getSubmissionsForCard(cardId)[0] || null;
}

function getFilteredCards() {
  return getAllCards().filter((card) => {
    if (state.category !== 'all' && card.category !== state.category) return false;
    if (state.difficulty !== 'all' && card.difficulty !== state.difficulty) return false;
    if (state.unpracticedOnly && getSubmissionsForCard(card.id).length > 0) return false;
    return true;
  });
}

let toastTimer = null;
function showToast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, 2600);
}

async function copyText(text, successMsg = '已复制到剪贴板') {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMsg);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    document.execCommand('copy');
    ta.remove();
    showToast(successMsg);
  }
}

function formatSprintTitle(title) {
  const parts = String(title || '').split(' · ');
  if (parts.length <= 1) return escapeHtml(title);
  return parts
    .map((seg, i) => `<span class="title-seg">${escapeHtml(seg)}${i < parts.length - 1 ? '<span class="title-dot"> ·</span>' : ''}</span>`)
    .join(' ');
}

function formatSprintMeta(card) {
  const cat = String(card.categoryLabel || '');
  const diff = String(card.difficulty || '');
  if (!diff || cat.includes(diff)) return cat;
  return `${cat} · ${diff}`;
}

function formatDuration(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function formatDateTime(iso) {
  if (!iso) return '';
  try {
    const d = new Date(iso);
    return d.toLocaleString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  } catch {
    return iso;
  }
}

// ==================== API ====================
async function fetchState(silent = false) {
  try {
    const prevReviewed = Object.keys(state.reviews).length;
    const res = await fetch('/api/state', { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const nextSubs = Array.isArray(data.submissions) ? data.submissions : [];
    const nextReviews = data.reviews && typeof data.reviews === 'object' ? data.reviews : {};
    const nextCustom = Array.isArray(data.customCards) ? data.customCards : [];
    const sig = JSON.stringify({ s: nextSubs, r: nextReviews, c: nextCustom });
    const changed = sig !== state.lastStateSig;

    state.submissions = nextSubs;
    state.reviews = nextReviews;
    state.customCards = nextCustom;
    state.lastStateSig = sig;

    const nowReviewed = Object.keys(state.reviews).length;
    if (changed || !silent) {
      renderHeaderBadges();
      renderDeckView();
      if (state.view === 'history') renderHistoryView();
      if (state.view === 'studio' && state.viewingSubmissionId) {
        renderStudioReviewPanel();
        renderPinsLayer();
      }
    }

    if (!silent) {
      if (nowReviewed > prevReviewed) {
        showToast(`发现 ${nowReviewed - prevReviewed} 份新评分！`);
      } else {
        showToast(`已同步（待评分 ${data.meta?.pendingCount ?? 0} ｜ 已评分 ${nowReviewed}）`);
      }
    }
  } catch (err) {
    if (!silent) showToast(`同步失败：${err.message}`);
  }
}

// ==================== NAVIGATION ====================
function switchView(viewName) {
  state.view = viewName;
  document.querySelectorAll('.view').forEach((v) => v.classList.remove('is-active'));
  document.querySelectorAll('.nav-btn').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.view === viewName);
  });

  if (viewName === 'studio' && !state.activeCardId) {
    const first = getFilteredCards()[0] || getAllCards()[0];
    if (first) openCardInStudio(first.id);
    return;
  }

  $(`view-${viewName}`).classList.add('is-active');
  if (viewName === 'deck') {
    stopTimer();
    renderDeckView();
  } else if (viewName === 'history') {
    stopTimer();
    renderHistoryView();
  } else if (viewName === 'studio') {
    startTimerIfDrafting();
  }
  const isNarrow = window.matchMedia('(max-width: 700px)').matches;
  window.scrollTo({ top: 0, behavior: isNarrow ? 'auto' : 'smooth' });
}

function renderHeaderBadges() {
  const pendingCount = state.submissions.filter((s) => !state.reviews[s.id]).length;
  const badge = $('navPendingBadge');
  badge.textContent = String(pendingCount);
  badge.hidden = pendingCount === 0;
}

// ==================== VIEW 1: DECK ====================
function renderDeckView() {
  const allCards = getAllCards();
  const practicedCardIds = new Set(state.submissions.map((s) => s.cardId));
  const pendingCount = state.submissions.filter((s) => !state.reviews[s.id]).length;
  const scores = Object.values(state.reviews)
    .map((r) => Number(r.score))
    .filter((n) => Number.isFinite(n));
  const avgNum = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null;
  const avg = avgNum === null ? '—' : (Number.isInteger(avgNum) ? String(avgNum) : avgNum.toFixed(1));

  $('statPracticed').textContent = `${practicedCardIds.size} / ${allCards.length}`;
  $('statPending').textContent = String(pendingCount);
  $('statAvg').textContent = scores.length ? `${avg}` : '—';

  const filtered = getFilteredCards();
  $('fanPoolCount').textContent = `${filtered.length} CARDS`;

  renderCategoryFilters(allCards);
  renderCatalogGrid(filtered);
  renderDeckStage();
}

function renderCategoryFilters(allCards) {
  const container = $('categoryFilters');
  container.innerHTML = CATEGORIES.map((cat) => {
    const count = cat.id === 'all'
      ? allCards.length
      : allCards.filter((c) => c.category === cat.id).length;
    const active = state.category === cat.id ? 'is-active' : '';
    return `
      <button type="button" class="filter-pill ${active}" data-cat="${cat.id}" role="tab" aria-selected="${state.category === cat.id}">
        <span>${escapeHtml(cat.label)}</span>
        <span class="pill-count">${count}</span>
      </button>
    `;
  }).join('');

  container.querySelectorAll('.filter-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.category = btn.dataset.cat;
      renderDeckView();
    });
  });
}

function renderDeckStage() {
  const fan = $('cardFan');
  const reveal = $('drawnReveal');
  const sprint = $('sprintTray');

  if (state.sprintIds.length > 0) {
    fan.hidden = true;
    reveal.hidden = true;
    sprint.hidden = false;
    const cards = state.sprintIds.map(getCardById).filter(Boolean);
    const doneCount = cards.filter((c) => state.sprintCompletedIds.has(c.id)).length;
    sprint.innerHTML = `
      <div class="sprint-head">
        <div class="sprint-head-title">三连抽训练组（${doneCount} / ${cards.length} 已完成）</div>
        <div style="display:flex;gap:4px;">
          <button type="button" class="btn btn-ghost btn-sm" id="sprintReshuffleBtn">重新抽 3 张</button>
          <button type="button" class="btn btn-ghost btn-sm btn-flush-r" id="sprintCloseBtn">收起</button>
        </div>
      </div>
      <div class="sprint-cards">
        ${cards.map((card, idx) => {
          const isDone = state.sprintCompletedIds.has(card.id);
          return `
            <button type="button" class="sprint-card ${isDone ? 'is-done' : ''}" data-card-id="${escapeHtml(card.id)}">
              <div>
                <div class="sprint-card-top">
                  <span class="card-code-pill">${escapeHtml(card.code)}</span>
                  <span class="sprint-card-num">0${idx + 1} / 0${cards.length}</span>
                </div>
                <div class="sprint-card-title">${formatSprintTitle(card.title)}</div>
                <div class="sprint-card-sub" data-cat="${escapeHtml(card.category)}"><i class="sprint-card-dot" aria-hidden="true"></i>${escapeHtml(formatSprintMeta(card))}</div>
              </div>
              <div class="sprint-card-foot">${isDone ? '✓ 已提交' : '进入观察 →'}</div>
            </button>
          `;
        }).join('')}
      </div>
    `;
    sprint.querySelectorAll('.sprint-card').forEach((btn) => {
      btn.addEventListener('click', () => openCardInStudio(btn.dataset.cardId));
    });
    $('sprintReshuffleBtn')?.addEventListener('click', () => triggerSprintDraw());
    $('sprintCloseBtn')?.addEventListener('click', () => {
      state.sprintIds = [];
      state.sprintCompletedIds.clear();
      renderDeckStage();
    });
    return;
  }

  if (state.revealedCardId) {
    const card = getCardById(state.revealedCardId);
    if (!card) {
      state.revealedCardId = null;
      renderDeckStage();
      return;
    }
    fan.hidden = true;
    sprint.hidden = true;
    reveal.hidden = false;
    const latest = getLatestSubmissionForCard(card.id);
    const latestReview = latest ? state.reviews[latest.id] : null;
    const latestRank = latestReview
      ? (latestReview.rank || (latestReview.score >= 90 ? 'S' : latestReview.score >= 80 ? 'A' : latestReview.score >= 65 ? 'B' : 'C'))
      : '';
    const statusHtml = latestReview
      ? `<span class="status-tag is-rank-${escapeHtml(latestRank)}">${escapeHtml(latestRank)} · ${escapeHtml(latestReview.score)} 分</span>`
      : latest
        ? `<span class="status-tag is-pending">待评分</span>`
        : `<span class="status-tag is-fresh">新卡</span>`;

    reveal.innerHTML = `
      <div class="drawn-meta">
        <div class="drawn-meta-left">
          <span class="card-code-pill">${escapeHtml(card.code)}</span>
          <span class="cat-stamp" data-cat="${escapeHtml(card.category)}">${escapeHtml(card.categoryLabel)}</span>
          <span class="diff-stamp">${escapeHtml(card.difficulty)}</span>
        </div>
        ${statusHtml}
      </div>
      <h3 class="drawn-title">${escapeHtml(card.title)}</h3>
      <p class="drawn-sub">${escapeHtml(card.subtitle || '')}</p>
      <div class="drawn-prompt">${escapeHtml(card.prompt)}</div>
      <div class="drawn-actions">
        <button type="button" class="btn btn-primary" id="enterDrawnBtn">进入观察室 →</button>
        <button type="button" class="btn btn-outline" id="redrawRevealedBtn">换一张</button>
        <button type="button" class="btn btn-ghost" id="closeRevealBtn">放回</button>
      </div>
    `;
    $('enterDrawnBtn').addEventListener('click', () => openCardInStudio(card.id));
    $('redrawRevealedBtn').addEventListener('click', () => triggerSingleDraw(true));
    $('closeRevealBtn').addEventListener('click', () => {
      state.revealedCardId = null;
      renderDeckStage();
    });
    return;
  }

  fan.hidden = false;
  reveal.hidden = true;
  sprint.hidden = true;
}

function renderCatalogGrid(cards) {
  const grid = $('catalogGrid');
  if (cards.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <h4>当前筛选条件下没有卡片</h4>
        <p>试试取消「只看未练」或切换到「全部卡片」。</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = cards.map((card) => {
    const subs = getSubmissionsForCard(card.id);
    const latest = subs[0];
    const rev = latest ? state.reviews[latest.id] : null;
    let statusTag = '<span class="status-tag is-fresh">未练</span>';
    if (rev) {
      const r = rev.rank || (rev.score >= 90 ? 'S' : rev.score >= 80 ? 'A' : rev.score >= 65 ? 'B' : 'C');
      statusTag = `<span class="status-tag is-rank-${escapeHtml(r)}">${escapeHtml(r)} · ${escapeHtml(rev.score)} 分</span>`;
    } else if (latest) {
      statusTag = `<span class="status-tag is-pending">待评分</span>`;
    }
    const thumbHtml = card.type === 'custom' && card.imageUrl
      ? `<img class="cat-card-thumb" src="${escapeHtml(card.imageUrl)}" alt="${escapeHtml(card.title)}">`
      : '';
    const delBtn = card.type === 'custom'
      ? `<button type="button" class="cat-card-del" data-del-custom="${escapeHtml(card.id)}">删除</button>`
      : '';
    return `
      <article class="cat-card" data-open-card="${escapeHtml(card.id)}" role="button" tabindex="0">
        <div class="cat-card-top">
          <div class="cat-card-tags">
            <span class="card-code-pill">${escapeHtml(card.code)}</span>
            <span class="cat-stamp" data-cat="${escapeHtml(card.category)}">${escapeHtml(card.categoryLabel)}</span>
          </div>
          ${statusTag}
        </div>
        ${thumbHtml}
        <div>
          <h3 class="cat-card-title">${escapeHtml(card.title)}</h3>
          <p class="cat-card-sub">${escapeHtml(card.subtitle || '')}</p>
        </div>
        <div class="cat-card-foot">
          <span>难度：${escapeHtml(card.difficulty)}${subs.length > 1 ? ` · 练过 ${subs.length} 次` : ''}</span>
          <div style="display:flex;align-items:center;gap:8px;">
            ${delBtn}
            <button type="button" class="cat-card-go" data-open-card="${escapeHtml(card.id)}">${rev ? '复盘 / 再练 →' : '开始训练 →'}</button>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

function openCardFromCatalog(cardId) {
  if (!cardId) return;
  const latest = getLatestSubmissionForCard(cardId);
  if (latest && state.reviews[latest.id]) {
    openCardInStudio(cardId, { viewSubmissionId: latest.id });
  } else {
    openCardInStudio(cardId);
  }
}

function pickRandomCard(excludeId = null) {
  let pool = getFilteredCards();
  if (pool.length === 0) pool = getAllCards();
  if (pool.length === 0) return null;

  // Prefer unpracticed cards unless all in pool are practiced
  const unpracticed = pool.filter((c) => getSubmissionsForCard(c.id).length === 0 && c.id !== excludeId);
  const candidates = unpracticed.length > 0
    ? unpracticed
    : pool.filter((c) => c.id !== excludeId);
  const finalPool = candidates.length > 0 ? candidates : pool;
  return finalPool[Math.floor(Math.random() * finalPool.length)];
}

function triggerSingleDraw(instant = false) {
  state.sprintIds = [];
  state.sprintCompletedIds.clear();
  const picked = pickRandomCard(state.lastDrawnId);
  if (!picked) {
    showToast('卡库为空');
    return;
  }
  state.lastDrawnId = picked.id;

  const fan = $('cardFan');
  if (!instant && !fan.hidden) {
    fan.classList.add('is-shuffling');
    setTimeout(() => {
      fan.classList.remove('is-shuffling');
      state.revealedCardId = picked.id;
      renderDeckStage();
    }, 340);
  } else {
    state.revealedCardId = picked.id;
    renderDeckStage();
  }
}

function triggerSprintDraw() {
  let pool = getFilteredCards();
  if (pool.length < 3) pool = getAllCards();
  // Prefer unpracticed and distinct categories
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  const unpracticed = shuffled.filter((c) => getSubmissionsForCard(c.id).length === 0);
  const ordered = [...unpracticed, ...shuffled.filter((c) => !unpracticed.includes(c))];

  const chosen = [];
  const usedCats = new Set();
  for (const c of ordered) {
    if (chosen.length >= 3) break;
    if (!usedCats.has(c.category)) {
      chosen.push(c);
      usedCats.add(c.category);
    }
  }
  for (const c of ordered) {
    if (chosen.length >= 3) break;
    if (!chosen.includes(c)) chosen.push(c);
  }

  state.revealedCardId = null;
  state.sprintIds = chosen.map((c) => c.id);
  state.sprintCompletedIds.clear();
  renderDeckStage();
  showToast('已抽取 3 张不同维度的训练卡！');
}

// ==================== VIEW 2: CRITIQUE STUDIO ====================
function openCardInStudio(cardId, options = {}) {
  const card = getCardById(cardId);
  if (!card) return;

  state.activeCardId = card.id;
  state.editingSubmissionId = options.editSubmissionId || null;
  state.viewingSubmissionId = options.viewSubmissionId || null;

  // Reset toolkit
  state.pinMode = !options.viewSubmissionId;
  state.pinsVisible = true;
  state.squintOn = false;
  state.squintBlur = 4.5;
  state.squintGray = true;
  state.gridOn = false;
  state.guides = [];
  state.usedSquint = false;
  state.usedGuides = false;
  state.usedHint = false;
  state.activePinId = null;
  state.compareMode = 'before';

  // Load submission data if editing or viewing
  const existingSub = (options.editSubmissionId || options.viewSubmissionId)
    ? state.submissions.find((s) => s.id === (options.editSubmissionId || options.viewSubmissionId))
    : null;

  if (existingSub) {
    state.visualStops = existingSub.visualStops || '';
    state.selectedPrinciples = new Set(existingSub.principles || []);
    state.pins = (existingSub.pins || []).map((p) => ({ ...p }));
    $('firstFocusInput').value = existingSub.firstFocus || '';
    $('diagnosisInput').value = existingSub.diagnosis || '';
    $('redesignInput').value = existingSub.redesignPlan || '';
    state.elapsedSec = existingSub.durationSec || 0;
    state.compareUnlocked = card.type === 'builtin';
  } else {
    state.visualStops = '';
    state.selectedPrinciples = new Set();
    state.pins = [];
    $('firstFocusInput').value = '';
    $('diagnosisInput').value = '';
    $('redesignInput').value = '';
    state.elapsedSec = 0;
    state.compareUnlocked = false;
  }

  // Render header
  $('studioCardCode').textContent = card.code;
  const catStamp = $('studioCatStamp');
  catStamp.textContent = card.categoryLabel;
  catStamp.dataset.cat = card.category;
  $('studioDiffStamp').textContent = card.difficulty;
  $('studioCardTitle').textContent = card.title;
  $('studioSubtitle').textContent = card.subtitle || '';
  $('studioPromptText').innerHTML = escapeHtml(card.prompt).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

  // Hint
  const hintBtn = $('toggleHintBtn');
  const hintDrawer = $('hintDrawer');
  hintDrawer.hidden = true;
  if (card.hint) {
    hintBtn.hidden = false;
    hintBtn.textContent = '看一点提示';
    hintDrawer.textContent = `提示：${card.hint}`;
  } else {
    hintBtn.hidden = true;
  }

  // Sprint pill
  const sprintIdx = state.sprintIds.indexOf(card.id);
  const sprintPill = $('studioSprintPill');
  if (sprintIdx !== -1) {
    sprintPill.hidden = false;
    sprintPill.textContent = `三连抽 ${sprintIdx + 1} / ${state.sprintIds.length}`;
  } else {
    sprintPill.hidden = true;
  }

  // Render specimen (caption sits OUTSIDE #specimenWrap so pin y% stays exact)
  const beforeCol = $('specimenBeforeCol');
  const afterCol = $('specimenAfterWrap');
  const frameCls = card.frameClass || 'frame-doc';
  beforeCol.className = `specimen-col ${frameCls}`;
  afterCol.className = `specimen-col ${frameCls}`;
  $('specimenWrap').className = 'specimen-wrap';

  if (card.type === 'custom') {
    $('specimenVisual').innerHTML = `<img class="custom-specimen-img" src="${escapeHtml(card.imageUrl)}" alt="${escapeHtml(card.title)}">`;
    $('specimenAfterVisual').innerHTML = '';
    $('afterSummaryText').textContent = '';
  } else {
    $('specimenVisual').innerHTML = card.beforeHtml;
    $('specimenAfterVisual').innerHTML = card.afterHtml || '';
    $('afterSummaryText').textContent = card.afterSummary || '';
  }

  // Show form vs submitted/review panel
  const form = $('critiqueForm');
  const submittedPanel = $('submittedPanel');
  const inlineReview = $('inlineReviewPanel');
  const editingBadge = $('editingBadge');

  if (options.viewSubmissionId && existingSub) {
    form.hidden = true;
    const rev = state.reviews[existingSub.id];
    if (rev) {
      submittedPanel.hidden = true;
      inlineReview.hidden = false;
      renderStudioReviewPanel();
    } else {
      inlineReview.hidden = true;
      submittedPanel.hidden = false;
      fillSubmittedBanner(existingSub);
    }
  } else {
    form.hidden = false;
    submittedPanel.hidden = true;
    inlineReview.hidden = true;
    editingBadge.hidden = !options.editSubmissionId;
    $('submitCritiqueBtn').textContent = options.editSubmissionId
      ? '保存修改 · 更新待评分记录'
      : '提交作答 · 保存待评分';
  }

  syncToolkitUI();
  renderCompareUI();
  renderStopPillsUI();
  renderPrincipleGrid();
  renderPinsLayer();
  renderPinNotesList();
  renderGuidesLayer();

  // Switch active view directly
  state.view = 'studio';
  document.querySelectorAll('.view').forEach((v) => v.classList.remove('is-active'));
  $('view-studio').classList.add('is-active');
  document.querySelectorAll('.nav-btn').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.view === 'studio');
  });

  stopTimer();
  const formatted = formatDuration(state.elapsedSec);
  $('studioTimer').textContent = formatted;
  $('studioTimerMobile').textContent = formatted;
  if (!options.viewSubmissionId) {
    startTimerIfDrafting();
  }
  const isNarrow = window.matchMedia('(max-width: 700px)').matches;
  window.scrollTo({ top: 0, behavior: isNarrow ? 'auto' : 'smooth' });
}

function startTimerIfDrafting() {
  if ($('critiqueForm').hidden) return;
  stopTimer();
  state.timerStartMs = Date.now() - state.elapsedSec * 1000;
  state.timerInterval = setInterval(() => {
    state.elapsedSec = Math.floor((Date.now() - state.timerStartMs) / 1000);
    const formatted = formatDuration(state.elapsedSec);
    $('studioTimer').textContent = formatted;
    $('studioTimerMobile').textContent = formatted;
  }, 1000);
}

function stopTimer() {
  if (state.timerInterval) {
    clearInterval(state.timerInterval);
    state.timerInterval = null;
  }
}

function syncToolkitUI() {
  const isReadonly = $('critiqueForm').hidden;
  const pinBtn = $('toolPinBtn');
  pinBtn.classList.toggle('is-active', state.pinMode && !isReadonly);
  pinBtn.classList.toggle('is-readonly', isReadonly);
  $('specimenWrap').classList.toggle('is-pin-mode', state.pinMode && !isReadonly && state.compareMode !== 'after');

  $('toolSquintBtn').classList.toggle('is-active', state.squintOn);
  $('squintControls').hidden = !state.squintOn;
  $('squintSlider').value = String(state.squintBlur);
  $('squintGrayCheck').checked = state.squintGray;

  const visual = $('specimenVisual');
  visual.classList.toggle('is-squinting', state.squintOn);
  visual.style.setProperty('--squint-blur', `${state.squintBlur}px`);
  visual.style.setProperty('--squint-gray', state.squintGray ? '100%' : '0%');

  $('toolGridBtn').classList.toggle('is-active', state.gridOn);
  $('gridOverlay').hidden = !state.gridOn;
  $('clearGuidesBtn').hidden = state.guides.length === 0;

  const aiPinsCount = state.viewingSubmissionId && state.reviews[state.viewingSubmissionId]?.aiPins?.length || 0;
  const totalPins = state.pins.length + aiPinsCount;
  const togglePinsBtn = $('togglePinsVisBtn');
  togglePinsBtn.hidden = totalPins === 0;
  togglePinsBtn.textContent = state.pinsVisible ? '隐藏标注' : `显示标注 (${totalPins})`;
  togglePinsBtn.classList.toggle('is-active', !state.pinsVisible);
  $('pinsLayer').hidden = !state.pinsVisible;

  const card = getCardById(state.activeCardId);
  const isMobile = window.matchMedia('(max-width: 700px)').matches;
  const isCoarse = window.matchMedia('(pointer: coarse)').matches || isMobile;
  const isWideCard = Boolean(card && (card.frameClass === 'frame-wide' || card.frameClass === 'frame-landscape'));
  $('mobileScrollCue').hidden = !(isMobile && isWideCard);

  $('matTip').textContent = state.pinMode
    ? (isCoarse ? '轻点稿件打红笔点 · 可拖动微调' : '点击稿件任意位置打红笔点 · 可拖拽微调 · 右键删除')
    : '打点已暂停（双击参考线可删除单条线）';
}

function renderCompareUI() {
  const card = getCardById(state.activeCardId);
  const canCompare = Boolean(card && card.type === 'builtin' && card.afterHtml && state.compareUnlocked);
  $('compareBar').hidden = !canCompare;

  const isWide = Boolean(
    card && (card.frameClass === 'frame-wide' || card.frameClass === 'frame-landscape' || card.frameClass === 'frame-bizcard')
  );
  const isNarrowViewport = window.matchMedia('(max-width: 700px)').matches;
  const useStacked = isWide || isNarrowViewport;
  const splitTab = $('compareSplitTab');
  if (splitTab) splitTab.textContent = useStacked ? '上下对照' : '左右对照';

  const matInner = $('matInner');
  const beforeCol = $('specimenBeforeCol');
  const beforeCaption = $('beforeCaption');
  const afterWrap = $('specimenAfterWrap');
  const summaryBox = $('afterSummaryBox');

  if (!canCompare || state.compareMode === 'before') {
    matInner.classList.remove('is-split', 'is-stacked');
    beforeCol.hidden = false;
    beforeCaption.hidden = true;
    afterWrap.hidden = true;
    summaryBox.hidden = true;
  } else if (state.compareMode === 'after') {
    matInner.classList.remove('is-split', 'is-stacked');
    beforeCol.hidden = true;
    beforeCaption.hidden = true;
    afterWrap.hidden = false;
    summaryBox.hidden = !card.afterSummary;
  } else {
    matInner.classList.add('is-split');
    matInner.classList.toggle('is-stacked', useStacked);
    beforeCol.hidden = false;
    beforeCaption.hidden = false;
    afterWrap.hidden = false;
    summaryBox.hidden = !card.afterSummary;
  }

  document.querySelectorAll('.compare-tab').forEach((tab) => {
    tab.classList.toggle('is-active', tab.dataset.mode === state.compareMode);
  });
}

// ==================== PINS ====================
function addPinAt(xPct, yPct) {
  if (state.pins.length >= 20) {
    showToast('单张卡片最多打 20 个红笔标注点');
    return;
  }
  const id = `pin-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`;
  state.pins.push({
    id,
    x: Number(xPct.toFixed(1)),
    y: Number(yPct.toFixed(1)),
    note: '',
  });
  state.pinsVisible = true;
  state.activePinId = id;
  syncToolkitUI();
  renderPinsLayer();
  renderPinNotesList();
  const input = document.querySelector(`[data-pin-input="${id}"]`);
  if (input) input.focus();
}

function removePin(pinId) {
  state.pins = state.pins.filter((p) => p.id !== pinId);
  if (state.activePinId === pinId) state.activePinId = null;
  syncToolkitUI();
  renderPinsLayer();
  renderPinNotesList();
}

function renderPinsLayer() {
  const layer = $('pinsLayer');
  const aiPins = state.viewingSubmissionId && state.reviews[state.viewingSubmissionId]?.aiPins
    ? state.reviews[state.viewingSubmissionId].aiPins
    : [];

  const userHtml = state.pins.map((p, idx) => {
    const active = p.id === state.activePinId ? 'is-active' : '';
    const tip = p.note ? `#${idx + 1} ${p.note}` : `#${idx + 1}（点击编辑 / 拖拽移动 / 右键删除）`;
    return `
      <button type="button"
        class="pin-marker ${active}"
        data-pin-id="${escapeHtml(p.id)}"
        style="left:${p.x}%;top:${p.y}%;"
        title="${escapeHtml(tip)}">${idx + 1}</button>
    `;
  }).join('');

  const aiHtml = aiPins.map((p, idx) => `
    <span class="pin-marker is-ai"
      style="left:${Number(p.x)}%;top:${Number(p.y)}%;"
      title="AI 批注 A${idx + 1}：${escapeHtml(p.note || '')}">A${idx + 1}</span>
  `).join('');

  layer.innerHTML = userHtml + aiHtml;

  const editable = !$('critiqueForm').hidden;
  layer.querySelectorAll('[data-pin-id]').forEach((marker) => {
    const pinId = marker.dataset.pinId;

    marker.addEventListener('contextmenu', (e) => {
      if (!editable) return;
      e.preventDefault();
      e.stopPropagation();
      removePin(pinId);
    });

    marker.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.stopPropagation();
      state.activePinId = pinId;
      highlightActivePin(pinId);

      if (!editable) return;
      const startX = e.clientX;
      const startY = e.clientY;
      let moved = false;
      marker.setPointerCapture(e.pointerId);

      const onMove = (me) => {
        if (Math.hypot(me.clientX - startX, me.clientY - startY) < 4 && !moved) return;
        moved = true;
        const rect = $('specimenVisual').getBoundingClientRect();
        const x = Math.max(0, Math.min(100, ((me.clientX - rect.left) / rect.width) * 100));
        const y = Math.max(0, Math.min(100, ((me.clientY - rect.top) / rect.height) * 100));
        const pin = state.pins.find((item) => item.id === pinId);
        if (pin) {
          pin.x = Number(x.toFixed(1));
          pin.y = Number(y.toFixed(1));
          marker.style.left = `${pin.x}%`;
          marker.style.top = `${pin.y}%`;
        }
      };

      const onUp = () => {
        marker.removeEventListener('pointermove', onMove);
        marker.removeEventListener('pointerup', onUp);
        if (moved) {
          state.suppressNextCanvasClick = true;
          setTimeout(() => { state.suppressNextCanvasClick = false; }, 50);
          renderPinNotesList();
        } else {
          const input = document.querySelector(`[data-pin-input="${pinId}"]`);
          if (input) input.focus();
        }
      };

      marker.addEventListener('pointermove', onMove);
      marker.addEventListener('pointerup', onUp);
    });
  });
}

function highlightActivePin(pinId) {
  document.querySelectorAll('#pinsLayer .pin-marker[data-pin-id]').forEach((el) => {
    el.classList.toggle('is-active', el.dataset.pinId === pinId);
  });
  document.querySelectorAll('#pinNotesList .pin-note-row').forEach((el) => {
    el.classList.toggle('is-active', el.dataset.pinRow === pinId);
  });
}

function renderPinNotesList() {
  const list = $('pinNotesList');
  $('pinCountChip').textContent = String(state.pins.length);
  $('clearPinsBtn').hidden = state.pins.length === 0;

  if (state.pins.length === 0) {
    list.innerHTML = '<div class="empty-pins">在设计稿上点击，即可插上编号红点并记录局部问题。</div>';
    return;
  }

  list.innerHTML = state.pins.map((p, idx) => `
    <div class="pin-note-row ${p.id === state.activePinId ? 'is-active' : ''}" data-pin-row="${escapeHtml(p.id)}">
      <span class="pin-num-badge" title="定位到红点 #${idx + 1}">${idx + 1}</span>
      <input type="text"
        class="pin-note-input"
        data-pin-input="${escapeHtml(p.id)}"
        value="${escapeHtml(p.note)}"
        placeholder="写一句这里发现的问题..."
        maxlength="300">
      <span class="pin-coord">${Math.round(p.x)}%,${Math.round(p.y)}%</span>
      <button type="button" class="pin-del-btn" data-pin-del="${escapeHtml(p.id)}" title="删除此标注">×</button>
    </div>
  `).join('');

  list.querySelectorAll('[data-pin-input]').forEach((input) => {
    const pinId = input.dataset.pinInput;
    input.addEventListener('input', () => {
      const target = state.pins.find((p) => p.id === pinId);
      if (target) target.note = input.value;
      const marker = document.querySelector(`#pinsLayer [data-pin-id="${pinId}"]`);
      if (marker) {
        const idx = state.pins.findIndex((p) => p.id === pinId);
        marker.title = input.value ? `#${idx + 1} ${input.value}` : `#${idx + 1}`;
      }
    });
    input.addEventListener('focus', () => {
      state.activePinId = pinId;
      highlightActivePin(pinId);
    });
  });

  list.querySelectorAll('[data-pin-del]').forEach((btn) => {
    btn.addEventListener('click', () => removePin(btn.dataset.pinDel));
  });

  list.querySelectorAll('.pin-num-badge').forEach((badge) => {
    badge.addEventListener('click', () => {
      const row = badge.closest('[data-pin-row]');
      if (!row) return;
      state.activePinId = row.dataset.pinRow;
      highlightActivePin(state.activePinId);
    });
  });
}

// ==================== ALIGNMENT GUIDES ====================
function addGuide(axis) {
  state.usedGuides = true;
  const existingSame = state.guides.filter((g) => g.axis === axis).length;
  const presets = [12, 50, 88, 28, 72, 38, 62];
  const pos = presets[existingSame % presets.length];
  state.guides.push({
    id: `g-${Date.now()}-${Math.random().toString(16).slice(2, 5)}`,
    axis,
    pos,
  });
  syncToolkitUI();
  renderGuidesLayer();
}

function renderGuidesLayer() {
  const layer = $('guidesLayer');
  layer.innerHTML = state.guides.map((g) => {
    const style = g.axis === 'v' ? `left:${g.pos}%;` : `top:${g.pos}%;`;
    return `
      <div class="guide-line ${g.axis === 'v' ? 'is-v' : 'is-h'}" data-guide-id="${g.id}" style="${style}" title="拖拽移动 · 双击删除">
        <span class="guide-tag">${Math.round(g.pos)}%</span>
      </div>
    `;
  }).join('');

  layer.querySelectorAll('.guide-line').forEach((el) => {
    const id = el.dataset.guideId;
    el.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      state.guides = state.guides.filter((g) => g.id !== id);
      syncToolkitUI();
      renderGuidesLayer();
    });

    el.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      el.setPointerCapture(e.pointerId);
      const guide = state.guides.find((g) => g.id === id);
      if (!guide) return;

      const onMove = (me) => {
        const rect = $('specimenVisual').getBoundingClientRect();
        const pct = guide.axis === 'v'
          ? ((me.clientX - rect.left) / rect.width) * 100
          : ((me.clientY - rect.top) / rect.height) * 100;
        guide.pos = Math.max(0, Math.min(100, Number(pct.toFixed(1))));
        if (guide.axis === 'v') el.style.left = `${guide.pos}%`;
        else el.style.top = `${guide.pos}%`;
        const tag = el.querySelector('.guide-tag');
        if (tag) tag.textContent = `${Math.round(guide.pos)}%`;
      };

      const onUp = () => {
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerup', onUp);
        state.suppressNextCanvasClick = true;
        setTimeout(() => { state.suppressNextCanvasClick = false; }, 50);
      };

      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerup', onUp);
    });
  });
}

// ==================== FORM HELPERS ====================
function renderStopPillsUI() {
  document.querySelectorAll('#stopPills .stop-pill').forEach((btn) => {
    btn.classList.toggle('is-selected', btn.dataset.val === state.visualStops);
  });
}

function renderPrincipleGrid() {
  const grid = $('principleGrid');
  grid.innerHTML = PRINCIPLES.map((p) => {
    const selected = state.selectedPrinciples.has(p.code) ? 'is-selected' : '';
    return `
      <button type="button" class="principle-btn ${selected}" data-p="${p.code}" style="--p-color:${p.color};">
        <span class="principle-code">${p.code}</span>
        <span>${p.label}</span>
      </button>
    `;
  }).join('');

  grid.querySelectorAll('.principle-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const code = btn.dataset.p;
      if (state.selectedPrinciples.has(code)) state.selectedPrinciples.delete(code);
      else state.selectedPrinciples.add(code);
      renderPrincipleGrid();
    });
  });
}

function buildReviewPrompt(submission) {
  const pendingCount = state.submissions.filter((s) => !state.reviews[s.id]).length;
  if (pendingCount > 1) {
    return `我刚提交了 [${submission.cardCode}] ${submission.cardTitle}（目前共 ${pendingCount} 份待评分），帮我读一下 data/PENDING_REVIEW.md 给我评分并写回 reviews.json 吧！`;
  }
  return `我刚提交了 [${submission.cardCode}] ${submission.cardTitle} 的设计师之眼训练，帮我读一下评分并写回网站吧！`;
}

function fillSubmittedBanner(submission) {
  $('copyPromptText').textContent = buildReviewPrompt(submission);
  const nextBtn = $('afterSubmitNextBtn');
  const nextSprintId = state.sprintIds.find((id) => !state.sprintCompletedIds.has(id) && id !== submission.cardId);
  if (nextSprintId) {
    const idx = state.sprintIds.indexOf(nextSprintId);
    nextBtn.textContent = `三连抽下一张 (${idx + 1}/${state.sprintIds.length}) →`;
    nextBtn.dataset.nextCardId = nextSprintId;
  } else {
    nextBtn.textContent = '再抽下一张';
    delete nextBtn.dataset.nextCardId;
  }
}

async function handleCritiqueSubmit(e) {
  e.preventDefault();
  const card = getCardById(state.activeCardId);
  if (!card) return;

  const diagnosis = $('diagnosisInput').value.trim();
  const redesignPlan = $('redesignInput').value.trim();
  const firstFocus = $('firstFocusInput').value.trim();
  const principles = [...state.selectedPrinciples];

  if (!diagnosis && !redesignPlan && state.pins.length === 0 && principles.length === 0) {
    showToast('请至少勾选原则、打一个红点，或写一句你的观察');
    return;
  }

  const submitBtn = $('submitCritiqueBtn');
  submitBtn.disabled = true;

  try {
    let res;
    if (state.editingSubmissionId) {
      res = await fetch(`/api/submissions/${encodeURIComponent(state.editingSubmissionId)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visualStops: state.visualStops,
          firstFocus,
          principles,
          pins: state.pins,
          diagnosis,
          redesignPlan,
        }),
      });
    } else {
      res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cardId: card.id,
          cardCode: card.code,
          cardTitle: card.title,
          cardType: card.type,
          category: card.category,
          categoryLabel: card.categoryLabel,
          difficulty: card.difficulty,
          cardContext: `${card.subtitle || ''} ｜ 任务：${card.prompt}`,
          visualStops: state.visualStops,
          firstFocus,
          principles,
          pins: state.pins,
          diagnosis,
          redesignPlan,
          durationSec: state.elapsedSec,
          usedSquint: state.usedSquint,
          usedGuides: state.usedGuides,
          usedHint: state.usedHint,
          rubricSnapshot: card.rubric || null,
        }),
      });
    }

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || '保存失败');

    stopTimer();
    const saved = data.submission;
    if (state.sprintIds.includes(card.id)) {
      state.sprintCompletedIds.add(card.id);
    }

    await fetchState(true);
    state.editingSubmissionId = null;
    state.viewingSubmissionId = saved.id;
    state.pinMode = false;
    state.compareUnlocked = card.type === 'builtin';

    $('critiqueForm').hidden = true;
    $('submittedPanel').hidden = false;
    $('inlineReviewPanel').hidden = true;
    fillSubmittedBanner(saved);
    syncToolkitUI();
    renderCompareUI();
    renderPinsLayer();

    showToast(card.type === 'builtin' ? '已保存！参考重排稿已解锁' : '已保存，等你叫我评分！');
  } catch (err) {
    showToast(`提交失败：${err.message}`);
  } finally {
    submitBtn.disabled = false;
  }
}

function renderReviewCardHtml(sub, rev) {
  const rank = rev.rank || (rev.score >= 90 ? 'S' : rev.score >= 80 ? 'A' : rev.score >= 65 ? 'B' : 'C');
  const dims = rev.dimensions || {};
  const dimHtml = DIM_META.map((d) => {
    const val = Number(dims[d.key] ?? 0);
    const pct = Math.max(0, Math.min(100, (val / 20) * 100));
    return `
      <div class="dim-cell">
        <div class="dim-name">${d.label}</div>
        <div class="dim-val">${val}<span style="font-size:10px;color:#78716c;font-weight:400;">/20</span></div>
        <div class="dim-bar"><i style="width:${pct}%"></i></div>
      </div>
    `;
  }).join('');

  const strengths = Array.isArray(rev.strengths) ? rev.strengths : [];
  const missed = Array.isArray(rev.missed) ? rev.missed : [];
  const aiPins = Array.isArray(rev.aiPins) ? rev.aiPins : [];

  return `
    <div class="review-box">
      <div class="review-top">
        <div class="review-score-group">
          <span class="review-score">${escapeHtml(rev.score)}</span>
          <span class="review-score-total">/ 100 分</span>
        </div>
        <div style="display:flex;align-items:center;gap:10px;">
          <span class="history-item-time">评分于 ${escapeHtml(formatDateTime(rev.reviewedAt))}</span>
          <span class="rank-stamp rank-${escapeHtml(rank)}">${escapeHtml(rank)}</span>
        </div>
      </div>

      ${rev.verdict ? `<p class="review-verdict">${escapeHtml(rev.verdict)}</p>` : ''}

      <div class="dim-grid">${dimHtml}</div>

      <div class="review-lists">
        <div class="review-list is-good">
          <h5>✓ 看准了什么</h5>
          <ul>${strengths.length ? strengths.map((s) => `<li>${escapeHtml(s)}</li>`).join('') : '<li>—</li>'}</ul>
        </div>
        <div class="review-list is-miss">
          <h5>△ 漏掉或可深挖</h5>
          <ul>${missed.length ? missed.map((m) => `<li>${escapeHtml(m)}</li>`).join('') : '<li>基本全部命中！</li>'}</ul>
        </div>
      </div>

      ${aiPins.length ? `
        <div class="answer-pins">
          <div class="answer-sublabel" style="color:#1d4ed8;">AI 蓝笔补充标注（对照原稿）</div>
          ${aiPins.map((p, i) => `
            <div class="answer-pin-line">
              <span class="ai-pin-badge">A${i + 1}</span>
              <span>${escapeHtml(p.note || '')}</span>
            </div>
          `).join('')}
        </div>
      ` : ''}

      ${rev.tip ? `<div class="review-tip"><strong>下次练习建议：</strong>${escapeHtml(rev.tip)}</div>` : ''}
    </div>
  `;
}

function renderStudioReviewPanel() {
  const panel = $('inlineReviewPanel');
  const sub = state.submissions.find((s) => s.id === state.viewingSubmissionId);
  const rev = sub ? state.reviews[sub.id] : null;
  if (!sub || !rev) {
    panel.hidden = true;
    return;
  }

  panel.hidden = false;
  $('submittedPanel').hidden = true;
  const pLabels = (sub.principles || []).map((c) => getPrincipleMeta(c).label).join('、') || '未选';

  panel.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:14px;">
      ${renderReviewCardHtml(sub, rev)}
      <div class="notebook" style="gap:14px;padding:18px;">
        <div class="notebook-head" style="padding-bottom:8px;">
          <div>
            <div class="eyebrow">YOUR SUBMISSION</div>
            <h3 class="notebook-title" style="font-size:15px;">你当时的作答</h3>
          </div>
          <span class="history-item-time">${escapeHtml(formatDateTime(sub.submittedAt))}</span>
        </div>
        <div class="answer-kv">
          <span><strong>停顿：</strong>${escapeHtml(sub.visualStops || '未填')}</span>
          <span><strong>落点：</strong>${escapeHtml(sub.firstFocus || '未填')}</span>
          <span><strong>原则：</strong>${escapeHtml(pLabels)}</span>
        </div>
        ${sub.pins?.length ? `
          <div class="answer-pins">
            <div class="answer-sublabel">你的红笔打点</div>
            ${sub.pins.map((p, i) => `<div class="answer-pin-line"><span class="pin-num-badge" style="width:17px;height:17px;font-size:9.5px;">${i + 1}</span><span>${escapeHtml(p.note || '（未写说明）')}</span></div>`).join('')}
          </div>
        ` : ''}
        ${sub.diagnosis ? `<div><div class="answer-sublabel">问题诊断</div><div class="answer-text-box">${escapeHtml(sub.diagnosis)}</div></div>` : ''}
        ${sub.redesignPlan ? `<div><div class="answer-sublabel">改稿方案</div><div class="answer-text-box">${escapeHtml(sub.redesignPlan)}</div></div>` : ''}
        <div style="display:flex;gap:8px;padding-top:4px;">
          <button type="button" class="btn btn-primary btn-sm" id="retryCardBtn">重新挑战这张卡</button>
          <button type="button" class="btn btn-outline btn-sm" id="reviewNextRandomBtn">抽下一张</button>
        </div>
      </div>
    </div>
  `;

  $('retryCardBtn').addEventListener('click', () => openCardInStudio(sub.cardId));
  $('reviewNextRandomBtn').addEventListener('click', () => {
    const next = pickRandomCard(sub.cardId);
    if (next) openCardInStudio(next.id);
  });
}

// ==================== VIEW 3: HISTORY & REVIEWS ====================
function renderHistoryView() {
  const all = state.submissions;
  const pending = all.filter((s) => !state.reviews[s.id]);
  const reviewed = all.filter((s) => Boolean(state.reviews[s.id]));

  $('tabCountAll').textContent = String(all.length);
  $('tabCountPending').textContent = String(pending.length);
  $('tabCountReviewed').textContent = String(reviewed.length);

  document.querySelectorAll('.history-tab').forEach((t) => {
    t.classList.toggle('is-active', t.dataset.tab === state.historyTab);
  });

  renderRadarChart(reviewed);
  renderCategoryBars();

  const listData = state.historyTab === 'pending'
    ? pending
    : state.historyTab === 'reviewed'
      ? reviewed
      : all;

  const listEl = $('historyList');
  if (listData.length === 0) {
    const msg = state.historyTab === 'pending'
      ? '所有提交都已评分，再去抽一张新卡吧！'
      : state.historyTab === 'reviewed'
        ? '还没有已评分记录。提交作答后，在聊天里告诉我「帮我评分」即可。'
        : '还没有任何训练记录，去抽卡台抽第一张卡试试吧！';
    listEl.innerHTML = `
      <div class="empty-state">
        <h4>暂无记录</h4>
        <p>${msg}</p>
        <button type="button" class="btn btn-primary btn-sm" id="emptyGoDeckBtn" style="margin-top:8px;">去抽卡台</button>
      </div>
    `;
    $('emptyGoDeckBtn')?.addEventListener('click', () => switchView('deck'));
    return;
  }

  listEl.innerHTML = listData.map((sub) => {
    const card = getCardById(sub.cardId);
    const rev = state.reviews[sub.id];
    const pLabels = (sub.principles || []).map((c) => getPrincipleMeta(c).label).join('、') || '未选';
    const userPins = Array.isArray(sub.pins) ? sub.pins : [];
    const aiPins = Array.isArray(rev?.aiPins) ? rev.aiPins : [];

    const pinsOverlayHtml = `
      <div class="pins-layer">
        ${userPins.map((p, i) => `<span class="pin-marker is-sm" style="left:${p.x}%;top:${p.y}%;" title="#${i + 1} ${escapeHtml(p.note || '')}">${i + 1}</span>`).join('')}
        ${aiPins.map((p, i) => `<span class="pin-marker is-ai is-sm" style="left:${p.x}%;top:${p.y}%;" title="A${i + 1} ${escapeHtml(p.note || '')}">A${i + 1}</span>`).join('')}
      </div>
    `;

    let previewHtml = '<div style="padding:28px;text-align:center;color:#78716c;font-size:12px;">原卡片已删除</div>';
    if (card?.type === 'custom' && card.imageUrl) {
      previewHtml = `
        <div class="history-preview-stage">
          <img class="custom-specimen-img" src="${escapeHtml(card.imageUrl)}" alt="${escapeHtml(sub.cardTitle)}">
          ${pinsOverlayHtml}
        </div>
      `;
    } else if (card?.beforeHtml) {
      const nw = NATURAL_WIDTHS[card.frameClass] || 500;
      previewHtml = `
        <div class="history-preview-stage" data-scale-stage data-natural-width="${nw}">
          <div class="history-preview-scale" style="width:${nw}px;">${card.beforeHtml}</div>
          ${pinsOverlayHtml}
        </div>
      `;
    }

    const statusBadge = rev
      ? `<span class="status-tag is-done-quiet">已评分</span>`
      : `<span class="status-tag is-pending">待 AI 评分</span>`;

    return `
      <article class="history-item">
        <div class="history-item-head">
          <div class="history-item-title-row">
            <span class="card-code-pill">${escapeHtml(sub.cardCode)}</span>
            <span class="cat-stamp" data-cat="${escapeHtml(sub.category)}">${escapeHtml(sub.categoryLabel || getCategoryMeta(sub.category).label)}</span>
            <h3 class="history-item-title">${escapeHtml(sub.cardTitle)}</h3>
            ${statusBadge}
          </div>
          <span class="history-item-time">提交于 ${escapeHtml(formatDateTime(sub.submittedAt))}${sub.durationSec ? ` · 用时 ${formatDuration(sub.durationSec)}` : ''}</span>
        </div>

        <div class="history-item-body">
          <div class="history-preview-box">
            ${previewHtml}
            ${(userPins.length || aiPins.length) ? `
              <div class="pin-legend">
                ${userPins.length ? `<span><i class="legend-dot legend-red"></i>你的标注 (${userPins.length})</span>` : ''}
                ${aiPins.length ? `<span><i class="legend-dot legend-blue"></i>AI 批注 (${aiPins.length})</span>` : ''}
              </div>
            ` : ''}
          </div>

          <div class="history-detail-col">
            ${rev ? renderReviewCardHtml(sub, rev) : ''}

            <div class="answer-block ${rev ? 'has-review-above' : ''}">
              ${rev ? '<div class="answer-section-heading">你的作答</div>' : ''}
              <div class="answer-kv">
                <span><strong>视线停顿：</strong>${escapeHtml(sub.visualStops || '未填')}</span>
                <span><strong>第一眼落点：</strong>${escapeHtml(sub.firstFocus || '未填')}</span>
                <span><strong>勾选原则：</strong>${escapeHtml(pLabels)}</span>
              </div>

              ${userPins.length ? `
                <div class="answer-pins">
                  <div class="answer-sublabel">红笔标注点</div>
                  ${userPins.map((p, i) => `
                    <div class="answer-pin-line">
                      <span class="pin-num-badge" style="width:18px;height:18px;font-size:10px;">${i + 1}</span>
                      <span>${escapeHtml(p.note || '（仅打点）')}</span>
                      <span class="pin-coord">(${Math.round(p.x)}%, ${Math.round(p.y)}%)</span>
                    </div>
                  `).join('')}
                </div>
              ` : ''}

              ${sub.diagnosis ? `<div><div class="answer-sublabel">问题诊断</div><div class="answer-text-box">${escapeHtml(sub.diagnosis)}</div></div>` : ''}
              ${sub.redesignPlan ? `<div><div class="answer-sublabel">改稿方案</div><div class="answer-text-box">${escapeHtml(sub.redesignPlan)}</div></div>` : ''}
            </div>

            <div class="history-item-actions">
              ${card ? `<button type="button" class="btn btn-outline btn-sm" data-open-sub="${escapeHtml(sub.id)}" data-open-sub-card="${escapeHtml(sub.cardId)}">在观察室查看${card.type === 'builtin' ? ' / 前后对照' : ''}</button>` : ''}
              ${(!rev && card) ? `<button type="button" class="btn btn-ghost btn-sm" data-edit-sub="${escapeHtml(sub.id)}" data-edit-sub-card="${escapeHtml(sub.cardId)}">编辑作答</button>` : ''}
              ${!rev ? `<button type="button" class="btn btn-ghost btn-sm" data-copy-sub="${escapeHtml(sub.id)}">复制评分口令</button>` : ''}
              <button type="button" class="btn btn-ghost btn-sm" style="color:#be123c;margin-left:auto;" data-del-sub="${escapeHtml(sub.id)}">删除</button>
            </div>
          </div>
        </div>
      </article>
    `;
  }).join('');

  listEl.querySelectorAll('[data-open-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openCardInStudio(btn.dataset.openSubCard, { viewSubmissionId: btn.dataset.openSub });
    });
  });

  listEl.querySelectorAll('[data-edit-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openCardInStudio(btn.dataset.editSubCard, { editSubmissionId: btn.dataset.editSub });
    });
  });

  listEl.querySelectorAll('[data-copy-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sub = state.submissions.find((s) => s.id === btn.dataset.copySub);
      if (sub) copyText(buildReviewPrompt(sub));
    });
  });

  listEl.querySelectorAll('[data-del-sub]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!confirm('确定删除这条训练记录吗？')) return;
      try {
        const res = await fetch(`/api/submissions/${encodeURIComponent(btn.dataset.delSub)}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('删除失败');
        showToast('已删除记录');
        await fetchState(true);
      } catch (err) {
        showToast(err.message);
      }
    });
  });

  requestAnimationFrame(applyHistoryScales);
}

function applyHistoryScales() {
  document.querySelectorAll('[data-scale-stage]').forEach((stage) => {
    const nw = Number(stage.dataset.naturalWidth) || 500;
    const inner = stage.querySelector('.history-preview-scale');
    if (!inner) return;
    const avail = stage.clientWidth;
    if (!avail) return;
    const scale = Math.min(1, avail / nw);
    inner.style.transform = `scale(${scale})`;
    const naturalH = inner.scrollHeight || inner.offsetHeight;
    stage.style.height = `${Math.ceil(naturalH * scale)}px`;
  });
}

function renderRadarChart(reviewedSubs) {
  const wrap = $('radarWrap');
  const cx = 160;
  const cy = 118;
  const maxR = 70;
  const count = DIM_META.length;

  const avgValues = DIM_META.map((d) => {
    const vals = reviewedSubs
      .map((s) => Number(state.reviews[s.id]?.dimensions?.[d.key]))
      .filter((n) => Number.isFinite(n));
    return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
  });

  const hasData = reviewedSubs.length > 0 && avgValues.some((v) => v > 0);

  const pt = (idx, ratio) => {
    const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / count;
    return [cx + Math.cos(angle) * maxR * ratio, cy + Math.sin(angle) * maxR * ratio];
  };

  const rings = [0.25, 0.5, 0.75, 1].map((r) => {
    const pts = DIM_META.map((_, i) => pt(i, r).join(',')).join(' ');
    return `<polygon points="${pts}" fill="none" stroke="#e4dfd5" stroke-width="1"/>`;
  }).join('');

  const axes = DIM_META.map((_, i) => {
    const [x, y] = pt(i, 1);
    return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#e4dfd5" stroke-width="1"/>`;
  }).join('');

  const labels = DIM_META.map((d, i) => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / count;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const ratio = Math.abs(cos) > 0.7 ? 1.18 : 1.26;
    const x = cx + cos * maxR * ratio;
    const y = cy + sin * maxR * ratio;
    const anchor = cos > 0.35 ? 'start' : cos < -0.35 ? 'end' : 'middle';
    const valNum = avgValues[i];
    const valStr = hasData ? ` ${Number.isInteger(valNum) ? valNum : valNum.toFixed(1)}` : '';
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}" dominant-baseline="middle" font-size="10.5" fill="#3a3632" font-weight="600">${d.label}${valStr ? `<tspan fill="#1d4ed8" font-family="ui-monospace,monospace">${valStr}</tspan>` : ''}</text>`;
  }).join('');

  const dataPoly = hasData
    ? `<polygon points="${avgValues.map((v, i) => pt(i, Math.min(1, v / 20)).join(',')).join(' ')}" fill="rgba(29,78,216,0.16)" stroke="#1d4ed8" stroke-width="2"/>
       ${avgValues.map((v, i) => {
         const [x, y] = pt(i, Math.min(1, v / 20));
         return `<circle cx="${x}" cy="${y}" r="3.2" fill="#1d4ed8"/>`;
       }).join('')}`
    : `<text x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="middle" font-size="11" fill="#57534e">待首次评分后生成</text>`;

  wrap.innerHTML = `
    <svg viewBox="0 0 320 232" width="320" height="232" aria-label="五维能力雷达图">
      ${rings}
      ${axes}
      ${dataPoly}
      ${labels}
    </svg>
  `;
}

function renderCategoryBars() {
  const allCards = getAllCards();
  const colors = {
    proximity: '#b45309',
    alignment: '#1d4ed8',
    repetition: '#0f766e',
    contrast: '#be123c',
    ai: '#334155',
    mixed: '#6d28d9',
  };

  const cats = CATEGORIES.filter((c) => c.id !== 'all');
  $('categoryBars').innerHTML = cats.map((cat) => {
    const total = allCards.filter((c) => c.category === cat.id).length;
    const practicedIds = new Set(
      state.submissions.filter((s) => s.category === cat.id).map((s) => s.cardId)
    );
    const scores = state.submissions
      .filter((s) => s.category === cat.id && state.reviews[s.id])
      .map((s) => Number(state.reviews[s.id].score))
      .filter((n) => Number.isFinite(n));
    const avg = scores.length ? ` · 均分 ${(scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(0)}` : '';
    const pct = total ? Math.round((practicedIds.size / total) * 100) : 0;

    return `
      <div class="cbar-item">
        <div class="cbar-top">
          <strong>${escapeHtml(cat.label)}</strong>
          <span class="cbar-meta">${practicedIds.size}/${total}${avg}</span>
        </div>
        <div class="cbar-track">
          <div class="cbar-fill" style="width:${pct}%;background:${colors[cat.id] || '#1c1917'};"></div>
        </div>
      </div>
    `;
  }).join('');
}

// ==================== CUSTOM CARD UPLOAD ====================
function openUploadModal() {
  state.uploadDataUrl = '';
  $('uploadForm').reset();
  $('uploadPreviewImg').hidden = true;
  $('dropzoneEmpty').hidden = false;
  $('uploadModal').hidden = false;
}

function closeUploadModal() {
  $('uploadModal').hidden = true;
}

function readImageFile(file) {
  if (!file || !file.type.startsWith('image/')) {
    showToast('请选择 PNG / JPG / WebP / GIF 图片');
    return;
  }
  if (file.size > 10 * 1024 * 1024) {
    showToast('图片不能超过 10MB');
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    state.uploadDataUrl = String(reader.result || '');
    const img = $('uploadPreviewImg');
    img.src = state.uploadDataUrl;
    img.hidden = false;
    $('dropzoneEmpty').hidden = true;
    if (!$('customTitleInput').value.trim()) {
      const base = file.name.replace(/\.[^.]+$/, '').slice(0, 40);
      if (base && base !== 'image') $('customTitleInput').value = base;
    }
  };
  reader.readAsDataURL(file);
}

// ==================== EVENT WIRING ====================
function wireEvents() {
  $('brandHomeBtn').addEventListener('click', () => switchView('deck'));
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  $('syncBtn').addEventListener('click', () => fetchState(false));

  // Auto-sync when user switches back to tab after asking AI in chat
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      fetchState(true);
    }
  });

  // Deck controls
  $('drawOneBtn').addEventListener('click', () => triggerSingleDraw(false));
  $('cardFan').addEventListener('click', () => triggerSingleDraw(false));
  $('cardFan').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerSingleDraw(false);
    }
  });
  $('drawSprintBtn').addEventListener('click', () => triggerSprintDraw());

  // Delegated click & keyboard handling for catalog cards (iOS Safari safe)
  $('catalogGrid').addEventListener('click', async (e) => {
    const targetEl = e.target instanceof Element ? e.target : e.target?.parentElement;
    if (!targetEl) return;
    const delBtn = targetEl.closest('[data-del-custom]');
    if (delBtn) {
      e.stopPropagation();
      if (!confirm('确定删除这张自定义截图卡片吗？（本地上传图片也会一并删除）')) return;
      try {
        const res = await fetch(`/api/custom-cards/${encodeURIComponent(delBtn.dataset.delCustom)}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('删除失败');
        showToast('已删除自定义卡片');
        await fetchState(true);
      } catch (err) {
        showToast(err.message);
      }
      return;
    }
    const cardTrigger = targetEl.closest('[data-open-card]');
    if (cardTrigger) {
      openCardFromCatalog(cardTrigger.dataset.openCard);
    }
  });

  $('catalogGrid').addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const targetEl = e.target instanceof Element ? e.target : e.target?.parentElement;
    if (!targetEl || targetEl.closest('button')) return;
    const cardEl = targetEl.closest('article[data-open-card]');
    if (cardEl) {
      e.preventDefault();
      openCardFromCatalog(cardEl.dataset.openCard);
    }
  });

  $('unpracticedOnlyToggle').addEventListener('change', (e) => {
    state.unpracticedOnly = e.target.checked;
    renderDeckView();
  });
  $('difficultyFilter').addEventListener('change', (e) => {
    state.difficulty = e.target.value;
    renderDeckView();
  });

  // Studio header
  $('backToDeckBtn').addEventListener('click', () => switchView('deck'));
  const redrawInStudio = () => {
    const next = pickRandomCard(state.activeCardId);
    if (next) openCardInStudio(next.id);
  };
  $('studioRedrawBtn').addEventListener('click', redrawInStudio);
  $('studioRedrawBtnMobile').addEventListener('click', redrawInStudio);

  // Hint toggle
  $('toggleHintBtn').addEventListener('click', () => {
    const drawer = $('hintDrawer');
    drawer.hidden = !drawer.hidden;
    if (!drawer.hidden) {
      state.usedHint = true;
      $('toggleHintBtn').textContent = '收起提示';
    } else {
      $('toggleHintBtn').textContent = '看一点提示';
    }
  });

  // Toolkit
  $('toolPinBtn').addEventListener('click', () => {
    if ($('critiqueForm').hidden) {
      const isReviewed = Boolean(state.viewingSubmissionId && state.reviews[state.viewingSubmissionId]);
      showToast(isReviewed
        ? '已评分记录为只读，点击「重新挑战这张卡」可再练一次'
        : '查看模式下无法新增打点，点击「修改这份作答」即可编辑');
      return;
    }
    state.pinMode = !state.pinMode;
    syncToolkitUI();
  });

  $('togglePinsVisBtn').addEventListener('click', () => {
    state.pinsVisible = !state.pinsVisible;
    syncToolkitUI();
  });

  $('toolSquintBtn').addEventListener('click', () => {
    state.squintOn = !state.squintOn;
    if (state.squintOn) state.usedSquint = true;
    syncToolkitUI();
  });

  $('squintSlider').addEventListener('input', (e) => {
    state.squintBlur = Number(e.target.value);
    syncToolkitUI();
  });

  $('squintGrayCheck').addEventListener('change', (e) => {
    state.squintGray = e.target.checked;
    syncToolkitUI();
  });

  $('toolGridBtn').addEventListener('click', () => {
    state.gridOn = !state.gridOn;
    if (state.gridOn) state.usedGuides = true;
    syncToolkitUI();
  });

  $('addVGuideBtn').addEventListener('click', () => addGuide('v'));
  $('addHGuideBtn').addEventListener('click', () => addGuide('h'));
  $('clearGuidesBtn').addEventListener('click', () => {
    state.guides = [];
    syncToolkitUI();
    renderGuidesLayer();
  });

  // Click specimen to drop a red pin
  $('specimenWrap').addEventListener('click', (e) => {
    if (state.suppressNextCanvasClick) return;
    if (!state.pinMode || $('critiqueForm').hidden) return;
    if (e.target.closest('.pin-marker') || e.target.closest('.guide-line')) return;
    const rect = $('specimenVisual').getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    if (x < 0 || x > 100 || y < 0 || y > 100) return;
    addPinAt(x, y);
  });

  // Compare tabs
  document.querySelectorAll('.compare-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      state.compareMode = tab.dataset.mode;
      renderCompareUI();
      syncToolkitUI();
    });
  });

  // Stop count pills
  document.querySelectorAll('#stopPills .stop-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.visualStops = state.visualStops === btn.dataset.val ? '' : btn.dataset.val;
      renderStopPillsUI();
    });
  });

  $('clearPinsBtn').addEventListener('click', () => {
    state.pins = [];
    state.activePinId = null;
    syncToolkitUI();
    renderPinsLayer();
    renderPinNotesList();
  });

  $('critiqueForm').addEventListener('submit', handleCritiqueSubmit);

  // Post-submit buttons
  $('copyPromptBtn').addEventListener('click', () => {
    copyText($('copyPromptText').textContent, '已复制，去聊天窗口粘贴发送即可！');
  });
  $('afterSubmitNextBtn').addEventListener('click', () => {
    const nextSprintId = $('afterSubmitNextBtn').dataset.nextCardId;
    if (nextSprintId) {
      openCardInStudio(nextSprintId);
      return;
    }
    const next = pickRandomCard(state.activeCardId);
    if (next) openCardInStudio(next.id);
  });
  $('afterSubmitEditBtn').addEventListener('click', () => {
    if (state.viewingSubmissionId) {
      openCardInStudio(state.activeCardId, { editSubmissionId: state.viewingSubmissionId });
    }
  });
  $('afterSubmitHistoryBtn').addEventListener('click', () => switchView('history'));

  // History tabs & batch copy
  document.querySelectorAll('.history-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      state.historyTab = tab.dataset.tab;
      renderHistoryView();
    });
  });

  $('copyBatchPromptBtn').addEventListener('click', () => {
    const pending = state.submissions.filter((s) => !state.reviews[s.id]);
    if (pending.length === 0) {
      showToast('目前没有待评分的记录');
      return;
    }
    const codes = pending.map((s) => s.cardCode).join('、');
    copyText(
      `我完成了 ${pending.length} 张设计师之眼训练卡（${codes}），请读取 data/PENDING_REVIEW.md 逐张给我评分，并把结果写回 data/reviews.json！`,
      '已复制批量评分口令！'
    );
  });

  // Upload modal
  $('openUploadBtn').addEventListener('click', openUploadModal);
  $('closeUploadBtn').addEventListener('click', closeUploadModal);
  $('cancelUploadBtn').addEventListener('click', closeUploadModal);
  $('uploadModal').addEventListener('click', (e) => {
    if (e.target === $('uploadModal')) closeUploadModal();
  });

  const dz = $('uploadDropzone');
  dz.addEventListener('click', () => $('uploadFileInput').click());
  $('uploadFileInput').addEventListener('change', (e) => {
    if (e.target.files?.[0]) readImageFile(e.target.files[0]);
  });
  dz.addEventListener('dragover', (e) => {
    e.preventDefault();
    dz.classList.add('is-dragover');
  });
  dz.addEventListener('dragleave', () => dz.classList.remove('is-dragover'));
  dz.addEventListener('drop', (e) => {
    e.preventDefault();
    dz.classList.remove('is-dragover');
    if (e.dataTransfer.files?.[0]) readImageFile(e.dataTransfer.files[0]);
  });

  document.addEventListener('paste', (e) => {
    if ($('uploadModal').hidden) return;
    const item = [...(e.clipboardData?.items || [])].find((i) => i.type.startsWith('image/'));
    if (item) readImageFile(item.getAsFile());
  });

  $('uploadForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!state.uploadDataUrl) {
      showToast('请先选择、拖入或粘贴一张截图');
      return;
    }
    const title = $('customTitleInput').value.trim();
    if (!title) {
      showToast('请填写卡片标题');
      return;
    }
    const saveBtn = $('saveUploadBtn');
    saveBtn.disabled = true;
    try {
      const res = await fetch('/api/custom-cards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          category: $('customCatSelect').value,
          subtitle: $('customSubInput').value.trim() || '日常捕获的设计样本',
          prompt: $('customPromptInput').value.trim() || undefined,
          imageDataUrl: state.uploadDataUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '创建失败');
      closeUploadModal();
      await fetchState(true);
      showToast('截图训练卡已创建！');
      openCardInStudio(data.card.id);
    } catch (err) {
      showToast(err.message);
    } finally {
      saveBtn.disabled = false;
    }
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('uploadModal').hidden) {
      closeUploadModal();
      return;
    }
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (state.view === 'studio') {
      if (e.key === 's' || e.key === 'S') {
        state.squintOn = !state.squintOn;
        if (state.squintOn) state.usedSquint = true;
        syncToolkitUI();
      } else if (e.key === 'g' || e.key === 'G') {
        state.gridOn = !state.gridOn;
        if (state.gridOn) state.usedGuides = true;
        syncToolkitUI();
      }
    }
  });

  window.addEventListener('resize', () => {
    if (state.view === 'history') applyHistoryScales();
    if (state.view === 'studio') {
      syncToolkitUI();
      renderCompareUI();
    }
  });
}

// ==================== INIT ====================
window.addEventListener('error', (ev) => {
  const msg = ev?.message || '页面脚本错误';
  try { showToast(`出错：${msg}（请下拉刷新）`); } catch {}
});
window.addEventListener('unhandledrejection', (ev) => {
  const msg = ev?.reason?.message || String(ev?.reason || '异步错误');
  try { showToast(`出错：${msg}`); } catch {}
});

wireEvents();
renderPrincipleGrid();
renderDeckView();
fetchState(true);
