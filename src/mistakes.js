// Список ошибок: вопрос, твой ответ, правильный ответ. Фильтр по модулю.
import { t, getUi } from './i18n.js';
import { store } from './store.js';
import { QUESTIONS } from './modules/socpol/config.js';
import { lt, MOD } from './quiz/quiz.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const modName = (m) => { const n = MOD[m]; return n ? (getUi() === 'kk' ? n[1] : n[0]) : m; };

export function openMistakes(root, { onExit, onFix }) {
  let filter = 'all';
  root.hidden = false;
  const draw = () => {
    const st = store.get(); const picks = st.wrongPick || {};
    const ids = new Set(st.wrong);
    const list = QUESTIONS.filter((q) => ids.has(q.id));
    const mods = [...new Set(list.map((q) => q.m))];
    if (filter !== 'all' && !mods.includes(filter)) filter = 'all';
    const shown = filter === 'all' ? list : list.filter((q) => q.m === filter);
    root.innerHTML = `
    <div class="lobby mist">
      <button class="x" data-act="exit" aria-label="${t('back')}">←</button>
      <div class="lobby-card mist-card">
        <p class="eyebrow">MenGold · ${t('mist_count')(list.length)}</p>
        <h1 class="pix big">${t('mist_title')}</h1>
        <p class="lead">${t('mist_lead')}</p>
        ${list.length ? `
        <div class="row wrap mist-top">
          <button class="cta" data-act="fix">↻ ${t('res_fix')}</button>
        </div>
        ${mods.length > 1 ? `<div class="chips mist-chips">${[['all', t('mist_all'), list.length], ...mods.map((m) => [m, modName(m), list.filter((q) => q.m === m).length])].map(([v, l, n]) => `<button class="chip ${v === filter ? 'on' : ''}" data-mf="${v}">${l} · ${n}</button>`).join('')}</div>` : ''}
        <ol class="review mist-list">${shown.map((q) => { const p = picks[q.id]; return `<li data-qid="${q.id}">
          <p class="mist-mod">${modName(q.m)}</p>
          <p class="rq">${lt(q, 'q')}</p>
          ${p !== undefined ? `<p class="ra bad"><span class="label">✕</span><span><small>${t('mist_yours')}</small>${p == null ? t('timeout') : lt(q, 'o', p)}</span></p>` : ''}
          <p class="ra ok"><span class="label">✓</span><span><small>${t('mist_right')}</small>${lt(q, 'o', q.a)}</span></p>
          ${q.why ? `<p class="why">${esc(q.why)}</p>` : ''}
        </li>`; }).join('')}</ol>` : `<p class="lead">${t('mist_empty')}</p>`}
      </div>
    </div>`;
  };
  draw();
  root.onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.act === 'exit') onExit();
    else if (b.dataset.act === 'fix') onFix();
    else if (b.dataset.mf) { filter = b.dataset.mf; draw(); }
  };
  const onKey = (e) => { if (e.key === 'Escape') onExit(); };
  addEventListener('keydown', onKey);
  return () => { removeEventListener('keydown', onKey); root.onclick = null; };
}
