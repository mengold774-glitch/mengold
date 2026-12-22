import { subscriptions } from './net.js';
import { store } from './store.js';
import { getUi } from './i18n.js';
import { ensureClaimed } from './board.js';
import './subscriptions.css';

const esc = s => String(s ?? '').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export const st = (ru,kk) => getUi()==='kk'?kk:ru;
export function badges(p) {
  return (p?.badges || []).filter(x=>['creator','plus','pro'].includes(x)).map(x=>`<span class="mg-badge badge-${x}" aria-label="${x==='creator'?'Creator':x==='pro'?'Pro':'Plus'}">${x==='creator'?'<span aria-hidden="true">✦</span> Creator':x==='pro'?'◆ Pro':'+ Plus'}</span>`).join('');
}
let current = null;
export const membership = () => current;
export async function refreshMembership() {
  current = await subscriptions.status();
  document.dispatchEvent(new CustomEvent('membershipchange'));
  return current;
}
export function openSubscriptions(root,{onExit,onNick,onUpdated,reason}) {
  let dead=false, data=null, busy=false;
  const say=(text,bad=false)=>{const n=root.querySelector('#memberStatus');if(n){n.textContent=text;n.dataset.tone=bad?'bad':'';}};
  function draw() {
    root.innerHTML=`<section class="membership-page">
      <header class="studio-head"><button class="ghost" data-act="exit">← ${reason ? st('К модулю','Модульге') : st('На орбиту','Орбитаға')}</button><span class="eyebrow">MenGold / ${st('ПОДПИСКА','ЖАЗЫЛЫМ')}</span></header>
      ${reason === 'full-pool' ? `<p class="member-reason" role="status"><b>Plus / Pro / Creator</b><span>${st('Весь модуль доступен с подпиской Plus или Pro, а также Creator. Бесплатно доступны 10, 20 или 30 вопросов за игру.', 'Толық модуль Plus немесе Pro жазылымымен, сондай-ақ Creator мәртебесімен қолжетімді. Тегін ойында 10, 20 немесе 30 сұрақ таңдауға болады.')}</span></p>` : ''}
      ${reason === 'theory' ? `<p class="member-reason" role="status"><b>Plus / Pro / Creator</b><span>${st('Подготовка по теории доступна подписчикам Plus и Pro, а также Creator.', 'Теорияға дайындық Plus және Pro жазылушыларына, сондай-ақ Creator-ға қолжетімді.')}</span></p>` : ''}
      ${reason === 'mistakes' ? `<p class="member-reason" role="status"><b>Plus / Pro / Creator</b><span>${st('Работа над ошибками доступна подписчикам Plus и Pro, а также Creator.', 'Қателермен жұмыс Plus және Pro жазылушыларына, сондай-ақ Creator-ға қолжетімді.')}</span></p>` : ''}
      <div class="member-heading"><div><p class="eyebrow">${st('Больше пространства для идей','Идеяларға көбірек орын')}</p><h1 class="pix">${st('Твоя орбита.','Сенің орбитаң.')}<br><span>Plus / Pro</span></h1></div><div class="member-emblem" aria-hidden="true">✦<small>MG / ${st('НОВАЯ ОРБИТА','ЖАҢА ОРБИТА')}</small></div></div>
      <p class="lead">${st('Играй бесплатно. Открывай полные модули с подпиской.','Тегін ойна. Жазылыммен толық модульдерді аш.')}</p>
      <div id="memberCurrent" class="member-current" aria-live="polite">${st('Загружаем профиль…','Профиль жүктелуде…')}</div>
      <div class="member-plans" id="memberPlans"></div>
      <p class="hint">${st('Все модули открыты бесплатно: выбирай 10, 20 или 30 вопросов за раз. Полный модуль — с Plus или Pro. Подписка также увеличивает лимиты конструктора и даёт значок. Лимиты конструктора обновляются в 00:00 UTC.','Барлық модуль ашық: тегін ойында 10, 20 немесе 30 сұрақ таңда. Толық модуль — Plus не Pro арқылы. Жазылым құрастыру шектеулерін де арттырып, белгі береді. Құрастыру шектеулері 00:00 UTC-де жаңарады.')}</p>
      <p class="member-register" ${store.get().nick?'hidden':''}>${st('Для промокода и сохранения нового профиля выбери ник. Для восстановления старого профиля ник не нужен.','Промокод пен жаңа профильді сақтау үшін ник таңда. Бұрынғы профильді қалпына келтіруге ник қажет емес.')} <button class="ghost" data-act="nick">${st('Выбрать ник','Ник таңдау')}</button></p>
      <div class="member-tools">
        <section class="member-tool"><p class="eyebrow">01 / ${st('ПРОМОКОД','ПРОМОКОД')}</p><h2>${st('Твой пропуск в Pro','Pro-ға жолдамаң')}</h2><p>${st('Промокод от MenGold активирует Pro на 45 дней. Каждый код — один раз на игрока.','MenGold промокоды Pro-ны 45 күнге қосады. Әр код бір ойыншыға бір рет қолданылады.')}</p>
          <form id="promoForm"><label for="promoCode">${st('Промокод','Промокод')}</label><div class="member-input-row"><input id="promoCode" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="64" required placeholder="MG-…"><button class="cta" type="submit">${st('Активировать','Іске қосу')}</button></div></form></section>
        <section class="member-tool"><p class="eyebrow">02 / ${st('ВОССТАНОВЛЕНИЕ','ҚАЛПЫНА КЕЛТІРУ')}</p><h2>${st('Сохрани свою орбиту','Орбитаңды сақта')}</h2><p>${st('Без аккаунта профиль привязан к браузеру. Сохрани код до очистки браузера: он восстановит ник, подписку и серверные результаты. Локальные черновики и ошибки не переносятся.','Аккаунтсыз профиль браузерге байланған. Браузерді тазартпай тұрып кодты сақта: ол никті, жазылымды және сервердегі нәтижелерді қалпына келтіреді. Жергілікті қараламалар мен қателер көшірілмейді.')}</p>
          <button class="ghost" data-act="recovery">${st('Показать код восстановления','Қалпына келтіру кодын көрсету')}</button><div id="recoveryOutput"></div><p class="hint">${st('Код даёт доступ к профилю. Никому его не отправляй.','Код профильге қол жеткізуге мүмкіндік береді. Ешкімге жіберме.')}</p>
          <details><summary>${st('Уже есть код? Восстановить профиль','Код бар ма? Профильді қалпына келтіру')}</summary><p class="hint">${st('Этот браузер переключится на восстановленный профиль. Сначала сохрани код текущего профиля. После переноса сохрани новый код: старый код и доступ в прежнем браузере отключатся.','Бұл браузер қалпына келтірілген профильге ауысады. Алдымен қазіргі профиль кодын сақта. Көшкен соң жаңа кодты сақта: ескі код пен бұрынғы браузердегі қолжетімділік өшеді.')}</p><form id="restoreForm"><label for="restoreCode">${st('Код восстановления','Қалпына келтіру коды')}</label><input id="restoreCode" type="password" autocomplete="off" maxlength="100" required><button class="ghost" type="submit">${st('Восстановить профиль','Профильді қалпына келтіру')}</button></form></details></section>
      </div><p id="memberStatus" class="builder-status" role="status"></p>
    </section>`;
  }
  function paint() {
    const p=root.querySelector('#memberCurrent');
    p.innerHTML=`<span>${st('Твой план','Жоспарың')}: <b>${esc(data.tier?.toUpperCase() || 'FREE')}</b> ${badges(data)}</span><span>${data.expiresAt ? st('До ','Дейін: ')+esc(new Date(data.expiresAt).toLocaleDateString(getUi()==='kk'?'kk-KZ':'ru-RU')) : st('Без срока','Мерзімсіз')} · ${data.limits.dailyQuizzes} ${st('квизов/сутки','квиз/тәулік')} · ${st('до','ең көбі')} ${data.limits.maxQuestions} ${st('вопросов','сұрақ')}</span>`;
    root.querySelector('#memberPlans').innerHTML=data.plans.filter(p=>p.tier!=='free').map(p=>`<article class="member-plan ${p.tier==='pro'?'is-pro':''}"><div class="plan-top"><span class="mg-badge badge-${p.tier}">${p.tier==='pro'?'◆ Pro':'+ Plus'}</span><span class="eyebrow">${p.days} ${st('дней','күн')}</span></div><h2>${p.price} <span>₸</span></h2><p class="plan-duration">${st('за','мерзімі:')} ${p.days} ${st('дней доступа','күн қолжетімділік')}</p><ul><li><b>${p.dailyQuizzes}</b> ${st('квизов в сутки','квиз тәулігіне')}</li><li>${st('До','Ең көбі')} <b>${p.maxQuestions}</b> ${st('вопросов в квизе','сұрақ әр квизде')}</li><li>${st('Полные модули за одну игру','Бір ойында толық модуль')}</li><li>${st('Значок рядом с ником','Ник жанындағы белгі')}</li></ul><a class="cta plan-buy" href="https://t.me/wernzer" target="_blank" rel="noopener noreferrer">${st('Купить через Telegram ↗','Telegram арқылы алу ↗')}</a><p class="hint">${st('Напиши @wernzer: укажи план и свой ник. Активация вручную после подтверждения владельцем. На сайте деньги не списываются.','@wernzer-ге жоспар мен никіңді жаз. Иесі растағаннан кейін қолмен қосады. Сайтта ақша алынбайды.')}</p></article>`).join('');
  }
  async function load(){try{data=await refreshMembership();if(!dead)paint();}catch{if(!dead){root.querySelector('#memberCurrent').textContent=st('Не удалось загрузить планы. Проверь интернет.','Жоспарлар жүктелмеді. Интернетті тексер.');root.querySelector('#memberPlans').innerHTML=`<button class="ghost" data-act="retry">${st('Повторить','Қайталау')}</button>`;}}}
  const errors={
    promo_invalid:()=>st('Код не найден или отключён.','Код табылмады немесе өшірілген.'),
    promo_expired:()=>st('Срок действия кода истёк.','Код мерзімі аяқталған.'),
    promo_already_used:()=>st('Ты уже использовал этот код.','Сен бұл кодты қолдандың.'),
    promo_exhausted:()=>st('Активации этого кода закончились.','Бұл кодтың қолдану саны таусылды.'),
    promo_rate_limited:()=>st('Слишком много попыток. Попробуй позже.','Әрекет тым көп. Кейінірек қайтала.'),
    recovery_rate_limited:()=>st('Слишком много попыток. Попробуй позже.','Әрекет тым көп. Кейінірек қайтала.'),
    recovery_invalid:()=>st('Неверный код восстановления.','Қалпына келтіру коды қате.'),
  };
  async function act(fn){if(busy)return;busy=true;root.querySelectorAll('form button').forEach(b=>b.disabled=true);say(st('Проверяем…','Тексерілуде…'));try{await fn();}catch(e){say(errors[e.code]?.() || st('Не удалось выполнить. Проверь код и интернет.','Орындалмады. Код пен интернетті тексер.'),true);}finally{busy=false;if(!dead)root.querySelectorAll('form button').forEach(b=>b.disabled=false);}}
  draw();load();
  root.onclick=async e=>{
    const a=e.target.closest('[data-act]')?.dataset.act;
    if(a==='exit')onExit();if(a==='retry')load();if(a==='nick')onNick?.();
    if(a==='recovery' && !store.get().nick){onNick?.();return;}
    if(a==='recovery')act(async()=>{await ensureClaimed();const r=await subscriptions.recoveryCode();if(dead)return;root.querySelector('#recoveryOutput').innerHTML=`<label for="recoveryValue">${st('Секретный код','Құпия код')}</label><input id="recoveryValue" readonly value="${esc(r.code)}"><button class="mini" data-act="copy">${st('Скопировать код','Кодты көшіру')}</button>`;say(st('Сохрани код в надёжном месте.','Кодты қауіпсіз жерге сақта.'));});
    if(a==='copy'){const inp=root.querySelector('#recoveryValue');try{await navigator.clipboard.writeText(inp.value);say(st('Код скопирован.','Код көшірілді.'));}catch{inp.focus();inp.select();say(st('Выделенный код можно скопировать вручную.','Белгіленген кодты қолмен көшіруге болады.'));}}
  };
  root.querySelector('#promoForm').onsubmit=e=>{e.preventDefault();if(!store.get().nick){onNick?.();return;}act(async()=>{await ensureClaimed();await subscriptions.redeem(root.querySelector('#promoCode').value.trim());if(dead)return;await load();say(st('Pro активирован. Добро пожаловать на новую орбиту!','Pro қосылды. Жаңа орбитаға қош келдің!'));onUpdated?.();});};
  root.querySelector('#restoreForm').onsubmit=e=>{e.preventDefault();act(async()=>{const r=await subscriptions.restore(root.querySelector('#restoreCode').value.trim());store.set({nick:r.nick,nickOk:true});if(dead)return;root.querySelector('#recoveryOutput').innerHTML='';root.querySelector('#restoreCode').value='';root.querySelector('.member-register').hidden=true;await load();say(st('Профиль восстановлен. Сохрани новый код восстановления.','Профиль қалпына келтірілді. Жаңа қалпына келтіру кодын сақта.'));onUpdated?.();});};
  const key=e=>{if(e.key==='Escape')onExit();};document.addEventListener('keydown',key);
  return ()=>{dead=true;root.onclick=null;document.removeEventListener('keydown',key);};
}
