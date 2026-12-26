import './style.css';
import './entry.css';
import { initEntry } from './entry.js';
import { signedIn, refreshAccount } from './account.js';
import { openSubscriptions, badges, membership, refreshMembership } from './subscriptions.js';
import './community.css';
import './planet-flight.css';
import './intro.css';
import { initIntro } from './intro.js';
import { travelTo } from './planet-renderer.js';
import { initStars } from './stars.js';
import { initSaturn } from './saturn.js';
import { initGalactus } from './galactus.js';
import { SETS, QUESTIONS } from './modules/socpol/config.js';
import { restrictedModule, hasFullAccess, hasPaidAccess } from './quiz/access.js';
import { openLobby, playGame, glyphSvg, poolFor } from './quiz/quiz.js';
import { openMistakes } from './mistakes.js';
import './mistakes.css';
import { setUi, t } from './i18n.js';
import { store } from './store.js';
import { sfx } from './audio.js';
import { openNick, openBoard, submitResult } from './board.js';
import { openBuilder, openCommunity, toSet, ct } from './community.js';
import { community, lb } from './net.js';
import { findClientOrbit } from './clients/registry.js';
import { loadActiveClientOrbit, saveActiveClientOrbit, submitClientScore, openClientOrbitMenu, openClientBoard } from './client-orbit.js';
import { openTheory } from './theory.js';

const $ = (s) => document.querySelector(s);
const overlay = $('#overlay'), home = $('#home');
const setName = (s) => (store.get().lang === 'kk' ? s.kk : s.ru);
const uiLang = () => (store.get().lang === 'kk' ? 'kk' : 'ru');
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));

const stars = initStars($('#stars'));
let saturn, intro, entry, cleanup = () => {};
let communitySets = [];
let activeClientOrbit = loadActiveClientOrbit();
const allSets = () => (activeClientOrbit ? activeClientOrbit.sets : [...SETS, ...communitySets]);
const primarySet = () => allSets()[0] || SETS[0];
const fixSet = () => ({ id: 'fix', glyph: 'link', ru: 'Работа над ошибками', kk: 'Қателермен жұмыс', descRu: 'Вопросы, на которых ты ошибался', descKk: 'Қателескен сұрақтарың', filter: () => true, defaultCount: 20, time: 25 });

function best(set) {
  const b = store.get().best[set.id]; if (!b) return t('noBest');
  return `${t('best')} ${b.mode === 'round' ? b.v : b.acc + '%'}`;
}
function buildCards() {
  const cards = allSets().map((s) => {
    const el = document.createElement('button');
    el.title = setName(s);
    el.className = 'orbit-card'; el.dataset.id = s.id; if (s.main) el.classList.add('main');
    const n = s.fixedCount || poolFor(s).length;
    el.innerHTML = `<span class="oc-glyph">${glyphSvg(s.glyph, 4)}</span><span class="oc-body"><b class="pix oc-title">${esc(setName(s))}</b><small class="oc-meta">${n} ${t('questions')}</small><small class="oc-best">${best(s)}</small></span>`;
    el.addEventListener('click', () => openSet(s));
    return { id: s.id, el };
  });
  return cards;
}

