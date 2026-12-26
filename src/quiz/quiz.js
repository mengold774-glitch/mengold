import { badges, membership, refreshMembership, st } from '../subscriptions.js';
import { t, getUi } from '../i18n.js';
import { store } from '../store.js';
import { sfx } from '../audio.js';
import { restrictedModule, hasFullAccess, safeCount } from './access.js';
import { QUESTIONS, GLYPHS } from '../modules/socpol/config.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const LETTERS = ['A', 'B', 'C', 'D', 'E'];
export const MOD = {
  culture: ['Культура и психология', 'Мәдениет және психология'],
  russian: ['Русский язык', 'Орыс тілі'],
};

export function glyphSvg(name, size = 5) {
  const g = GLYPHS[name] || GLYPHS.planet; let r = '';
  g.forEach((row, y) => [...row].forEach((c, x) => { if (c === '#') r += `<rect x="${x}" y="${y}" width="1" height="1"/>`; }));
  return `<svg viewBox="0 0 5 5" width="${size * 5}" height="${size * 5}" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true">${r}</svg>`;
}
// Текст на нужном языке: ru / kk / оба
export function lt(obj, field, idx) {
  const lang = store.get().lang;
  const pick = (l) => (idx == null ? obj[l][field] : obj[l][field][idx]);
  const kk = pick('kk'), ru = pick('ru');
  if (lang === 'ru') return esc(ru);
  if (lang === 'kk') return esc(kk);
  return kk.trim().toLowerCase() === ru.trim().toLowerCase() ? esc(ru) : `<span class="l1">${esc(kk)}</span><span class="l2">${esc(ru)}</span>`;
}
const setTitle = (s) => (getUi() === 'kk' ? s.kk : s.ru);
const setDesc = (s) => (getUi() === 'kk' ? s.descKk : s.descRu);
export const poolFor = (set) => set.questions || (set.id === 'fix' ? QUESTIONS.filter((q) => store.get().wrong.includes(q.id)) : QUESTIONS.filter(set.filter));
const fmtTime = (ms) => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

