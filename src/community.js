import { badges, membership, st, refreshMembership } from './subscriptions.js';
import { getUi, t } from './i18n.js';
import { community } from './net.js';
import { ensureClaimed } from './board.js';
import { initMercury } from './mercury.js';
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
  copy:'Скопировать ссылку', copied:'Ссылка скопирована', play:'Пройти квиз', error:'Нет связи с сервером. Проверь интернет и попробуй ещё раз.',
  limit:'На сегодня лимит исчерпан: 3 квиза. Возвращайся после 00:00 UTC.', library:'Квизы игроков', approved:'На орбите',
  mine:'Мои квизы', pending:'На проверке', rejected:'Не одобрен', empty:'Орбита ждёт твоего квиза.', loading:'Принимаем сигнал…',
  retry:'Повторить', author:'Автор', count:'вопросов', unapproved:'Авторский квиз · ещё не проверен MenGold. Очки не идут в лидерборд.',
  verified:'Одобрен MenGold · очки идут в лидерборд.', unavailable:'Квиз не найден или снят с публикации.', create:'Создать квиз',
  cancelClear:'Удалить черновик с этого устройства?', options:'Ответы: заполни от 2 до 5. Выбери кружком верный.',
  titleError:'Название: от 3 до 60 символов.', descriptionError:'Описание: не более 240 символов.',
  questionError:'Текст вопроса: от 5 до 500 символов.', answersError:'Заполни от 2 до 5 ответов, каждый — до 200 символов.',
  duplicateError:'Ответы не должны повторяться.', correctError:'Выбери заполненный верный ответ.',
  explanationError:'Объяснение: не более 500 символов.', addAnswer:'Добавить ответ', removeAnswer:'Удалить ответ',
  storageError:'Не удалось сохранить черновик. Не закрывай страницу: проверь свободное место и доступ к хранилищу.',
  invalidServer:'Сервер не принял квиз. Проверь: название 3–60 символов, вопросы 5–500, ответы 1–200, 3–30 вопросов и 2–5 разных ответов.',
  playerError:'Не удалось подтвердить никнейм. Вернись на орбиту и укажи никнейм заново.',
  copyManual:'Не удалось скопировать автоматически. Выдели ссылку и скопируй её вручную.',
  loadError:'Не удалось загрузить квизы. Проверь интернет и попробуй ещё раз.',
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
  copy:'Сілтемені көшіру', copied:'Сілтеме көшірілді', play:'Квизден өту', error:'Сервермен байланыс жоқ. Интернетті тексеріп, қайта көр.',
  limit:'Бүгінгі 3 квиз шегіне жеттің. 00:00 UTC-ден кейін орал.', library:'Ойыншылар квиздері', approved:'Орбитада',
  mine:'Менің квиздерім', pending:'Тексеруде', rejected:'Мақұлданбады', empty:'Орбита сенің квизіңді күтеді.', loading:'Сигнал қабылдануда…',
  retry:'Қайталау', author:'Автор', count:'сұрақ', unapproved:'Авторлық квиз · MenGold әлі тексермеді. Ұпай көшбасшыларға қосылмайды.',
  verified:'MenGold мақұлдаған · ұпай көшбасшыларға қосылады.', unavailable:'Квиз табылмады немесе жарияланымнан алынды.', create:'Квиз жасау',
  cancelClear:'Осы құрылғыдағы қараламаны жою керек пе?', options:'2–5 жауапты толтыр. Дұрыс жауапты дөңгелекпен белгіле.',
  titleError:'Атау 3–60 таңбадан тұруы керек.', descriptionError:'Сипаттама 240 таңбадан аспауы керек.',
  questionError:'Сұрақ мәтіні 5–500 таңбадан тұруы керек.', answersError:'2–5 жауапты толтыр. Әр жауап 200 таңбадан аспауы керек.',
  duplicateError:'Жауаптар қайталанбауы керек.', correctError:'Толтырылған дұрыс жауапты таңда.',
  explanationError:'Түсініктеме 500 таңбадан аспауы керек.', addAnswer:'Жауап қосу', removeAnswer:'Жауапты жою',
  storageError:'Қаралама сақталмады. Бетті жаппа: бос орын мен сақтау рұқсатын тексер.',
  invalidServer:'Сервер квизді қабылдамады. Тексер: атау 3–60 таңба, сұрақ 5–500, жауап 1–200, 3–30 сұрақ және 2–5 түрлі жауап.',
  playerError:'Никнеймді растау мүмкін болмады. Орбитаға оралып, никнеймді қайта енгіз.',
  copyManual:'Автоматты түрде көшіру мүмкін болмады. Сілтемені белгілеп, қолмен көшір.',
  loadError:'Квиздерді жүктеу мүмкін болмады. Интернетті тексеріп, қайта көр.',
};
export const ct = k => (getUi() === 'kk' ? kk : ru)[k] || ru[k] || k;
const DRAFT = 'mengold.quizDraft.v1';
const blank = () => ({ q:'', options:['',''], answer:-1, explanation:'' });
const fresh = () => ({ editorVersion:2, title:'', description:'', language:getUi(), questions:[blank(),blank(),blank()] });
function draft() {
  try {
    const d = JSON.parse(localStorage.getItem(DRAFT));
    if (!d || typeof d.title !== 'string' || typeof d.description !== 'string' || !['ru','kk'].includes(d.language) ||
      !Array.isArray(d.questions) || d.questions.length < 3 || d.questions.length > 100 ||
      !d.questions.every(q => q && typeof q.q === 'string' && typeof q.explanation === 'string' &&
        Array.isArray(q.options) && q.options.length >= 2 && q.options.length <= 5 && q.options.every(o => typeof o === 'string') &&
        Number.isInteger(q.answer) && q.answer >= -1 && q.answer < q.options.length)) return fresh();
    // Migrate the original five-slot editor without losing a chosen answer.
    if(d.editorVersion !== 2) d.questions.forEach(q => { while(q.options.length > 2 && !q.options.at(-1).trim() && q.answer !== q.options.length-1) q.options.pop(); });
    d.editorVersion=2;
    return d;
  } catch { return fresh(); }
}
export function shareUrl(id) { const u = new URL(location.href); u.hash = `quiz=${encodeURIComponent(id)}`; return u.href; }
export function toSet(q) {
  return { author:q.author, authorBadges:q.authorBadges, id:`user:${q.id}`, glyph:'planet', ru:q.title, kk:q.title, descRu:q.description, descKk:q.description, defaultCount:q.count || q.questions.length, time:25, custom:true, preview:q.preview === true, approved:q.status === 'approved', notice:q.preview ? t('preview_notice') : ct(q.status === 'approved' ? 'verified' : 'unapproved'),
    questions:q.questions.map((x,i) => ({ id:`user:${q.id}:${i}`, m:'custom', ru:{q:x.q,o:x.options}, kk:{q:x.q,o:x.options}, a:x.answer, why:x.explanation })) };
}
export function openBuilder(root, {onExit,onPlay,onBoard}) {
  let maxQuestions=membership()?.limits?.maxQuestions || 30, daily=membership()?.limits?.dailyQuizzes || 3;
  const rules=()=>st(`Ссылка работает сразу. На общую орбиту — после одобрения MenGold. До ${daily} квизов в сутки (UTC).`,`Сілтеме бірден жұмыс істейді. Ортақ орбитаға MenGold мақұлдаған соң шығады. Тәулігіне ${daily} квизге дейін (UTC).`);
  const range=()=>st(`Нужно 3–${maxQuestions} вопросов. В каждом — 2–5 разных ответов и один верный.`,`3–${maxQuestions} сұрақ қажет. Әрқайсысында 2–5 түрлі жауап және бір дұрыс жауап.`);
  let data = draft(), dead = false, busy = false, stopMercury = () => {}, saved = true;
  const save = () => {
    try { localStorage.setItem(DRAFT, JSON.stringify(data)); saved=true; } catch { saved=false; }
    const note=root.querySelector('#draftStatus');
    if(note) { note.textContent=ct(saved?'saved':'storageError'); note.dataset.tone=saved?'':'bad'; }
  };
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
    root.querySelectorAll('[aria-invalid]').forEach(el=>{el.removeAttribute('aria-invalid');el.removeAttribute('aria-describedby');});
    root.querySelectorAll('.builder-field-error').forEach(el=>el.remove());
    let first;
    const fail=(el,key,prefix='')=>{
      el.setAttribute('aria-invalid','true');
      const error=document.createElement('p'); error.className='builder-field-error'; error.textContent=ct(key);
      error.id=`builder-error-${root.querySelectorAll('.builder-field-error').length}`;
      el.setAttribute('aria-describedby',error.id);
      el.closest('label,.builder-options')?.after(error);
      if(!first) first={el,message:prefix+ct(key)};
    };
    if(p.title.length<3 || p.title.length>60) fail(root.querySelector('[name=title]'),'titleError');
    if(p.description.length>240) fail(root.querySelector('[name=description]'),'descriptionError');
    if(p.questions.length<3 || p.questions.length>maxQuestions) {status(range(),'bad');return false;}
    p.questions.forEach((q,i)=>{
      const field=root.querySelectorAll('.builder-question')[i], prefix=`${ct('question')} ${i+1}: `;
      if(q.q.length<5 || q.q.length>500) fail(field.querySelector('[name=q]'),'questionError',prefix);
      const opts=[...field.querySelectorAll('[name=option]')];
      const empty=opts.find(x=>!x.value.trim() || x.value.trim().length>200);
      if(q.options.length<2 || q.options.length>5 || empty) fail(empty || opts[0],'answersError',prefix);
      else if(new Set(q.options.map(x=>x.toLowerCase())).size!==q.options.length) fail(opts[0],'duplicateError',prefix);
      if(q.answer<0) fail(field.querySelector('[type=radio]'),'correctError',prefix);
      if(q.explanation.length>500) fail(field.querySelector('[name=explanation]'),'explanationError',prefix);
    });
    if(first) {status(first.message,'bad');first.el.focus();first.el.scrollIntoView({block:'center'});return false;}
    return true;
  }
  function status(message,tone='') { const el=root.querySelector('#builderStatus'); el.textContent=message;el.dataset.tone=tone; }
  function draw() {
    stopMercury();
    root.innerHTML = `<div class="studio"><header class="studio-head"><div class="studio-head-actions"><button class="ghost" data-act="exit">← ${ct('back')}</button><button class="ghost" data-act="board">${t('board')}</button></div><span class="eyebrow">MenGold / ${ct('studio')}</span></header>
      <div class="studio-grid"><aside class="studio-intro"><div class="mercury-model" aria-hidden="true"><canvas id="mercury"></canvas></div><p class="mercury-caption"><b>Меркурий</b><span>${getUi()==='kk'?'Идеялар осында туады':'Здесь рождаются идеи'}</span></p>
        <h1 class="pix">${ct('title').replace('\n','<br>')}</h1><p class="lead">${ct('intro')}</p><p class="studio-rules">${rules()}</p></aside>
      <form class="builder-form" novalidate><p class="hint builder-save" id="draftStatus" role="status" data-tone="${saved?'':'bad'}">${ct(saved?'saved':'storageError')}</p><div class="builder-basics">
        <label>${ct('name')}<input name="title" minlength="3" maxlength="60" required value="${esc(data.title)}" placeholder="${getUi()==='kk'?'Мысалы, ғарыш туралы':'Например, всё о космосе'}"></label>
        <label>${ct('desc')}<textarea name="description" maxlength="240" rows="2">${esc(data.description)}</textarea></label>
        <label>${ct('lang')}<select name="language"><option value="ru" ${data.language==='ru'?'selected':''}>Русский</option><option value="kk" ${data.language==='kk'?'selected':''}>Қазақша</option></select></label></div>
        <div class="builder-section"><h2>${ct('questions')} <span class="pix">${data.questions.length}/${maxQuestions}</span></h2><p class="hint">${range()}</p></div>
        <div>${data.questions.map((q,i)=>`<fieldset class="builder-question"><legend><span class="pix">${String(i+1).padStart(2,'0')}</span> ${ct('question')}</legend>
          <label>${ct('text')}<textarea name="q" minlength="5" maxlength="500" rows="2" required>${esc(q.q)}</textarea></label><p class="hint">${ct('options')}</p>
          <div class="builder-options">${q.options.map((o,j)=>`<div class="builder-option"><input type="radio" name="correct-${i}" value="${j}" ${q.answer===j?'checked':''} aria-label="${ct('correct')} ${j+1}"><input name="option" maxlength="200" value="${esc(o)}" aria-label="${ct('answer')} ${j+1}" placeholder="${ct('answer')} ${j+1} *">${q.options.length>2?`<button type="button" class="mini answer-remove" data-option-remove="${i}:${j}" aria-label="${ct('removeAnswer')} ${j+1}">×</button>`:''}</div>`).join('')}</div>
          <button type="button" class="mini answer-add" data-option-add="${i}" ${q.options.length>=5?'disabled':''}>+ ${ct('addAnswer')}</button>
          <label>${ct('explanation')}<textarea name="explanation" maxlength="500" rows="2">${esc(q.explanation)}</textarea></label>
          ${data.questions.length>3?`<button type="button" class="mini builder-delete" data-remove="${i}">${ct('remove')} ×</button>`:''}</fieldset>`).join('')}</div>
        <button type="button" class="ghost builder-add" data-act="add" ${data.questions.length>=maxQuestions?'disabled':''}>+ ${ct('add')}</button>
        <p id="builderStatus" class="builder-status" role="status"></p><div class="builder-actions"><button class="cta" type="submit">${ct('publish')} ↗</button><button class="ghost" type="button" data-act="preview">${ct('preview')}</button></div>
        <button type="button" class="mini builder-clear" data-act="clear">${ct('clear')}</button>
      </form></div></div>`;
    stopMercury = initMercury(root.querySelector('#mercury'));
    root.querySelector('form').addEventListener('input',collect);
    root.querySelector('form').addEventListener('change',collect);
    root.querySelector('form').onsubmit = async e => {
      e.preventDefault(); if(busy) return; const p = payload(); if(!validate(p)) return;
      busy=true; const form=root.querySelector('form'); form.inert=true; form.setAttribute('aria-busy','true'); status(ct('busy'));
      try {
        await ensureClaimed(); const id=await community.create(p); if(dead) return;
        try { localStorage.removeItem(DRAFT); } catch {}
        stopMercury(); showPublished(root,id,{onExit,onPlay}); root.scrollTop=0;
      } catch(e) {
        if(dead) return; busy=false; form.inert=false; form.removeAttribute('aria-busy');
        status(e.code==='daily_limit'?st(`На сегодня лимит исчерпан: ${daily} квиза. Возвращайся после 00:00 UTC.`,`Бүгінгі ${daily} квиз шектеуі бітті. 00:00 UTC-ден кейін орал.`):ct(({daily_limit:'limit',invalid_quiz:'invalidServer',no_player:'playerError',nick_taken:'playerError',nick_invalid:'playerError'})[e.code] || 'error').replace('3–30',`3–${maxQuestions}`),'bad');
        root.querySelector('#builderStatus').scrollIntoView({block:'center'});
      }
    };
  }
  root.onclick = e => {
    const b=e.target.closest('button'); if(!b || busy) return;
    if(b.dataset.act==='exit') onExit();
    if(b.dataset.act==='board') onBoard?.();
    const redraw=(selector)=>{const scroll=root.scrollTop;save();draw();root.scrollTop=scroll;root.querySelector(selector)?.focus();};
    if(b.dataset.act==='add' && data.questions.length<maxQuestions) { collect(); data.questions.push(blank()); redraw('.builder-question:last-child [name=q]'); root.querySelector('.builder-question:last-child').scrollIntoView({block:'center'}); }
    if(b.dataset.remove!=null && data.questions.length>3) { collect(); const i=+b.dataset.remove; data.questions.splice(i,1); redraw(`.builder-question:nth-child(${Math.min(i+1,data.questions.length)}) [name=q]`); }
    if(b.dataset.optionAdd!=null) { collect(); const i=+b.dataset.optionAdd; if(data.questions[i].options.length<5) {data.questions[i].options.push('');redraw(`.builder-question:nth-child(${i+1}) .builder-option:last-child [name=option]`);} }
    if(b.dataset.optionRemove!=null) {
      collect(); const [i,j]=b.dataset.optionRemove.split(':').map(Number), q=data.questions[i];
      if(q.options.length>2) {q.options.splice(j,1);q.answer=q.answer===j?-1:q.answer>j?q.answer-1:q.answer;redraw(`.builder-question:nth-child(${i+1}) [name=option]`);}
    }
    if(b.dataset.act==='clear' && confirm(ct('cancelClear'))) { data=fresh(); save(); draw();root.scrollTop=0;root.querySelector('[name=title]').focus(); }
    if(b.dataset.act==='preview') {
      const p=payload(); if(!validate(p)) return;
      onPlay(toSet({...p,id:'preview',status:'pending',preview:true}));
    }
  };
  draw();
  refreshMembership().then(p=>{
    if(dead || busy || !p?.limits || (maxQuestions===p.limits.maxQuestions && daily===p.limits.dailyQuizzes))return;
    collect();maxQuestions=p.limits.maxQuestions;daily=p.limits.dailyQuizzes;draw();
  }).catch(()=>{});
  return ()=>{dead=true; stopMercury(); root.onclick=null;};
}
function showPublished(root,id,{onExit,onPlay}) {
  const link=shareUrl(id);
  root.innerHTML=`<section class="launch-success"><div class="launch-orbit" aria-hidden="true">${glyphSvg('planet',25)}<i>✦</i></div><p class="eyebrow">MenGold / ${ct('studio')}</p><h1 class="pix big">${ct('done')}</h1><p class="lead">${ct('share')}</p><label class="share-label">${ct('copy')}<input id="shareLink" value="${esc(link)}" readonly></label><p role="status" id="copyStatus"></p><div class="row wrap"><button class="cta" data-act="copy">${ct('copy')}</button><button class="ghost" data-act="play">${ct('play')}</button><button class="ghost" data-act="exit">${ct('back')}</button></div></section>`;
  root.onclick=async e=>{
    const act=e.target.closest('button')?.dataset.act;
    if(act==='exit') onExit();
    if(act==='copy') { const input=root.querySelector('#shareLink'), note=root.querySelector('#copyStatus'); input.select(); try {await navigator.clipboard.writeText(link); if(note.isConnected) note.textContent=ct('copied');} catch {if(input.isConnected) {input.focus();input.select();note.textContent=ct('copyManual');}} }
    if(act==='play') onPlay(id);
  };
}
export function openCommunity(root,{onExit,onPlay,onCreate,tab:initialTab='approved'}) {
  let tab=initialTab, dead=false, seq=0;
  root.innerHTML=`<section class="community-page"><header class="studio-head"><button class="ghost" data-act="exit">← ${ct('back')}</button><button class="cta" data-act="create">+ ${ct('create')}</button></header><p class="eyebrow">MenGold / COMMUNITY</p><h1 class="pix big">${ct('library')}</h1><div class="community-tabs"><button class="chip on" data-tab="approved">${ct('approved')}</button><button class="chip" data-tab="mine">${ct('mine')}</button></div><div class="community-list" role="status"></div></section>`;
  async function load(){
    root.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('on',x.dataset.tab===tab));
    const my=++seq, list=root.querySelector('.community-list'); list.innerHTML=`<p class="lead">${ct('loading')}</p>`;
    try { if(tab==='mine') await ensureClaimed(); const rows=await community[tab](); if(dead || my!==seq) return;
      list.innerHTML=rows.length?rows.map(q=>`<article class="community-item"><div class="community-glyph" aria-hidden="true">${glyphSvg('planet',7)}</div><div><p class="hint">${ct(q.status)} · ${q.language==='kk'?'ҚАЗ':'RU'} · ${q.count} ${ct('count')}</p><h2>${esc(q.title)}</h2><p>${esc(q.description)}</p><small>${ct('author')}: ${esc(q.author)} ${badges({badges:q.authorBadges})}</small></div><div class="community-item-actions">${q.status!=='rejected'?`<button class="ghost" data-id="${esc(q.id)}">▶ ${ct('play')}</button><button class="mini" data-copy="${esc(q.id)}">${ct('copy')}</button>`:''}</div></article>`).join(''):`<div class="community-empty">${glyphSvg('planet',15)}<p class="lead">${ct('empty')}</p><button class="cta" data-act="create">+ ${ct('create')}</button></div>`;
    } catch {if(!dead && my===seq) list.innerHTML=`<p>${ct('loadError')}</p><button class="ghost" data-act="retry">${ct('retry')}</button>`;}
  }
  root.onclick=async e=>{
    const b=e.target.closest('button'); if(!b) return;
    if(b.dataset.act==='exit') onExit(); if(b.dataset.act==='create') onCreate(); if(b.dataset.act==='retry') load();
    if(b.dataset.id) onPlay(b.dataset.id,tab);
    if(b.dataset.copy) {try{await navigator.clipboard.writeText(shareUrl(b.dataset.copy));b.textContent=ct('copied');}catch{prompt(ct('copy'),shareUrl(b.dataset.copy));}}
    if(b.dataset.tab){tab=b.dataset.tab;root.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('on',x===b));load();}
  };
  load(); return ()=>{dead=true;root.onclick=null;};
}