function renderChrome() {
  setUi(uiLang());
  intro?.render();
  entry?.render();
  const st = store.get();
  if (activeClientOrbit) {
    const oName = uiLang() === 'kk' ? activeClientOrbit.kk : activeClientOrbit.ru;
    const totalQ = activeClientOrbit.sets.reduce((sum, s) => sum + (s.fixedCount || poolFor(s).length), 0);
    const first = primarySet();
    $('#eyebrow').textContent = t('orbit_eyebrow')(oName, activeClientOrbit.sets.length, totalQ);
    $('#mainCta').innerHTML = `<span aria-hidden="true">▶</span> ${esc(t('orbit_cta')(setName(first)))}`;
    $('#saturnHit').setAttribute('aria-label', setName(first));
  } else {
    const subjects = new Set(QUESTIONS.map(q => ['soc', 'pol', 'mix'].includes(q.m) ? 'socpol' : q.m)).size;
    $('#eyebrow').textContent = t('eyebrow')(subjects, QUESTIONS.length);
    $('#mainCta').innerHTML = `<span aria-hidden="true">▶</span> ${t('cta')}`;
    $('#saturnHit').setAttribute('aria-label', t('cta'));
  }
  $('#langSeg').innerHTML = [['ru', 'RU'], ['kk', 'ҚАЗ'], ['both', 'RU+ҚАЗ']].map(([v, l]) => `<button data-lang="${v}" aria-pressed="${st.lang === v}">${l}</button>`).join('');
  const sb = $('#soundBtn'); sb.setAttribute('aria-pressed', st.sound); sb.setAttribute('aria-label', t('sound')); sb.innerHTML = st.sound ? '♪' : '♪̸'; sb.classList.toggle('off', !st.sound);
  $('#nickBtn').innerHTML = `<span class="nb-dot" aria-hidden="true"></span><span class="nb-name">${(st.nick || '').replace(/[&<>"]/g, '')}</span>${badges(membership())}`;
  $('#nickBtn').setAttribute('aria-label', t('nick_change'));
  $('#accountBtn').textContent = signedIn() ? (uiLang()==='kk'?'Аккаунт ✓':'Аккаунт ✓') : (uiLang()==='kk'?'Кіру':'Войти');
  $('#boardBtn').innerHTML = `${glyphSvg('cup', 3)}<span class="bb-l">${t('board')}</span>`;
  const cob = $('#clientOrbitBtn');
  if (cob) {
    cob.textContent = activeClientOrbit ? t('orbit_btn_active')(activeClientOrbit.code) : t('orbit_btn');
    cob.classList.toggle('is-active', Boolean(activeClientOrbit));
    cob.setAttribute('aria-pressed', String(Boolean(activeClientOrbit)));
  }
  $('#createQuizBtn').textContent = `+ ${ct('create')}`;
  $('#communityBtn').textContent = `${ct('library')} ↗`;
  const theoryButton = $('#theoryBtn');
  theoryButton.innerHTML = `<span aria-hidden="true">♆</span><span>${uiLang() === 'kk' ? 'Теорияны қайталау' : 'Подготовка по теории'}</span>`;
  theoryButton.setAttribute('aria-label', theoryButton.lastElementChild.textContent);
  $('#signalText').textContent = activeClientOrbit
    ? t('orbit_btn_active')(activeClientOrbit.code)
    : (uiLang() === 'kk' ? 'Жаңа сигнал: сенің квизің' : 'Новый сигнал: твой квиз');
  $('#orbitSpark').setAttribute('aria-label', uiLang() === 'kk' ? 'Орбитаны жарқырату' : 'Зажечь орбиту');
  $('#orbitSpark').title = $('#orbitSpark').getAttribute('aria-label');
  const acc = st.answered ? Math.round((st.correct / st.answered) * 100) + '%' : '·';
  const bests = Object.values(st.best).filter((b) => b.mode === 'round').map((b) => b.v);
  $('#homeStats').innerHTML = `
    <div><dt>${t('stat_played')}</dt><dd>${st.played}</dd></div>
    <div><dt>${t('stat_acc')}</dt><dd>${acc}</dd></div>
    <div><dt>${t('stat_best')}</dt><dd>${bests.length ? Math.max(...bests) : '·'}</dd></div>
    ${st.wrong.length ? `<div><dt>${t('stat_mist')}</dt><dd class="mist-dd"><button class="mini" id="mistBtn" aria-label="${t('mist_open')}">${st.wrong.length}</button><button class="mist-link" id="mistLink">${t('mist_list')} →</button><button class="mini mist-redo" id="fixBtn" aria-label="${t('res_fix')}" title="${t('res_fix')}">↻</button></dd></div>` : ''}`;
  document.querySelectorAll('.orbit-card').forEach((el) => {
    const s = allSets().find((x) => x.id === el.dataset.id);
    el.title = setName(s); el.querySelector('.oc-title').textContent = setName(s); el.querySelector('.oc-meta').textContent = `${s.fixedCount || poolFor(s).length} ${t('questions')}`; el.querySelector('.oc-best').textContent = best(s);
  });
}