export function openLobby(root, set, { onExit, onStart, onPlans, verifiedFullAccess = false }) {
  const pool = poolFor(set); const total = pool.length;
  const prev = store.get().last[set.id] || {};
  const accessMember = () => verifiedFullAccess ? { ...membership(), creator: true } : membership();
  const quizChoices = set.quizChoices;
  const questionsForChoice = (choice) => choice?.all ? pool : choice?.variant ? pool.filter((q) => q.variant === choice.variant) : pool;
  let selectedChoice = quizChoices?.find((choice) => choice.id === prev.choice) || quizChoices?.[0];
  let count = quizChoices
    ? (selectedChoice?.count || questionsForChoice(selectedChoice).length)
    : safeCount(set, prev.count || set.defaultCount || total, total, accessMember());
  let mode = prev.mode || 'round';
  const opts = set.fixedCount ? [set.fixedCount] : [...new Set((restrictedModule(set) ? [10, 20, 30, total] : [10, 20, 50, total]).filter((n) => n <= total))];
  root.hidden = false;
  const locked = (n) => restrictedModule(set) && n > 30 && !hasFullAccess(accessMember());
  const draw = () => {
    if (quizChoices) count = selectedChoice?.count || questionsForChoice(selectedChoice).length;
    else count = safeCount(set, count, total, accessMember());
    root.innerHTML = `
    <div class="lobby">
      <button class="x" data-act="exit" aria-label="${t('back')}">←</button>
      <div class="lobby-card">
        <div class="lobby-glyph">${glyphSvg(set.glyph, 8)}</div>
        <p class="eyebrow">MenGold · ${total} ${t('questions')}</p>
        <h1 class="pix big">${esc(setTitle(set))}</h1>
        <p class="lead">${esc(setDesc(set))}</p>
        ${set.author ? `<p class="hint">${getUi()==='kk'?'Автор':'Автор'}: ${esc(set.author)} ${badges({badges:set.authorBadges})}</p>` : ''}
        ${set.notice ? `<p class="custom-notice">${esc(set.notice)}</p>` : ''}
        <div class="field"><span class="label">${t('lobby_mode')}</span>
          <div class="choice">
            <button class="opt ${mode === 'round' ? 'on' : ''}" data-mode="round"><b>${t('mode_round')}</b><small>${t('mode_round_d')}</small></button>
            <button class="opt ${mode === 'train' ? 'on' : ''}" data-mode="train"><b>${t('mode_train')}</b><small>${t('mode_train_d')}</small></button>
          </div></div>
        ${set.fixedCount ? '' : `<div class="field"><span class="label">${t('lobby_count')}</span>
          <div class="chips">${quizChoices ? quizChoices.map((choice) => {
            const choiceCount = choice.count || questionsForChoice(choice).length;
            const isLocked = locked(choiceCount);
            return `<button class="chip ${choice.id === selectedChoice.id ? 'on' : ''} ${isLocked ? 'chip-locked' : ''}" data-choice="${esc(choice.id)}" ${isLocked ? 'aria-describedby="fullPoolHint"' : ''}>${esc(getUi() === 'kk' ? choice.kk : choice.ru)}${isLocked ? '<span class="chip-access">Plus / Pro / Creator</span>' : ''}</button>`;
          }).join('') : opts.map((n) => `<button class="chip ${n === count ? 'on' : ''} ${locked(n) ? 'chip-locked' : ''}" data-count="${n}" ${locked(n) ? 'aria-describedby="fullPoolHint"' : ''}>${n === total ? t('lobby_all') + ' ' + n : n}${locked(n) ? '<span class="chip-access"><svg viewBox="0 0 7 8" width="14" height="16" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true"><path d="M2 0h3v1H2zM1 1h1v3H1zM5 1h1v3H5zM0 3h7v5H0z"/><path d="M3 5h1v2H3z" fill="var(--ink2)"/></svg> Plus / Pro / Creator</span>' : ''}</button>`).join('')}</div></div>`}
        ${restrictedModule(set) && !hasFullAccess(accessMember()) ? `<p class="full-pool-hint" id="fullPoolHint">${quizChoices
          ? st('Бесплатно доступны отдельные варианты. Все 106 вопросов — с Plus, Pro или Creator.', 'Бөлек нұсқалар тегін қолжетімді. Барлық 106 сұрақ — Plus, Pro немесе Creator арқылы.')
          : st('Бесплатно — 10, 20 или 30 вопросов за раз. Весь модуль — с Plus, Pro или Creator.', 'Тегін — бір ойында 10, 20 немесе 30 сұрақ. Толық модуль — Plus, Pro немесе Creator арқылы.')}</p>` : ''}
        <button class="cta" data-act="start">▶ ${t('start')}</button>
        <p class="hint">${t('hint_keys')}</p>
      </div>
    </div>`;
  };
  draw();
  root.onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.mode) { mode = b.dataset.mode; sfx.click(); draw(); }
    else if (b.dataset.choice) { selectedChoice = quizChoices.find((choice) => choice.id === b.dataset.choice); count = selectedChoice.count || questionsForChoice(selectedChoice).length; sfx.click(); if (locked(count)) { onPlans?.(); return; } draw(); }
    else if (b.dataset.count) { sfx.click(); if (locked(+b.dataset.count)) { onPlans?.(); return; } count = +b.dataset.count; draw(); }
    else if (b.dataset.act === 'exit') { sfx.click(); onExit(); }
    else if (b.dataset.act === 'start') {
      sfx.click();
      if (locked(count)) { onPlans?.(); return; }
      if (!set.preview) store.set({ last: { ...store.get().last, [set.id]: { count, mode, ...(selectedChoice ? { choice: selectedChoice.id } : {}) } } });
      const selectedSet = selectedChoice
        ? { ...set, id: `${set.id}:${selectedChoice.id}`, questions: questionsForChoice(selectedChoice) }
        : set;
      onStart({ set: selectedSet, count, mode });
    }
  };
  root.onkeydown = null;
  const key = (e) => { if (e.key === 'Escape') { onExit(); } else if (e.key === 'Enter' && !e.target.closest('button')) { root.querySelector('[data-act=start]')?.click(); } };
  document.addEventListener('keydown', key);
  document.addEventListener('membershipchange', draw);
  refreshMembership().catch(() => {});
  return () => { document.removeEventListener('keydown', key); document.removeEventListener('membershipchange', draw); };

}

