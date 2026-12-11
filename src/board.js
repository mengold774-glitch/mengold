import { t } from './i18n.js';
import { badges } from './subscriptions.js';
import { store } from './store.js';
import { sfx } from './audio.js';
import { lb, NICK_RE } from './net.js';
import { initEarth } from './earth.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const fmtDur = (ms) => { if (ms < 60000) return `${Math.round(ms / 1000)} с`; const m = Math.round(ms / 60000); if (m < 60) return `${m} мин`; return `${Math.floor(m / 60)} ч ${String(m % 60).padStart(2, '0')}`; };
const fmtN = (n) => Math.round(n).toLocaleString('ru-RU').replace(/,/g, ' ');

// ===== Никнейм =====
export function openNick(root, { first, onDone, onExit, onRestore }) {
  const cur = store.get().nick || '';
  root.hidden = false;
  root.innerHTML = `
  <div class="lobby nick">
    ${first ? '' : `<button class="x" data-act="exit" aria-label="${t('back')}">←</button>`}
    <form class="lobby-card nick-card" novalidate>
      <img class="nick-logo" src="./logo.png" alt="" width="93" height="62">
      <p class="eyebrow">MenGold · ${t('board')}</p>
      <h1 class="pix big">${t('nick_title')}</h1>
      <p class="lead">${t('nick_lead')}</p>
      <label class="field"><span class="label">${t('col_nick')}</span>
        <input class="nick-in pix" id="nickIn" name="nick" maxlength="16" autocomplete="nickname" autocapitalize="off" spellcheck="false" placeholder="${t('nick_ph')}" value="${esc(cur)}" required>
      </label>
      <p class="nick-st hint" id="nickSt" aria-live="polite">${t('nick_rule')}</p>
      <button class="cta" type="submit" id="nickGo">▶ ${t('nick_go')}</button>
      <button class="mini" type="button" data-act="restore">${store.get().lang==='kk'?'Кодпен қалпына келтіру':'Восстановить по коду'}</button>
    </form>
  </div>`;
  const inp = root.querySelector('#nickIn'), st = root.querySelector('#nickSt'), go = root.querySelector('#nickGo');
  let seq = 0, timer;
  const say = (txt, tone) => { st.textContent = txt; st.dataset.tone = tone || ''; };
  const norm = () => inp.value.trim().replace(/\s+/g, ' ');
  inp.addEventListener('input', () => {
    clearTimeout(timer); const v = norm(); const my = ++seq;
    if (!v) return say(t('nick_rule'));
    if (!NICK_RE.test(v)) return say(t('nick_invalid'), 'bad');
    if (v.toLowerCase() === (store.get().nick || '').toLowerCase() && store.get().nickOk) return say(t('nick_free'), 'ok');
    say(t('nick_checking'));
    timer = setTimeout(async () => { try { const free = await lb.nickFree(v); if (my === seq) say(free ? t('nick_free') : t('nick_taken'), free ? 'ok' : 'bad'); } catch { if (my === seq) say(t('nick_rule')); } }, 350);
  });
  root.querySelector('form').addEventListener('submit', async (e) => {
    e.preventDefault(); const v = norm();
    if (!NICK_RE.test(v)) { say(t('nick_invalid'), 'bad'); inp.focus(); return; }
    go.disabled = true; say(t('nick_checking'));
    try { await lb.claim(v); store.set({ nick: v, nickOk: true }); sfx.power(); onDone(); }
    catch (err) {
      go.disabled = false;
      if (err.code === 'nick_taken') { say(t('nick_taken'), 'bad'); inp.select(); }
      else if (err.code === 'nick_invalid') say(t('nick_invalid'), 'bad');
      else { store.set({ nick: v, nickOk: false }); say(t('nick_offline'), 'warn'); setTimeout(onDone, 1400); }
    }
  });
  root.onclick = (e) => { if(e.target.closest('[data-act=restore]')) {onRestore?.();return;} if (e.target.closest('[data-act=exit]')) { sfx.click(); onExit?.(); } };
  const key = (e) => { if (e.key === 'Escape' && !first) onExit?.(); };
  document.addEventListener('keydown', key);
  setTimeout(() => inp.focus({ preventScroll: true }), 60);
  return () => document.removeEventListener('keydown', key);
}

// Если никнейм сохранён офлайн, дорегистрировать перед отправкой результата
export async function ensureClaimed() {
  const s = store.get(); if (!s.nick) throw Object.assign(new Error('no nick'), { code: 'no_player' });
  if (s.nickOk) return;
  await lb.claim(s.nick); store.set({ nickOk: true });
}
export async function submitResult(r) {
  await ensureClaimed();
  try { return await lb.submit(r); }
  catch (e) { if (e.code === 'no_player') { store.set({ nickOk: false }); await ensureClaimed(); return lb.submit(r); } throw e; }
}