function show(view) { // view: 'home' | 'overlay'
  if (view === 'overlay') { overlay.hidden = false; home.setAttribute('inert', ''); saturn?.pause(); stars.pause(); document.body.classList.add('in-quiz'); }
  else { travelTo('saturn'); cleanup(); cleanup = () => {}; overlay.hidden = true; overlay.innerHTML = ''; overlay.onclick = null; home.removeAttribute('inert'); saturn?.resume(); stars.resume(); document.body.classList.remove('in-quiz'); renderChrome(); }
}
function openSet(set, returnTo, verifiedFullAccess = false) {
  if (!store.get().nick) return openNickView(true, () => openSet(set, returnTo, verifiedFullAccess));
  sfx.click(); cleanup(); show('overlay');
  const exit = returnTo || (() => show('home'));
  const isClientSet = Boolean(activeClientOrbit && activeClientOrbit.sets.some((s) => s.id === set.id));
  const submitFn = isClientSet
    ? (r) => submitClientScore(activeClientOrbit.code, r)
    : (set.custom && !set.approved ? null : submitResult);
  const canUseFullPool = () => verifiedFullAccess || hasFullAccess(membership());
  const run = (cfg) => { if (restrictedModule(cfg.set) && cfg.count > 30 && !canUseFullPool()) return openSet(cfg.set, returnTo); cleanup(); cleanup = playGame(overlay, cfg, { onExit: exit, onReplay: (c) => run(c), onFix: () => openFixView(), onMistakes: () => openMistakesView(), onSubmit: submitFn, onBoard: () => openBoardView() }); overlay.scrollTop = 0; };
  cleanup = openLobby(overlay, set, {
    onExit: exit,
    verifiedFullAccess,
    onPlans: () => requireFullAccess(
      'full-pool',
      () => openSet(set, returnTo, true),
      () => { openSet(set, returnTo); overlay.querySelector('.chip-locked')?.focus({ preventScroll: true }); },
    ),
    onStart: (cfg) => { cleanup(); run(cfg); },
  });
  overlay.scrollTop = 0;
}
function builderView({scrollTop=0}={}) {
  if (!store.get().nick) return openNickView(true, () => builderView({scrollTop}));
  travelTo('mercury'); cleanup(); show('overlay');
  cleanup = openBuilder(overlay, { onBoard: openBoardView, onExit: () => show('home'), onPlay: (id) => {
    const position=overlay.scrollTop;
    typeof id === 'string' ? openShared(id) : openSet(id, () => builderView({scrollTop:position}));
  } });
  overlay.scrollTop = scrollTop;
}
function communityView({tab='approved'}={}) {
  cleanup(); show('overlay');
  cleanup = openCommunity(overlay, { tab, onExit: () => show('home'), onPlay: (id,tab) => openShared(id,()=>communityView({tab})), onCreate: builderView });
  overlay.scrollTop = 0;
}
function accessStatusError(retry) {
  const kk = uiLang() === 'kk';
  overlay.innerHTML = `<div class="lobby"><div class="lobby-card"><h1 class="pix big">${kk ? 'Қолжетімділікті тексеру мүмкін болмады' : 'Не удалось проверить доступ'}</h1><p class="lead">${kk ? 'Интернетті тексеріп, қайталап көр.' : 'Проверь интернет и попробуй ещё раз.'}</p><button class="cta" id="accessRetry">${kk ? 'Қайталау' : 'Повторить'}</button><button class="ghost" id="accessHome">← ${kk ? 'Басты бетке' : 'На орбиту'}</button></div></div>`;
  overlay.querySelector('#accessRetry').onclick = retry;
  overlay.querySelector('#accessHome').onclick = () => show('home');
}

async function hasFullEntitlement(member) {
  if (hasFullAccess(member)) return true;
  const profile = await lb.me();
  if (Array.isArray(profile?.badges) && profile.badges.includes('creator')) return true;
  const lookupNicks = [profile?.nick, store.get().nick]
    .filter(nick => typeof nick === 'string' && nick.trim())
    .map(nick => nick.toLowerCase());
  if (!lookupNicks.length) return false;
  const board = await lb.top(100);
  return Boolean(board.list?.some(entry =>
    typeof entry.nick === 'string' &&
    lookupNicks.includes(entry.nick.toLowerCase()) &&
    Array.isArray(entry.badges) &&
    entry.badges.includes('creator'),
  ));
}

