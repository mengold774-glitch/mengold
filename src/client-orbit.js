import { t, getUi } from './i18n.js';
import { store } from './store.js';
import { sfx } from './audio.js';
import { initEarth } from './earth.js';
import { findClientOrbit, normalizeOrbitCode } from './clients/registry.js';

const ACTIVE_KEY = 'mengold.clientOrbit';
const BOARDS_KEY = 'mengold.clientBoards.v1';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmtN = (n) => Math.round(n).toLocaleString('ru-RU').replace(/,/g, ' ');
const fmtDur = (ms) => {
  if (ms < 60000) return `${Math.round(ms / 1000)} с`;
  const m = Math.round(ms / 60000);
  if (m < 60) return `${m} мин`;
  return `${Math.floor(m / 60)} ч ${String(m % 60).padStart(2, '0')}`;
};

export function loadActiveClientOrbit() {
  try {
    const code = localStorage.getItem(ACTIVE_KEY);
    return findClientOrbit(code);
  } catch {
    return null;
  }
}

export function saveActiveClientOrbit(code) {
  try {
    const norm = normalizeOrbitCode(code);
    if (norm) localStorage.setItem(ACTIVE_KEY, norm);
    else localStorage.removeItem(ACTIVE_KEY);
  } catch {}
}

function readBoards() {
  try {
    return JSON.parse(localStorage.getItem(BOARDS_KEY) || '{}') || {};
  } catch {
    return {};
  }
}

function writeBoards(boards) {
  try {
    localStorage.setItem(BOARDS_KEY, JSON.stringify(boards));
  } catch {}
}

export function getClientBoard(code) {
  const key = normalizeOrbitCode(code);
  const boards = readBoards();
  const rows = Array.isArray(boards[key]) ? boards[key] : [];
  const sorted = rows.slice().sort((a, b) => b.points - a.points || b.tests - a.tests);
  return { players: sorted.length, list: sorted };
}

export async function submitClientScore(code, { mode, count, correct, score, timeMs }) {
  const key = normalizeOrbitCode(code);
  const nick = (store.get().nick || '').trim();
  if (!key || !nick) return { gained: 0, rank: null };

  const gained = mode === 'round' ? Math.max(0, Math.round(score || 0)) : Math.max(0, Math.round((correct || 0) * 100));
  const boards = readBoards();
  const list = Array.isArray(boards[key]) ? boards[key].slice() : [];
  const idx = list.findIndex((r) => r.nick.toLowerCase() === nick.toLowerCase());

  if (idx >= 0) {
    const prev = list[idx];
    const totalQ = (prev.totalQ || 0) + (count || 0);
    const totalOk = (prev.totalOk || 0) + (correct || 0);
    list[idx] = {
      nick,
      points: (prev.points || 0) + gained,
      tests: (prev.tests || 0) + 1,
      timeMs: (prev.timeMs || 0) + Math.max(0, Math.round(timeMs || 0)),
      totalQ,
      totalOk,
      acc: totalQ ? Math.round((totalOk / totalQ) * 100) : 0,
    };
  } else {
    const totalQ = count || 0;
    const totalOk = correct || 0;
    list.push({
      nick,
      points: gained,
      tests: 1,
      timeMs: Math.max(0, Math.round(timeMs || 0)),
      totalQ,
      totalOk,
      acc: totalQ ? Math.round((totalOk / totalQ) * 100) : 0,
    });
  }

  boards[key] = list;
  writeBoards(boards);

  const ranked = list.slice().sort((a, b) => b.points - a.points || b.tests - a.tests);
  const rank = ranked.findIndex((r) => r.nick.toLowerCase() === nick.toLowerCase()) + 1;
  return { gained, rank: rank > 0 ? rank : null };
}

