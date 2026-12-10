import { getUi, t } from './i18n.js';
import { community } from './net.js';
import { ensureClaimed } from './board.js';
import { initMercury } from './mercury.js';
import { store } from './store.js';
import { glyphSvg } from './quiz/quiz.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ru = {
  studio:'Квиз-студия', title:'Твоя идея.\nТвоя орбита.', intro:'Создай квиз и брось вызов друзьям.',
  rules:'Ссылка работает сразу. На общую орбиту — после одобрения MenGold. До 3 квизов в сутки (UTC).',
  name:'Название квиза', desc:'Коротко о квизе', lang:'Язык вопросов', questions:'Вопросы', question:'Вопрос',
  text:'Текст вопроса', answer:'Вариант ответа', correct:'Верный ответ', explanation:'Объяснение (необязательно)',
  add:'Добавить вопрос', remove:'Удалить', publish:'Получить ссылку', preview:'Проверить квиз', back:'На орбиту',
  saved:'Черновик сохраняется на этом устройстве', clear:'Очистить черновик', min:'Нужно 3–30 вопросов. В каждом — 2–5 разных ответов и один верный.',
  invalid:'Заполни название, вопросы и ответы. Отметь один верный ответ в каждом вопросе.', busy:'Вывожу на орбиту…',
  done:'Квиз запущен!', share:'Отправь ссылку друзьям. MenGold проверит квиз для общей орбиты.',
  copy:'Скопировать ссылку', copied:'Ссылка скопирована', play:'Пройти квиз', error:'Нет связи с сервером. Черновик сохранён — попробуй ещё раз.',
  limit:'На сегодня лимит исчерпан: 3 квиза. Возвращайся после 00:00 UTC.', library:'Квизы игроков', approved:'На орбите',
  mine:'Мои квизы', pending:'На проверке', rejected:'Не одобрен', empty:'Орбита ждёт твоего квиза.', loading:'Принимаем сигнал…',
  retry:'Повторить', author:'Автор', count:'вопросов', unapproved:'Авторский квиз · ещё не проверен MenGold. Очки не идут в лидерборд.',
  verified:'Одобрен MenGold · очки идут в лидерборд.', unavailable:'Квиз не найден или снят с публикации.', create:'Создать квиз',
  cancelClear:'Удалить черновик с этого устройства?', options:'Ответы: заполни от 2 до 5. Выбери кружком верный.',
};
const kk = {
  studio:'Квиз студиясы', title:'Сенің идеяң.\nСенің орбитаң.', intro:'Квиз жасап, достарыңды сына.',
  rules:'Сілтеме бірден жұмыс істейді. Ортақ орбитаға — MenGold мақұлдаған соң. Күніне 3 квизге дейін (UTC).',
  name:'Квиз атауы', desc:'Квиз туралы қысқаша', lang:'Сұрақ тілі', questions:'Сұрақтар', question:'Сұрақ',
  text:'Сұрақ мәтіні', answer:'Жауап нұсқасы', correct:'Дұрыс жауап', explanation:'Түсініктеме (міндетті емес)',
  add:'Сұрақ қосу', remove:'Жою', publish:'Сілтеме алу', preview:'Квизді тексеру', back:'Орбитаға',
  saved:'Қаралама осы құрылғыда сақталады', clear:'Қараламаны тазарту', min:'3–30 сұрақ қажет. Әрқайсысында 2–5 түрлі жауап және бір дұрыс жауап.',
  invalid:'Атауды, сұрақтарды және жауаптарды толтыр. Әр сұрақта дұрыс жауапты белгіле.', busy:'Орбитаға шығарамыз…',
  done:'Квиз іске қосылды!', share:'Сілтемені достарыңа жібер. MenGold ортақ орбита үшін квизді тексереді.',
  copy:'Сілтемені көшіру', copied:'Сілтеме көшірілді', play:'Квизден өту', error:'Сервермен байланыс жоқ. Қаралама сақталды — қайта көр.',
  limit:'Бүгінгі 3 квиз шегіне жеттің. 00:00 UTC-ден кейін орал.', library:'Ойыншылар квиздері', approved:'Орбитада',
  mine:'Менің квиздерім', pending:'Тексеруде', rejected:'Мақұлданбады', empty:'Орбита сенің квизіңді күтеді.', loading:'Сигнал қабылдануда…',
  retry:'Қайталау', author:'Автор', count:'сұрақ', unapproved:'Авторлық квиз · MenGold әлі тексермеді. Ұпай көшбасшыларға қосылмайды.',
  verified:'MenGold мақұлдаған · ұпай көшбасшыларға қосылады.', unavailable:'Квиз табылмады немесе жарияланымнан алынды.', create:'Квиз жасау',
  cancelClear:'Осы құрылғыдағы қараламаны жою керек пе?', options:'2–5 жауапты толтыр. Дұрыс жауапты дөңгелекпен белгіле.',
};
export const ct = k => (getUi() === 'kk' ? kk : ru)[k] || ru[k] || k;
const DRAFT = 'mengold.quizDraft.v1';
const blank = () => ({ q:'', options:['','','','',''], answer:0, explanation:'' });
const fresh = () => ({ title:'', description:'', language:getUi(), questions:[blank(),blank(),blank()] });
function draft() { try { const d = JSON.parse(localStorage.getItem(DRAFT)); if (d && Array.isArray(d.questions) && d.questions.length >= 3 && d.questions.length <= 30) return d; } catch {} return fresh(); }
export function shareUrl(id) { const u = new URL(location.href); u.hash = `quiz=${encodeURIComponent(id)}`; return u.href; }
export function toSet(q) {
  return { id:`user:${q.id}`, glyph:'planet', ru:q.title, kk:q.title, descRu:q.description, descKk:q.description, defaultCount:q.count || q.questions.length, time:25, custom:true, approved:q.status === 'approved', notice:ct(q.status === 'approved' ? 'verified' : 'unapproved'),
    questions:q.questions.map((x,i) => ({ id:`user:${q.id}:${i}`, m:'custom', ru:{q:x.q,o:x.options}, kk:{q:x.q,o:x.options}, a:x.answer, why:x.explanation })) };
}
export function openBuilder(root, {onExit,onPlay,onBoard}) {
  let data = draft(), dead = false, busy = false, stopMercury = () => {};
  const save = () => { try { localStorage.setItem(DRAFT, JSON.stringify(data)); } catch {} };
  function collect() {
    data.title = root.querySelector('[name=title]').value;
    data.description = root.querySelector('[name=description]').value;
    data.language = root.querySelector('[name=language]').value;
    data.questions = [...root.querySelectorAll('.builder-question')].map(el => ({ q:el.querySelector('[name=q]').value, options:[...el.querySelectorAll('[name=option]')].map(x=>x.value), answer:+(el.querySelector('input[type=radio]:checked')?.value ?? -1), explanation:el.querySelector('[name=explanation]').value }));
    save();
  }
  function payload() {
    collect();
    return { title:data.title.trim(), description:data.description.trim(), language:data.language, questions:data.questions.map(x => {
      const filled = x.options.map((s,i)=>({s:s.trim(),i})).filter(x=>x.s);
      return { q:x.q.trim(), options:filled.map(x=>x.s), answer:filled.findIndex(o=>o.i===x.answer), explanation:x.explanation.trim() };
    }) };
  }
  function validate(p) {
    return p.title.length >= 3 && p.questions.every(q=>q.q.length >= 5 && q.options.length >= 2 && q.answer >= 0 && new Set(q.options.map(x=>x.toLowerCase())).size===q.options.length);
  }
  function status(message) { root.querySelector('#builderStatus').textContent = message; }
  function draw() {
    stopMercury();
    root.innerHTML = `<div class="studio"><header class="studio-head"><div class="studio-head-actions"><button class="ghost" data-act="exit">← ${ct('back')}</button><button class="ghost" data-act="board">${t('board')}</button></div><span class="eyebrow">MenGold / ${ct('studio')}</span></header>
      <div class="studio-grid"><aside class="studio-intro"><div class="mercury-model" aria-hidden="true"><canvas id="mercury"></canvas></div><p class="mercury-caption"><b>Меркурий</b><span>${getUi()==='kk'?'Идеялар осында туады':'Здесь рождаются идеи'}</span></p>
        <h1 class="pix">${ct('title').replace('\n','<br>')}</h1><p class="lead">${ct('intro')}</p><p class="studio-rules">${ct('rules')}</p><p class="hint">${ct('saved')}</p></aside>
      <form class="builder-form"><div class="builder-basics">
        <label>${ct('name')}<input name="title" minlength="3" maxlength="60" required value="${esc(data.title)}" placeholder="${getUi()==='kk'?'Мысалы, ғарыш туралы':'Например, всё о космосе'}"></label>
        <label>${ct('desc')}<textarea name="description" maxlength="240" rows="2">${esc(data.description)}</textarea></label>
        <label>${ct('lang')}<select name="language"><option value="ru" ${data.language==='ru'?'selected':''}>Русский</option><option value="kk" ${data.language==='kk'?'selected':''}>Қазақша</option></select></label></div>
        <div class="builder-section"><h2>${ct('questions')} <span class="pix">${data.questions.length}/30</span></h2><p class="hint">${ct('min')}</p></div>
        <div>${data.questions.map((q,i)=>`<fieldset class="builder-question"><legend><span class="pix">${String(i+1).padStart(2,'0')}</span> ${ct('question')}</legend>
          <label>${ct('text')}<textarea name="q" minlength="5" maxlength="500" rows="2" required>${esc(q.q)}</textarea></label><p class="hint">${ct('options')}</p>
          <div class="builder-options">${Array.from({length:5},(_,j)=>`<div class="builder-option"><input type="radio" name="correct-${i}" value="${j}" ${q.answer===j?'checked':''} aria-label="${ct('correct')} ${j+1}"><input name="option" maxlength="200" value="${esc(q.options[j] || '')}" aria-label="${ct('answer')} ${j+1}" placeholder="${ct('answer')} ${j+1}${j<2?' *':''}"></div>`).join('')}</div>
          <label>${ct('explanation')}<textarea name="explanation" maxlength="500" rows="2">${esc(q.explanation)}</textarea></label>
          ${data.questions.length>3?`<button type="button" class="mini builder-delete" data-remove="${i}">${ct('remove')} ×</button>`:''}</fieldset>`).join('')}</div>
        <button type="button" class="ghost builder-add" data-act="add" ${data.questions.length>=30?'disabled':''}>+ ${ct('add')}</button>
        <p id="builderStatus" class="builder-status" role="status"></p><div class="builder-actions"><button class="cta" type="submit">${ct('publish')} ↗</button><button class="ghost" type="button" data-act="preview">${ct('preview')}</button></div>
        <button type="button" class="mini builder-clear" data-act="clear">${ct('clear')}</button>
      </form></div></div>`;
    stopMercury = initMercury(root.querySelector('#mercury'));
    root.querySelector('form').addEventListener('input',collect);
    root.querySelector('form').addEventListener('change',collect);
    root.querySelector('form').onsubmit = async e => {
      e.preventDefault(); if(busy) return; const p = payload(); if(!validate(p)) return status(ct('invalid'));
      busy=true; const go=root.querySelector('[type=submit]'); go.disabled=true; status(ct('busy'));
      try {
        await ensureClaimed(); const id=await community.create(p); if(dead) return;
        localStorage.removeItem(DRAFT); stopMercury(); showPublished(root,id,{onExit,onPlay});
      } catch(e) { if(dead) return; busy=false; go.disabled=false; status(ct(e.code==='daily_limit'?'limit':'error')); }
    };
  }
  root.onclick = e => {
    const b=e.target.closest('button'); if(!b || busy) return;
    if(b.dataset.act==='exit') onExit();
    if(b.dataset.act==='board') onBoard?.();
    if(b.dataset.act==='add') { collect(); data.questions.push(blank()); draw(); [...root.querySelectorAll('.builder-question')].at(-1).scrollIntoView({block:'center'}); }
    if(b.dataset.remove!=null) { collect(); data.questions.splice(+b.dataset.remove,1); save(); draw(); }
    if(b.dataset.act==='clear' && confirm(ct('cancelClear'))) { data=fresh(); save(); draw(); }
    if(b.dataset.act==='preview') {
      const p=payload(); if(!validate(p)) return status(ct('invalid'));
      onPlay(toSet({...p,id:'preview',status:'pending'}),()=>openBuilder(root,{onExit,onPlay}));
    }
  };
  draw(); return ()=>{dead=true; stopMercury(); root.onclick=null;};
}
function showPublished(root,id,{onExit,onPlay}) {
  const link=shareUrl(id);
  root.innerHTML=`<section class="launch-success"><div class="launch-orbit" aria-hidden="true">${glyphSvg('planet',25)}<i>✦</i></div><p class="eyebrow">MenGold / ${ct('studio')}</p><h1 class="pix big">${ct('done')}</h1><p class="lead">${ct('share')}</p><label class="share-label">${ct('copy')}<input id="shareLink" value="${esc(link)}" readonly></label><p role="status" id="copyStatus"></p><div class="row wrap"><button class="cta" data-act="copy">${ct('copy')}</button><button class="ghost" data-act="play">${ct('play')}</button><button class="ghost" data-act="exit">${ct('back')}</button></div></section>`;
  root.onclick=async e=>{
    const act=e.target.closest('button')?.dataset.act;
    if(act==='exit') onExit();
    if(act==='copy') { const input=root.querySelector('#shareLink'); input.select(); try {await navigator.clipboard.writeText(link); root.querySelector('#copyStatus').textContent=ct('copied');} catch {input.focus();} }
    if(act==='play') onPlay(id);
  };
}
export function openCommunity(root,{onExit,onPlay,onCreate}) {
  let tab='approved', dead=false, seq=0;
  root.innerHTML=`<section class="community-page"><header class="studio-head"><button class="ghost" data-act="exit">← ${ct('back')}</button><button class="cta" data-act="create">+ ${ct('create')}</button></header><p class="eyebrow">MenGold / COMMUNITY</p><h1 class="pix big">${ct('library')}</h1><div class="community-tabs"><button class="chip on" data-tab="approved">${ct('approved')}</button><button class="chip" data-tab="mine">${ct('mine')}</button></div><div class="community-list" role="status"></div></section>`;
  async function load(){
    const my=++seq, list=root.querySelector('.community-list'); list.innerHTML=`<p class="lead">${ct('loading')}</p>`;
    try { if(tab==='mine') await ensureClaimed(); const rows=await community[tab](); if(dead || my!==seq) return;
      list.innerHTML=rows.length?rows.map(q=>`<article class="community-item"><div class="community-glyph" aria-hidden="true">${glyphSvg('planet',7)}</div><div><p class="hint">${ct(q.status)} · ${q.language==='kk'?'ҚАЗ':'RU'} · ${q.count} ${ct('count')}</p><h2>${esc(q.title)}</h2><p>${esc(q.description)}</p><small>${ct('author')}: ${esc(q.author)}</small></div><div class="community-item-actions">${q.status!=='rejected'?`<button class="ghost" data-id="${esc(q.id)}">▶ ${ct('play')}</button><button class="mini" data-copy="${esc(q.id)}">${ct('copy')}</button>`:''}</div></article>`).join(''):`<div class="community-empty">${glyphSvg('planet',15)}<p class="lead">${ct('empty')}</p><button class="cta" data-act="create">+ ${ct('create')}</button></div>`;
    } catch {if(!dead && my===seq) list.innerHTML=`<p>${ct('error')}</p><button class="ghost" data-act="retry">${ct('retry')}</button>`;}
  }
  root.onclick=async e=>{
    const b=e.target.closest('button'); if(!b) return;
    if(b.dataset.act==='exit') onExit(); if(b.dataset.act==='create') onCreate(); if(b.dataset.act==='retry') load();
    if(b.dataset.id) onPlay(b.dataset.id);
    if(b.dataset.copy) {try{await navigator.clipboard.writeText(shareUrl(b.dataset.copy));b.textContent=ct('copied');}catch{prompt(ct('copy'),shareUrl(b.dataset.copy));}}
    if(b.dataset.tab){tab=b.dataset.tab;root.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('on',x===b));load();}
  };
  load(); return ()=>{dead=true;root.onclick=null;};
}