async function requireFullAccess(reason, onAllowed, onDeniedExit) {
  cleanup(); cleanup = () => {}; show('overlay');
  overlay.innerHTML = `<div class="lobby"><p class="lead">${uiLang() === 'kk' ? 'Жазылым тексерілуде…' : 'Проверяем подписку…'}</p></div>`;
  overlay.scrollTop = 0;
  try {
    const member = await refreshMembership();
    if (!await hasFullEntitlement(member)) {
      membershipView({ reason, onExit: onDeniedExit || (() => show('home')) });
      return;
    }
  }
  catch {
    accessStatusError(() => requireFullAccess(reason, onAllowed, onDeniedExit));
    return;
  }
  onAllowed();
}

function theoryView() {
  requireFullAccess('theory', () => {
    travelTo('neptune');
    cleanup = openTheory(overlay, { onExit: () => show('home'), getLang: () => store.get().lang });
    overlay.scrollTop = 0;
  });
}
let sharedSeq = 0;
async function openShared(id,returnTo) {
  const seq = ++sharedSeq;
  cleanup(); show('overlay'); overlay.innerHTML = `<div class="lobby"><p class="lead">${ct('loading')}</p></div>`;
  overlay.scrollTop=0;
  try {
    const q = await community.get(id); if(seq !== sharedSeq) return;
    if(!q) throw Error('not_found');
    const set = toSet(q); set.notice = ct(set.approved ? 'verified' : 'unapproved'); openSet(set,returnTo);
  } catch {
    if(seq !== sharedSeq) return;
    overlay.innerHTML = `<div class="lobby"><div class="lobby-card"><h1 class="pix big">${ct('unavailable')}</h1><button class="cta" id="sharedBack">${ct('back')}</button></div></div>`;
    overlay.querySelector('#sharedBack').onclick = returnTo || (() => show('home'));
  }
}
function sharedFromHash() { const m=location.hash.match(/^#quiz=([^&]+)$/); if(m) {try {return decodeURIComponent(m[1]);} catch {}} return null; }
function orbitFromHash() { const m=location.hash.match(/^#orbit=([^&]+)$/i); if(m) {try {return findClientOrbit(decodeURIComponent(m[1]));} catch {}} return null; }
function setClientOrbit(orbit) {
  activeClientOrbit = orbit || null;
  saveActiveClientOrbit(activeClientOrbit?.code || '');
  saturn?.setItems(buildCards());
  if (!overlay.hidden) saturn?.pause();
  renderChrome();
}
function enter() {
  const orbit = orbitFromHash();
  if (orbit) { setClientOrbit(orbit); show('home'); return; }
  const id = sharedFromHash(); id ? openShared(id) : show('home');
}

function openMistakesView() {
  requireFullAccess('mistakes', () => {
    sfx.click(); cleanup();
    cleanup = openMistakes(overlay, { onExit: () => show('home'), onFix: () => openFixView(openMistakesView) });
    overlay.scrollTop = 0;
  });
}
function openFixView(returnTo) {
  requireFullAccess('mistakes', () => openSet(fixSet(), returnTo));
}
function openBoardView() {
  if (!store.get().nick) return openNickView(true, openBoardView);
  travelTo('earth'); sfx.click(); cleanup(); show('overlay');
  cleanup = activeClientOrbit
    ? openClientBoard(overlay, activeClientOrbit, { onExit: () => show('home'), onNick: () => openNickView(false, openBoardView) })
    : openBoard(overlay, { onExit: () => show('home'), onNick: () => openNickView(false, openBoardView) });
}
function clientOrbitView() {
  sfx.click(); cleanup(); show('overlay');
  cleanup = openClientOrbitMenu(overlay, {
    activeOrbit: activeClientOrbit,
    onSelectOrbit: (orbit) => { setClientOrbit(orbit); show('home'); },
    onExitOrbit: () => {
      setClientOrbit(null);
      if (orbitFromHash()) history.replaceState(null, '', location.pathname + location.search);
      show('home');
    },
    onOpenBoard: openBoardView,
    onExit: () => show('home'),
  });
  overlay.scrollTop = 0;
}
function membershipView({ reason, onExit } = {}) {
  cleanup(); show('overlay'); overlay.scrollTop=0;
  cleanup=openSubscriptions(overlay,{reason,onExit:onExit || (()=>show('home')),onNick:()=>openNickView(false,()=>membershipView({reason,onExit})),onUpdated:renderChrome});
}
function openNickView(first, after) {
  cleanup(); show('overlay');
  const done = () => { refreshMembership().catch(()=>{}); if (after) after(); else show('home'); };
  cleanup = openNick(overlay, { first, onDone: done, onExit: done, onRestore:membershipView });
}

// сборка
setUi(uiLang());
const items = buildCards();
saturn = initSaturn({ stage: $('#stage'), canvas: $('#saturn'), back: $('#layerBack'), front: $('#layerFront'), items });
initGalactus($('#galactus'));
intro = initIntro({ home, saturn, store, onBoard: openBoardView, onCreate: builderView });
entry = initEntry({ home, saturn, store,
  onContinue: () => {
    renderChrome();
    if (!store.get().introSeen && !store.get().nick) intro.show();
    else $('#mainCta').focus({preventScroll:true});
  },
  onAuthenticated: () => { refreshMembership().catch(()=>{}); renderChrome(); },
});
renderChrome();
$('#mainCta').addEventListener('click', () => openSet(primarySet()));
$('#saturnHit').addEventListener('click', () => openSet(primarySet()));
document.addEventListener('click', (e) => {
  const l = e.target.closest('[data-lang]'); if (l) { store.set({ lang: l.dataset.lang }); renderChrome(); sfx.click(); }
  if (e.target.closest('#soundBtn')) { store.set({ sound: !store.get().sound }); renderChrome(); sfx.click(); }
  if (e.target.closest('#fixBtn')) openFixView();
  if (e.target.closest('#mistBtn') || e.target.closest('#mistLink')) openMistakesView();
  if (e.target.closest('#boardBtn')) openBoardView();
  if (e.target.closest('#clientOrbitBtn')) clientOrbitView();
  if (e.target.closest('#membershipBtn')) membershipView();
  if (e.target.closest('#accountBtn')) entry.show();
  if (e.target.closest('#createQuizBtn')) builderView();
  if (e.target.closest('#communityBtn')) communityView();
  if (e.target.closest('#theoryBtn')) theoryView();
  if (e.target.closest('#orbitSpark')) {
    const burst=$('#orbitBurst'); burst.replaceChildren(); sfx.power();
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches) for(let i=0;i<20;i++){
      const spark=document.createElement('i'), a=i/20*Math.PI*2, r=Math.min(innerWidth*.34,360)+(i%3)*Math.min(innerWidth*.08,80);
      spark.style.setProperty('--sx',`${Math.cos(a)*r}px`); spark.style.setProperty('--sy',`${Math.sin(a)*r}px`);
      spark.style.setProperty('--delay',`${(i%4)*45}ms`); burst.append(spark);
    }
    $('#signalText').textContent=uiLang()==='kk'?'Орбита сен үшін жарқырайды!':'Эта орбита сияет для тебя!';
    setTimeout(()=>{burst.replaceChildren();renderChrome();},1700);
  }
  if (e.target.closest('#nickBtn')) { sfx.click(); openNickView(false); }
});
document.querySelector('.brand').addEventListener('click', (e) => e.preventDefault());
document.body.classList.add('ready');
if (sharedFromHash() || orbitFromHash()) {
  if (orbitFromHash()) enter();
  else if (!store.get().nick) openNickView(true, enter); else enter();
} else if (!location.hash && !store.get().entrySeen && !store.get().introSeen && !store.get().nick) entry.show();
else if (!location.hash && !store.get().introSeen && !store.get().nick) intro.show();
window.addEventListener('hashchange', () => {
  entry.dismiss({proceed:false});
  intro.dismiss({ focus: false });
  if (!store.get().nick && sharedFromHash()) openNickView(true, enter); else enter();
});
// Approved community quizzes alone can join the Saturn orbit.
community.approved().then(async rows => {
  const quizzes = await Promise.all(rows.slice(0, 4).map(q => community.get(q.id)));
  communitySets = quizzes.filter(Boolean).map(toSet);
  if (!communitySets.length || activeClientOrbit) return;
  saturn.setItems(buildCards());
  if(!overlay.hidden) saturn.pause();
  renderChrome();
}).catch(()=>{});
document.addEventListener('membershipchange',renderChrome);
document.addEventListener('accountchange',renderChrome);
refreshMembership().catch(()=>{});
refreshAccount().catch(()=>{});
console.info(`MenGold: ${QUESTIONS.length} questions loaded`);