export function openClientOrbitMenu(root, { activeOrbit, onSelectOrbit, onExitOrbit, onOpenBoard, onExit }) {
  root.hidden = false;
  const ui = getUi();
  const orbitName = activeOrbit ? (ui === 'kk' ? activeOrbit.kk : activeOrbit.ru) : '';
  const orbitDesc = activeOrbit ? (ui === 'kk' ? activeOrbit.descKk : activeOrbit.descRu) : '';

  root.innerHTML = `
  <div class="lobby nick client-orbit-view">
    <button class="x" data-act="exit" aria-label="${t('back')}">←</button>
    <form class="lobby-card nick-card" id="orbitCodeForm" novalidate>
      <p class="eyebrow">MenGold · ${t('orbit_menu_eyebrow')}</p>
      <h1 class="pix big">${t('orbit_menu_title')}</h1>
      <p class="lead">${t('orbit_menu_lead')}</p>
      ${activeOrbit ? `
        <div class="client-orbit-active">
          <div>
            <span class="label">${t('orbit_active_label')}</span>
            <b class="pix">${esc(activeOrbit.code)} · ${esc(orbitName)}</b>
            <p class="hint">${esc(orbitDesc)}</p>
          </div>
          <div class="client-orbit-actions">
            <button class="ghost" type="button" data-act="board">${t('orbit_board_btn')}</button>
            <button class="ghost" type="button" data-act="copy">${t('orbit_copy_link')}</button>
            <button class="ghost" type="button" data-act="leave">${t('orbit_leave')}</button>
          </div>
        </div>
      ` : ''}
      <label class="field">
        <span class="label">${t('orbit_code_label')}</span>
        <input class="nick-in pix" id="orbitCodeIn" name="code" maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${t('orbit_code_ph')}" value="${esc(activeOrbit?.code || '')}" required>
      </label>
      <p class="nick-st hint" id="orbitCodeSt" aria-live="polite">${t('orbit_code_hint')}</p>
      <button class="cta" type="submit" id="orbitCodeGo">▶ ${t('orbit_open_btn')}</button>
    </form>
  </div>`;

  const inp = root.querySelector('#orbitCodeIn');
  const st = root.querySelector('#orbitCodeSt');
  const say = (txt, tone = '') => { st.textContent = txt; st.dataset.tone = tone; };

  root.querySelector('#orbitCodeForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const code = normalizeOrbitCode(inp.value);
    if (!code) { say(t('orbit_code_empty'), 'bad'); inp.focus(); return; }
    const orbit = findClientOrbit(code);
    if (!orbit) { say(t('orbit_code_not_found'), 'bad'); inp.select(); return; }
    sfx.power();
    onSelectOrbit(orbit);
  });

  root.onclick = async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.act === 'exit') { sfx.click(); onExit(); }
    else if (b.dataset.act === 'leave') { sfx.click(); onExitOrbit(); }
    else if (b.dataset.act === 'board') { sfx.click(); onOpenBoard(); }
    else if (b.dataset.act === 'copy' && activeOrbit) {
      sfx.click();
      const url = `${location.origin}${location.pathname}#orbit=${encodeURIComponent(activeOrbit.code)}`;
      try { await navigator.clipboard.writeText(url); say(t('orbit_link_copied'), 'ok'); }
      catch { say(url, 'ok'); }
    }
  };

  const key = (e) => { if (e.key === 'Escape') onExit(); };
  document.addEventListener('keydown', key);
  setTimeout(() => inp.focus({ preventScroll: true }), 60);
  return () => document.removeEventListener('keydown', key);
}

const SORTS = {
  points: (a, b) => b.points - a.points,
  tests: (a, b) => b.tests - a.tests || b.points - a.points,
  timeMs: (a, b) => b.timeMs - a.timeMs || b.points - a.points,
};