export function playGame(root, { set, count, mode }, { onExit, onReplay, onFix, onSubmit, onBoard, onMistakes }) {
  const round = mode === 'round';
  const pool = shuffle(poolFor(set)).slice(0, count);
  const items = pool.map((q) => ({ q, order: shuffle(q.ru.o.map((_, i) => i)) }));
  const S = { i: 0, score: 0, streak: 0, bestStreak: 0, correct: 0, res: [], fifty: 1, time: 1, locked: false, t0: performance.now(), deadline: 0, limit: 0, raf: 0, started: 0 };
  let dead = false;

  const cur = () => items[S.i];
  const isAdilbek = () => String(store.get().nick || '').trim().toLowerCase() === 'adilbek';
  let fullHint = false;
  function qTime(q) { const len = q.ru.q.length + q.kk.q.length; return set.time + (len > 260 ? 10 : 0); }

  function renderQ() {
    const { q, order } = cur();
    S.locked = false; S.limit = qTime(q) * 1000; S.started = performance.now(); S.deadline = S.started + S.limit; S.hidden = [];
    const mod = MOD[q.m]?.[getUi() === 'kk' ? 1 : 0] || setTitle(set);
    const passage = q.passage ? set.passages?.[q.passage] : null;
    root.innerHTML = `
    <div class="play ${round ? '' : 'train'}${isAdilbek() && fullHint ? ' k-full' : ''}">
      <div class="hud">
        <button class="x" data-act="exit" aria-label="${t('exit')}">✕</button>
        <div class="prog" role="progressbar" aria-valuemin="0" aria-valuemax="${items.length}" aria-valuenow="${S.i}"><i style="width:${(S.i / items.length) * 100}%"></i></div>
        <div class="pts"><span class="label">${round ? t('score') : '✓'}</span><b id="pts">${round ? S.score : S.correct}</b></div>
      </div>
      ${round ? `<div class="timer" id="timer"><i id="tbar"></i><b id="tnum"></b></div>` : ''}
      ${passage ? `<details class="q-passage" open><summary>${getUi() === 'kk' ? 'Оқылым мәтіні' : 'Reading text'}</summary><p>${esc(passage)}</p></details>` : ''}
      <section class="qcard">
        <p class="qmeta"><span>${esc(mod)}</span><span id="qCounter">${S.i + 1} / ${items.length}</span>${S.streak >= 2 && round ? `<span class="streak">${t('streak')} ×${S.streak}</span>` : ''}</p>
        <h2 class="qtext">${lt(q, 'q')}</h2>
      </section>
      <div class="answers" id="answers">
        ${order.map((oi, k) => `<button class="ans${isAdilbek() && oi === q.a ? ' k-mark' : ''}" data-oi="${oi}" data-k="${k}"><span class="key">${k + 1}</span><span class="atext">${lt(q, 'o', oi)}</span></button>`).join('')}
      </div>
      ${round ? `<div class="pu">
        <button class="pu-btn" data-pu="fifty" ${S.fifty && q.ru.o.length > 2 ? '' : 'disabled'}><b>${t('pu_5050')}</b><small>${t('pu_5050_d')}</small></button>
        <button class="pu-btn" data-pu="time" ${S.time ? '' : 'disabled'}><b>${t('pu_time')}</b><small>${t('pu_time_d')}</small></button></div>` : ''}
      <div class="sheet" id="sheet" hidden aria-live="polite"></div>
    </div>`;
    cancelAnimationFrame(S.raf);
    if (round) tick();
  }

  let lastTickSec = -1;
  function tick() {
    if (dead || S.locked) return;
    const now = performance.now(), left = Math.max(0, S.deadline - now);
    const bar = root.querySelector('#tbar'), num = root.querySelector('#tnum');
    if (bar) { bar.style.width = (left / S.limit) * 100 + '%'; bar.parentElement.classList.toggle('low', left < 6000); }
    const sec = Math.ceil(left / 1000);
    if (num) num.textContent = sec;
    if (sec <= 5 && sec !== lastTickSec && sec > 0) { sfx.tick(); } lastTickSec = sec;
    if (left <= 0) { answer(null); return; }
    S.raf = requestAnimationFrame(tick);
  }

  function answer(oi) {
    if (S.locked) return; S.locked = true; cancelAnimationFrame(S.raf);
    const { q, order } = cur();
    const ok = oi === q.a; const spent = performance.now() - S.started;
    let gain = 0;
    if (ok) {
      S.correct++; S.streak++; S.bestStreak = Math.max(S.bestStreak, S.streak);
      if (round) { const frac = Math.max(0, (S.deadline - performance.now()) / S.limit); gain = Math.round(((500 + 500 * frac) * (1 + 0.1 * Math.min(S.streak - 1, 5))) / 10) * 10; S.score += gain; }
      sfx.ok();
    } else { S.streak = 0; sfx.bad(); }
    S.res.push({ id: q.id, ok, picked: oi, spent });
    root.querySelectorAll('.ans').forEach((b) => {
      const v = +b.dataset.oi; b.disabled = true;
      if (v === q.a) b.classList.add('ok'); else if (v === oi) b.classList.add('bad'); else b.classList.add('dim');
    });
    const pts = root.querySelector('#pts'); if (pts) { pts.textContent = round ? S.score : S.correct; pts.classList.remove('pop'); void pts.offsetWidth; pts.classList.add('pop'); }
    root.querySelector('.pu')?.setAttribute('hidden', '');
    const sheet = root.querySelector('#sheet');
    const last = S.i === items.length - 1;
    const head = ok ? t('correct') : oi == null ? t('timeout') : t('wrong');
    sheet.className = 'sheet ' + (ok ? 'ok' : 'bad');
    sheet.innerHTML = `<div class="sheet-in">
      <div class="sheet-top"><b class="pix">${ok ? '✓' : '✕'} ${head}</b>${ok && round ? `<span class="gain">+${gain}</span>` : ''}</div>
      ${ok ? '' : `<p class="right"><span class="label">${t('rightIs')}</span>${lt(q, 'o', q.a)}</p>`}
      <p class="why">${esc(q.why)}</p>
      <button class="cta" data-act="next" autofocus>${last ? t('finish') : t('next')} ↵</button></div>`;
    sheet.hidden = false; sheet.querySelector('[data-act=next]').focus({ preventScroll: true });
  }

  function next() {
    if (!S.locked) return;
    if (S.i === items.length - 1) return finish();
    S.i++; renderQ();
  }

  function usePu(kind) {
    if (S.locked || !S[kind]) return; S[kind]--; sfx.power();
    if (kind === 'fifty') {
      const { q } = cur(); const wrong = shuffle(root.querySelectorAll('.ans')).filter((b) => +b.dataset.oi !== q.a).slice(0, Math.min(2, q.ru.o.length - 2));
      wrong.forEach((b) => { b.disabled = true; b.classList.add('gone'); });
    } else { S.deadline += 15000; S.limit += 15000; }
    root.querySelector(`[data-pu=${kind}]`).disabled = true;
  }

  function confirmExit() {
    if (root.querySelector('.modal')) return;
    const m = document.createElement('div'); m.className = 'modal';
    m.innerHTML = `<div class="modal-in" role="alertdialog" aria-modal="true"><p>${t('confirm_exit')}</p><div class="row"><button class="ghost" data-m="stay">${t('stay')}</button><button class="cta bad" data-m="yes">${t('yes')}</button></div></div>`;
    root.appendChild(m); m.querySelector('[data-m=stay]').focus();
    m.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.m === 'yes') { teardown(); onExit(); } else m.remove(); };
  }

  function finish() {
    cancelAnimationFrame(S.raf);
    const st = store.get(); const total = items.length; const acc = Math.round((S.correct / total) * 100);
    const prevBest = st.best[set.id]; const key = round ? S.score : acc;
    const isBest = !prevBest || prevBest.mode !== mode ? true : key > prevBest.v;
    const bestObj = (!prevBest || key > prevBest.v || prevBest.mode !== mode) ? { v: key, acc, mode } : prevBest;
    let wrong = new Set(st.wrong); const wrongPick = { ...(st.wrongPick || {}) }; if (!set.custom) S.res.forEach((r) => { if (r.ok) { wrong.delete(r.id); delete wrongPick[r.id]; } else { wrong.add(r.id); wrongPick[r.id] = r.picked ?? null; } });
    if(!set.preview) store.set({ played: st.played + 1, answered: st.answered + total, correct: st.correct + S.correct, best: { ...st.best, [set.id]: bestObj }, wrong: [...wrong], wrongPick });
    sfx.win();
    const timeMs = Math.round(performance.now() - S.t0);
    renderResult({ acc, total, isBest: !set.preview && isBest && total >= 5, timeMs });
    const line = root.querySelector('#lbLine');
    if (onSubmit && line) {
      onSubmit({ setId: set.id, mode, count: total, correct: S.correct, score: S.score, timeMs })
        .then((r) => { if (!line.isConnected) return; line.dataset.tone = 'ok'; line.querySelector('span').textContent = t('lb_sent')(r.gained, r.rank); })
        .catch(() => { if (!line.isConnected) return; line.dataset.tone = 'bad'; line.querySelector('span').textContent = t('lb_fail'); });
    }
  }

  function renderResult({ acc, total, isBest, timeMs }) {
    const ranks = t('ranks'); const ri = acc >= 95 ? 5 : acc >= 82 ? 4 : acc >= 70 ? 3 : acc >= 55 ? 2 : acc >= 40 ? 1 : 0;
    const wrongs = S.res.filter((r) => !r.ok);
    const byId = Object.fromEntries(poolFor(set).map((q) => [q.id, q]));
    const C = 2 * Math.PI * 52;
    root.innerHTML = `
    <div class="result">
      <canvas id="fx" aria-hidden="true"></canvas>
      <div class="res-card">
        <p class="eyebrow">${t('res_title')} · ${esc(setTitle(set))}</p>
        <div class="res-top">
          <div class="ring" role="img" aria-label="${acc}%"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="trk"/><circle cx="60" cy="60" r="52" class="val" style="stroke-dasharray:${C};stroke-dashoffset:${C * (1 - acc / 100)}"/></svg><b class="pix">${acc}%</b></div>
          <div><h1 class="pix big rank">${esc(ranks[ri])}</h1>${isBest ? `<span class="badge">★ ${t('new_best')}</span>` : ''}
          <p class="lead">${S.correct} / ${total}</p></div>
        </div>
        <dl class="kpis">
          ${round ? `<div><dt>${t('res_score')}</dt><dd>${S.score}</dd></div>` : ''}
          <div><dt>${t('res_streak')}</dt><dd>×${S.bestStreak}</dd></div>
          <div><dt>${t('res_time')}</dt><dd>${fmtTime(timeMs)}</dd></div>
        </dl>
        ${onSubmit ? `<p class="lb-line" id="lbLine"><span>${t('lb_sending')}</span><button class="mini lb-open" data-act="board">${t('board')} →</button></p>` : ''}
        ${set.notice && !onSubmit ? `<p class="custom-notice">${esc(set.notice)}</p>` : ''}
        <div class="row wrap">
          <button class="cta" data-act="again">↻ ${t('res_again')}</button>
          ${wrongs.length && !set.custom ? `<button class="ghost" data-act="fix">${t('res_fix')} (${store.get().wrong.length})</button>${onMistakes ? `<button class="ghost" data-act="mistakes">${t('mist_list')}</button>` : ''}` : ''}
          <button class="ghost" data-act="home">${t(set.preview ? 'back_to_editor' : 'res_home')}</button>
        </div>
        <h3 class="review-h">${t('res_review')}</h3>
        ${wrongs.length ? `<ol class="review">${wrongs.map((r) => { const q = byId[r.id]; return `<li><p class="rq">${lt(q, 'q')}</p>
          ${r.picked != null ? `<p class="ra bad"><span class="label">✕</span><span>${lt(q, 'o', r.picked)}</span></p>` : `<p class="ra bad"><span class="label">✕</span><span>${t('timeout')}</span></p>`}
          <p class="ra ok"><span class="label">✓</span><span>${lt(q, 'o', q.a)}</span></p><p class="why">${esc(q.why)}</p></li>`; }).join('')}</ol>` : `<p class="lead">${t('res_flawless')}</p>`}
      </div>
    </div>`;
    if (acc >= 70) confetti(root.querySelector('#fx'));
    root.scrollTop = 0;
  }

  const onClick = (e) => {
    if (isAdilbek() && e.target.closest('#qCounter')) {
      fullHint = !fullHint;
      root.querySelector('.play')?.classList.toggle('k-full', fullHint);
      return;
    }
    const b = e.target.closest('button'); if (!b || b.closest('.modal')) return;
    if (b.classList.contains('ans')) answer(+b.dataset.oi);
    else if (b.dataset.act === 'next') next();
    else if (b.dataset.pu) usePu(b.dataset.pu);
    else if (b.dataset.act === 'exit') { sfx.click(); S.locked && S.res.length === items.length ? (teardown(), onExit()) : confirmExit(); }
    else if (b.dataset.act === 'again') { teardown(); onReplay({ set, count, mode }); }
    else if (b.dataset.act === 'fix') { teardown(); onFix(); }
    else if (b.dataset.act === 'mistakes') { teardown(); onMistakes?.(); }
    else if (b.dataset.act === 'home') { teardown(); onExit(); }
    else if (b.dataset.act === 'board') { teardown(); onBoard?.(); }
  };
  const onKey = (e) => {
    if (root.querySelector('.modal')) { if (e.key === 'Escape') root.querySelector('.modal').remove(); return; }
    if (root.querySelector('.result')) { if (e.key === 'Escape') { teardown(); onExit(); } return; }
    if (e.key === 'Escape') return confirmExit();
    if (/^[1-5]$/.test(e.key) && !S.locked) { const b = root.querySelectorAll('.ans')[+e.key - 1]; if (b && !b.disabled) answer(+b.dataset.oi); }
    else if (/^[a-eA-E]$/.test(e.key) && !S.locked) { const b = root.querySelectorAll('.ans')[e.key.toLowerCase().charCodeAt(0) - 97]; if (b && !b.disabled) answer(+b.dataset.oi); }
    else if ((e.key === 'Enter' || e.key === ' ') && S.locked) { e.preventDefault(); next(); }
  };
  function teardown() { dead = true; cancelAnimationFrame(S.raf); root.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); }
  root.onclick = null; root.addEventListener('click', onClick); document.addEventListener('keydown', onKey);
  S.t0 = performance.now(); renderQ();
  return teardown;
}

function confetti(cv) {
  if (!cv || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = cv.getContext('2d'); const w = (cv.width = Math.ceil(innerWidth / 4)), h = (cv.height = Math.ceil(innerHeight / 4));
  const cols = ['#f5f5f0', '#c6ff3d', '#8a8a92'];
  const ps = Array.from({ length: 90 }, () => ({ x: Math.random() * w, y: -Math.random() * h * 0.6, vy: 0.5 + Math.random() * 1.2, vx: (Math.random() - 0.5) * 0.6, c: cols[(Math.random() * 3) | 0] }));
  let f = 0;
  (function loop() { ctx.clearRect(0, 0, w, h); ps.forEach((p) => { p.x += p.vx; p.y += p.vy; ctx.fillStyle = p.c; ctx.fillRect(p.x | 0, p.y | 0, 1, 2); }); if (++f < 260 && cv.isConnected) requestAnimationFrame(loop); })();
}