// ===== Лидерборд =====
const SORTS = { points: (a, b) => b.points - a.points, tests: (a, b) => b.tests - a.tests || b.points - a.points, timeMs: (a, b) => b.timeMs - a.timeMs || b.points - a.points };
export function openBoard(root, { onExit, onNick }) {
  root.hidden = false;
  let sort = 'points', data = null, me = null, err = false, dead = false;
  root.innerHTML = `
  <div class="board">
    <section class="board-earth" aria-hidden="true"><canvas id="earth"></canvas>
      <div class="be-word pix">WORLD</div></section>
    <section class="board-panel">
      <div class="bp-head">
        <button class="x" data-act="exit" aria-label="${t('back')}">←</button>
        <div><p class="eyebrow">MenGold · ${t('board')}</p><h1 class="pix bp-title">${t('board_title')}</h1></div>
      </div>
      <p class="lead bp-sub">${t('board_sub')}</p>
      <dl class="bp-stats" id="bpStats"></dl>
      <div class="bp-sort" role="group" aria-label="${t('sort_by')}"></div>
      <div class="bp-list" id="bpList"><div class="bp-skel"></div><div class="bp-skel"></div><div class="bp-skel"></div><div class="bp-skel"></div></div>
    </section>
  </div>`;
  const stopEarth = initEarth(root.querySelector('#earth'));
  const myNick = (store.get().nick || '').toLowerCase();
  function row(p, i, mine) {
    const r = i + 1;
    return `<li class="bp-row ${mine ? 'me' : ''} ${r <= 3 && sort === 'points' ? 'top top' + r : ''}">
      <span class="bp-rank pix">${r}</span>
      <span class="bp-nick"><b>${esc(p.nick)}</b>${badges(p)}${mine ? `<small>${t('board_you')}</small>` : ''}<small class="bp-acc">${t('col_acc')} ${p.acc}%</small></span>
      <span class="bp-num c-tests ${sort === 'tests' ? 'on' : ''}" data-l="${t('col_tests')}">${fmtN(p.tests)}</span>
      <span class="bp-num c-time ${sort === 'timeMs' ? 'on' : ''}" data-l="${t('col_time')}">${fmtDur(p.timeMs)}</span>
      <span class="bp-num pts ${sort === 'points' ? 'on' : ''}" data-l="${t('col_points')}">${fmtN(p.points)}</span></li>`;
  }
  function draw() {
    root.querySelector('.bp-sort').innerHTML = `<span class="label">${t('sort_by')}</span>` + [['points', t('col_points')], ['tests', t('col_tests')], ['timeMs', t('col_time')]].map(([k, l]) => `<button class="chip ${sort === k ? 'on' : ''}" data-sort="${k}" aria-pressed="${sort === k}">${l}</button>`).join('');
    const list = root.querySelector('#bpList');
    if (err) { list.innerHTML = `<div class="bp-empty"><p>${t('board_err')}</p><button class="ghost" data-act="retry">${t('retry')}</button></div>`; return; }
    if (!data) return;
    root.querySelector('#bpStats').innerHTML = `
      <div><dt>${t('board_players')}</dt><dd>${fmtN(data.players)}</dd></div>
      <div><dt>${t('board_you')}</dt><dd><button class="mini nick-btn" data-act="nick" title="${t('nick_change')}">${esc(store.get().nick || '·')} ✎</button></dd></div>
      <div><dt>${t('board_rank')}</dt><dd>${me?.rank ? '#' + me.rank : '·'}</dd></div>`;
    if (!data.list.length) { list.innerHTML = `<div class="bp-empty"><p>${t('board_empty')}</p></div>`; return; }
    const rows = data.list.slice().sort(SORTS[sort]);
    const idx = rows.findIndex((p) => p.nick.toLowerCase() === myNick);
    const head = `<li class="bp-row bp-hrow" aria-hidden="true"><span>#</span><span>${t('col_nick')}</span><span class="bp-num ${sort === 'tests' ? 'on' : ''}">${t('col_tests')}</span><span class="bp-num ${sort === 'timeMs' ? 'on' : ''}">${t('col_time')}</span><span class="bp-num ${sort === 'points' ? 'on' : ''}">${t('col_points')}</span></li>`;
    let pin = '';
    if (idx < 0 && me && me.tests > 0 && sort === 'points') pin = `<li class="bp-gap" aria-hidden="true">···</li>` + row(me, me.rank - 1, true);
    list.innerHTML = `<ol class="bp-ol">${head}${rows.map((p, i) => row(p, i, i === idx)).join('')}${pin}</ol>`;
  }
  async function load() {
    err = false; draw();
    try { [data, me] = await Promise.all([lb.top(100), store.get().nickOk ? lb.me().catch(() => null) : null]); }
    catch { err = true; }
    if (!dead && root.isConnected) draw();
  }
  root.onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.sort) { sort = b.dataset.sort; sfx.click(); draw(); }
    else if (b.dataset.act === 'exit') { sfx.click(); onExit(); }
    else if (b.dataset.act === 'retry') load();
    else if (b.dataset.act === 'nick') { sfx.click(); onNick(); }
  };
  const key = (e) => { if (e.key === 'Escape') onExit(); };
  document.addEventListener('keydown', key);
  draw(); load();
  return () => { dead = true; stopEarth(); document.removeEventListener('keydown', key); };
}