export function openClientBoard(root, orbit, { onExit, onNick }) {
  root.hidden = false;
  let sort = 'points';
  const ui = getUi();
  const orbitTitle = ui === 'kk' ? orbit.kk : orbit.ru;

  root.innerHTML = `
  <div class="board">
    <section class="board-earth" aria-hidden="true"><canvas id="earth"></canvas>
      <div class="be-word pix">${esc(orbit.code)}</div></section>
    <section class="board-panel">
      <div class="bp-head">
        <button class="x" data-act="exit" aria-label="${t('back')}">←</button>
        <div><p class="eyebrow">MenGold · ${esc(orbit.code)}</p><h1 class="pix bp-title">${esc(orbitTitle)} · ${t('board')}</h1></div>
      </div>
      <p class="lead bp-sub">${t('orbit_board_sub')}</p>
      <dl class="bp-stats" id="bpStats"></dl>
      <div class="bp-sort" role="group" aria-label="${t('sort_by')}"></div>
      <div class="bp-list" id="bpList"></div>
    </section>
  </div>`;

  const stopEarth = initEarth(root.querySelector('#earth'));
  const myNick = (store.get().nick || '').toLowerCase();

  function row(p, i, mine) {
    const r = i + 1;
    return `<li class="bp-row ${mine ? 'me' : ''} ${r <= 3 && sort === 'points' ? 'top top' + r : ''}">
      <span class="bp-rank pix">${r}</span>
      <span class="bp-nick"><b>${esc(p.nick)}</b>${mine ? `<small>${t('board_you')}</small>` : ''}<small class="bp-acc">${t('col_acc')} ${p.acc}%</small></span>
      <span class="bp-num c-tests ${sort === 'tests' ? 'on' : ''}" data-l="${t('col_tests')}">${fmtN(p.tests)}</span>
      <span class="bp-num c-time ${sort === 'timeMs' ? 'on' : ''}" data-l="${t('col_time')}">${fmtDur(p.timeMs)}</span>
      <span class="bp-num pts ${sort === 'points' ? 'on' : ''}" data-l="${t('col_points')}">${fmtN(p.points)}</span></li>`;
  }

  function draw() {
    const data = getClientBoard(orbit.code);
    const rows = data.list.slice().sort(SORTS[sort]);
    const idx = rows.findIndex((p) => p.nick.toLowerCase() === myNick);
    const pointsRanked = data.list.slice().sort(SORTS.points);
    const myRankIdx = pointsRanked.findIndex((p) => p.nick.toLowerCase() === myNick);

    root.querySelector('.bp-sort').innerHTML = `<span class="label">${t('sort_by')}</span>` +
      [['points', t('col_points')], ['tests', t('col_tests')], ['timeMs', t('col_time')]]
        .map(([k, l]) => `<button class="chip ${sort === k ? 'on' : ''}" data-sort="${k}" aria-pressed="${sort === k}">${l}</button>`).join('');

    root.querySelector('#bpStats').innerHTML = `
      <div><dt>${t('board_players')}</dt><dd>${fmtN(data.players)}</dd></div>
      <div><dt>${t('board_you')}</dt><dd><button class="mini nick-btn" data-act="nick" title="${t('nick_change')}">${esc(store.get().nick || '·')} ✎</button></dd></div>
      <div><dt>${t('board_rank')}</dt><dd>${myRankIdx >= 0 ? '#' + (myRankIdx + 1) : '·'}</dd></div>`;

    const list = root.querySelector('#bpList');
    if (!rows.length) {
      list.innerHTML = `<div class="bp-empty"><p>${t('board_empty')}</p></div>`;
      return;
    }
    const head = `<li class="bp-row bp-hrow" aria-hidden="true"><span>#</span><span>${t('col_nick')}</span><span class="bp-num ${sort === 'tests' ? 'on' : ''}">${t('col_tests')}</span><span class="bp-num ${sort === 'timeMs' ? 'on' : ''}">${t('col_time')}</span><span class="bp-num ${sort === 'points' ? 'on' : ''}">${t('col_points')}</span></li>`;
    list.innerHTML = `<ol class="bp-ol">${head}${rows.map((p, i) => row(p, i, i === idx)).join('')}</ol>`;
  }

  root.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.sort) { sort = b.dataset.sort; sfx.click(); draw(); }
    else if (b.dataset.act === 'exit') { sfx.click(); onExit(); }
    else if (b.dataset.act === 'nick') { sfx.click(); onNick(); }
  };

  const key = (e) => { if (e.key === 'Escape') onExit(); };
  document.addEventListener('keydown', key);
  draw();
  return () => { stopEarth(); document.removeEventListener('keydown', key); };
}
