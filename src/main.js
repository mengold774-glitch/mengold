import './style.css';
import { initStars } from './stars.js';
import { initSaturn } from './saturn.js';
import { SETS, QUESTIONS } from './modules/socpol/config.js';
import { openLobby, playGame, glyphSvg, poolFor } from './quiz/quiz.js';
import { setUi, t } from './i18n.js';
import { store } from './store.js';
import { sfx } from './audio.js';
import { openNick, openBoard, submitResult } from './board.js';

const $ = (s) => document.querySelector(s);
const overlay = $('#overlay'), home = $('#home');
const setName = (s) => (store.get().lang === 'kk' ? s.kk : s.ru);
const uiLang = () => (store.get().lang === 'kk' ? 'kk' : 'ru');

const stars = initStars($('#stars'));
let saturn, cleanup = () => {};
const fixSet = () => ({ id: 'fix', glyph: 'link', ru: 'Работа над ошибками', kk: 'Қателермен жұмыс', descRu: 'Вопросы, на которых ты ошибался', descKk: 'Қателескен сұрақтарың', filter: () => true, defaultCount: 20, time: 25 });

function best(set) {
  const b = store.get().best[set.id]; if (!b) return t('noBest');
  return `${t('best')} ${b.mode === 'round' ? b.v : b.acc + '%'}`;
}
function buildCards() {
  const cards = SETS.map((s) => {
    const el = document.createElement('button');
    el.className = 'orbit-card'; el.dataset.id = s.id; if (s.main) el.classList.add('main');
    const n = s.fixedCount || poolFor(s).length;
    el.innerHTML = `<span class="oc-glyph">${glyphSvg(s.glyph, 4)}</span><span class="oc-body"><b class="pix oc-title">${setName(s)}</b><small class="oc-meta">${n} ${t('questions')}</small><small class="oc-best">${best(s)}</small></span>`;
    el.addEventListener('click', () => openSet(s));
    return { id: s.id, el };
  });
  return cards;
}

function renderChrome() {
  setUi(uiLang());
  const st = store.get();
  $('#eyebrow').textContent = t('eyebrow');
  $('#mainCta').innerHTML = `<span aria-hidden="true">▶</span> ${t('cta')}`;
  $('#saturnHit').setAttribute('aria-label', t('cta'));
  $('#langSeg').innerHTML = [['ru', 'RU'], ['kk', 'ҚАЗ'], ['both', 'RU+ҚАЗ']].map(([v, l]) => `<button data-lang="${v}" aria-pressed="${st.lang === v}">${l}</button>`).join('');
  const sb = $('#soundBtn'); sb.setAttribute('aria-pressed', st.sound); sb.setAttribute('aria-label', t('sound')); sb.innerHTML = st.sound ? '♪' : '♪̸'; sb.classList.toggle('off', !st.sound);
  $('#nickBtn').innerHTML = `<span class="nb-dot" aria-hidden="true"></span><span class="nb-name">${(st.nick || '').replace(/[&<>"]/g, '')}</span>`;
  $('#nickBtn').setAttribute('aria-label', t('nick_change'));
  $('#boardBtn').innerHTML = `${glyphSvg('cup', 3)}<span class="bb-l">${t('board')}</span>`;
  const acc = st.answered ? Math.round((st.correct / st.answered) * 100) + '%' : '·';
  const bests = Object.values(st.best).filter((b) => b.mode === 'round').map((b) => b.v);
  $('#homeStats').innerHTML = `
    <div><dt>${t('stat_played')}</dt><dd>${st.played}</dd></div>
    <div><dt>${t('stat_acc')}</dt><dd>${acc}</dd></div>
    <div><dt>${t('stat_best')}</dt><dd>${bests.length ? Math.max(...bests) : '·'}</dd></div>
    ${st.wrong.length ? `<div><dt>${t('stat_mist')}</dt><dd><button class="mini" id="fixBtn">${st.wrong.length} ↻</button></dd></div>` : ''}`;
  document.querySelectorAll('.orbit-card').forEach((el) => {
    const s = SETS.find((x) => x.id === el.dataset.id);
    el.querySelector('.oc-title').textContent = setName(s); el.querySelector('.oc-meta').textContent = `${s.fixedCount || poolFor(s).length} ${t('questions')}`; el.querySelector('.oc-best').textContent = best(s);
  });
}

function show(view) { // view: 'home' | 'overlay'
  if (view === 'overlay') { overlay.hidden = false; home.setAttribute('inert', ''); saturn?.pause(); stars.pause(); document.body.classList.add('in-quiz'); }
  else { cleanup(); cleanup = () => {}; overlay.hidden = true; overlay.innerHTML = ''; overlay.onclick = null; home.removeAttribute('inert'); saturn?.resume(); stars.resume(); document.body.classList.remove('in-quiz'); renderChrome(); }
}
function openSet(set) {
  sfx.click(); cleanup(); show('overlay');
  const run = (cfg) => { cleanup(); cleanup = playGame(overlay, cfg, { onExit: () => show('home'), onReplay: (c) => run(c), onFix: () => openSet(fixSet()), onSubmit: submitResult, onBoard: () => openBoardView() }); overlay.scrollTop = 0; };
  cleanup = openLobby(overlay, set, { onExit: () => show('home'), onStart: (cfg) => { cleanup(); run(cfg); } });
}

function openBoardView() {
  sfx.click(); cleanup(); show('overlay');
  cleanup = openBoard(overlay, { onExit: () => show('home'), onNick: () => openNickView(false, openBoardView) });
}
function openNickView(first, after) {
  cleanup(); show('overlay');
  const done = () => { if (after) after(); else show('home'); };
  cleanup = openNick(overlay, { first, onDone: done, onExit: done });
}

// сборка
setUi(uiLang());
const items = buildCards();
saturn = initSaturn({ stage: $('#stage'), canvas: $('#saturn'), back: $('#layerBack'), front: $('#layerFront'), items });
renderChrome();
$('#mainCta').addEventListener('click', () => openSet(SETS[0]));
$('#saturnHit').addEventListener('click', () => openSet(SETS[0]));
document.addEventListener('click', (e) => {
  const l = e.target.closest('[data-lang]'); if (l) { store.set({ lang: l.dataset.lang }); renderChrome(); sfx.click(); }
  if (e.target.closest('#soundBtn')) { store.set({ sound: !store.get().sound }); renderChrome(); sfx.click(); }
  if (e.target.closest('#fixBtn')) openSet(fixSet());
  if (e.target.closest('#boardBtn')) openBoardView();
  if (e.target.closest('#nickBtn')) { sfx.click(); openNickView(false); }
});
document.querySelector('.brand').addEventListener('click', (e) => e.preventDefault());
document.body.classList.add('ready');
if (!store.get().nick) openNickView(true);
console.info(`MenGold: ${QUESTIONS.length} questions loaded`);
