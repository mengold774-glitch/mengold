import { initEntryPlanet } from './entry-planet.js';
import { travelTo } from './planet-renderer.js';
import { GOOGLE_CLIENT_ID, loadGoogle, signedIn, signIn, signOut, syncIsHealthy } from './account.js';

const copy = {
  ru: {
    signal: 'СИГНАЛ НАЙДЕН / MENGOLD',
    title: 'Твоя точка<br><em>притяжения.</em>',
    desc: 'Знания, рекорды и твоя орбита. Один аккаунт — на любом устройстве.',
    google: 'Войти через Google', soon: 'Google-вход · скоро',
    pending: 'Подключаем Google-вход. Пока можно играть без аккаунта.',
    guest: 'Продолжить без входа', back: 'На орбиту',
    legacy: 'Уже играл здесь?',
    preserve: 'Войди в этом браузере: твой ник, очки, подписка и квизы останутся с тобой.',
    note: 'Без паролей. Без потери прогресса.',
    orbit: '01 / ВХОД В АТМОСФЕРУ', foot: 'Твоя следующая орбита начинается здесь.',
    loading: 'Проверяем аккаунт…', success: 'Аккаунт подключён. Орбита сохранена.',
    error: 'Не удалось войти. Проверь интернет и попробуй ещё раз.',
    conflict: 'Этот Google-аккаунт уже связан с другим игроком. Ничего не заменено. Войди из чистого браузера или сохрани текущий профиль кодом восстановления.',
    linked: 'Google подключён', linkedDesc: 'Твой профиль доступен на других устройствах через Google. На этом устройстве вход сохранён.',
    account: 'АККАУНТ', retry: 'Повторить',
    nick: 'Выбери ник для нового аккаунта', nickHint: '3–16 букв, цифр, пробелов или _ . -', register: 'Создать аккаунт', signOut: 'Выйти на этом устройстве',
    logoutConfirm: 'Выйти из аккаунта на этом устройстве? Облачный профиль останется. Локальная статистика будет скрыта до следующего входа.',
    synced: 'Прогресс синхронизируется с аккаунтом.', syncError: 'Прогресс пока только в этом браузере. Проверь интернет; синхронизация повторится автоматически.',
  },
  kk: {
    signal: 'СИГНАЛ ТАБЫЛДЫ / MENGOLD',
    title: 'Сенің тартылыс<br><em>нүктең.</em>',
    desc: 'Білім, рекордтар және сенің орбитаң. Бір аккаунт — кез келген құрылғыда.',
    google: 'Google арқылы кіру', soon: 'Google арқылы кіру · жақында',
    pending: 'Google арқылы кіруді қосып жатырмыз. Әзірге аккаунтсыз ойнауға болады.',
    guest: 'Аккаунтсыз жалғастыру', back: 'Орбитаға',
    legacy: 'Бұрын ойнадың ба?',
    preserve: 'Осы браузерде кір: никің, ұпайларың, жазылымың мен квиздерің сақталады.',
    note: 'Құпиясөзсіз. Прогресті жоғалтпай.',
    orbit: '01 / АТМОСФЕРАҒА КІРУ', foot: 'Келесі орбитаң осы жерден басталады.',
    loading: 'Аккаунт тексерілуде…', success: 'Аккаунт қосылды. Орбитаң сақталды.',
    error: 'Кіру орындалмады. Интернетті тексеріп, қайталап көр.',
    conflict: 'Бұл Google аккаунты басқа ойыншыға байланыстырылған. Ештеңе ауыстырылған жоқ. Таза браузерден кір немесе қазіргі профиль кодын сақта.',
    linked: 'Google қосылды', linkedDesc: 'Google арқылы басқа құрылғыдан профиліңе кіре аласың. Бұл құрылғыда кіру сақталған.',
    account: 'АККАУНТ', retry: 'Қайталау',
    nick: 'Жаңа аккаунтқа ник таңда', nickHint: '3–16 әріп, сан, бос орын немесе _ . -', register: 'Аккаунт жасау', signOut: 'Бұл құрылғыдан шығу',
    logoutConfirm: 'Бұл құрылғыдағы аккаунттан шығу керек пе? Бұлттағы профиль сақталады. Жергілікті статистика келесі кіруге дейін жасырылады.',
    synced: 'Прогресс аккаунтпен синхрондалады.', syncError: 'Прогресс әзірге осы браузерде ғана. Интернетті тексер; синхрондау автоматты қайталанады.',
  },
};
export function initEntry({ home, saturn, store, onContinue, onAuthenticated }) {
  const root = document.querySelector('#entry');
  let active = false, dispose = () => {}, busy = false, generation = 0, pendingCredential;
  const c = () => copy[store.get().lang === 'kk' ? 'kk' : 'ru'];
  function status(text, bad = false) {
    const el = root.querySelector('#entryStatus');
    if (el) { el.textContent = text; el.dataset.bad = String(bad); }
  }
  async function googleButton(seq) {
    if (!GOOGLE_CLIENT_ID || signedIn()) return;
    try {
      const google = await loadGoogle();
      if (!active || seq !== generation) return;
      google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        auto_select: false,
        callback: async ({ credential }) => {
          if (busy || !active || seq !== generation) return;
          busy = true; status(c().loading);
          try {
            await signIn(credential);
            if (!active) return;
            status(c().success);
            onAuthenticated?.();
            render();
          } catch (e) {
            if (/nick_required/.test(e.code || e.message)) {
              pendingCredential = credential;
              root.querySelector('#entryRegistration').hidden = false;
              root.querySelector('#entryNick').focus();
              status(c().nick);
              return;
            }
            status(/conflict|already_linked|in_use/.test(e.code || e.message) ? c().conflict : c().error, true);
          } finally { busy = false; }
        },
      });
      const target = root.querySelector('#googleButton');
      target.replaceChildren();
      google.accounts.id.renderButton(target, {
        type: 'standard', theme: 'filled_black', size: 'large', shape: 'rectangular',
        text: 'signin_with', locale: store.get().lang === 'kk' ? 'kk' : 'ru',
        width: Math.min(340, target.clientWidth),
      });
    } catch {
      if (active && seq === generation) {
        status(c().error, true);
        const button = document.createElement('button');
        button.textContent = c().retry;
        button.dataset.entry = 'retryGoogle';
        root.querySelector('#googleButton')?.replaceChildren(button);
      }
    }
  }
  function render() {
    if (!active) return;
    const x = c();
    const seq = ++generation;
    // Keep the leased renderer's mount alive while changing copy/language.
    root.querySelector('.entry-content').innerHTML = `
      <header class="entry-top"><a class="brand" href="#" data-entry="continue"><img src="./logo.png" alt="" width="62" height="41"><span class="pix brand-word">MenGold</span></a>
        <div class="seg" role="group" aria-label="Language">${[['ru','RU'],['kk','ҚАЗ'],['both','RU+ҚАЗ']].map(([v,l])=>`<button data-entry-lang="${v}" aria-pressed="${store.get().lang===v}">${l}</button>`).join('')}</div></header>
      <div class="entry-copy">
        <p class="eyebrow entry-signal"><span aria-hidden="true"></span>${x.signal}</p>
        <h1 id="entryTitle">${x.title}</h1><p class="entry-desc">${x.desc}</p>
        <div class="entry-auth">
          ${signedIn() ? `<p class="entry-linked">✓ ${x.linked}</p><p class="hint">${x.linkedDesc}</p><p class="hint" id="syncStatus" data-bad="${!syncIsHealthy()}">${syncIsHealthy()?x.synced:x.syncError}</p><button class="entry-logout" data-entry="logout">${x.signOut}</button>` : `<div id="googleButton" class="entry-google">${GOOGLE_CLIENT_ID ? `<span>${x.loading}</span>` : `<button disabled><b aria-hidden="true">G</b>${x.soon}</button>`}</div><form id="entryRegistration" hidden><label for="entryNick">${x.nick}</label><input id="entryNick" required minlength="3" maxlength="16" autocomplete="nickname" aria-describedby="entryNickHint"><p class="hint" id="entryNickHint">${x.nickHint}</p><button class="ghost" type="submit">${x.register}</button></form>`}
          ${!GOOGLE_CLIENT_ID && !signedIn() ? `<p class="entry-pending">${x.pending}</p>` : ''}
          <p id="entryStatus" role="status" aria-live="polite"></p>
          <button class="entry-continue" data-entry="continue">${signedIn() || store.get().nick ? x.back : x.guest}<span aria-hidden="true">↗</span></button>
        </div>
        <div class="entry-preserve"><span class="entry-save-icon" aria-hidden="true">⌑</span><p><b>${x.legacy}</b> ${x.preserve}</p></div>
      </div>
      <div class="entry-coords" aria-hidden="true"><span>MG—001</span><i></i><span>43° N / 51° E<br>DEEP SPACE SIGNAL</span></div>
      <footer class="entry-foot"><span class="eyebrow">${x.orbit}</span><p>${x.foot}</p><span class="entry-foot-note">${x.note}</span></footer>`;
    googleButton(seq);
    const form = root.querySelector('#entryRegistration');
    if (form) form.onsubmit = async e => {
      e.preventDefault();
      if (busy || !pendingCredential) return;
      busy = true; status(c().loading);
      try {
        await signIn(pendingCredential, root.querySelector('#entryNick').value.trim());
        pendingCredential = null;
        onAuthenticated?.(); render();
      } catch(e) { status(/nick/.test(e.code || e.message) ? c().nickHint : c().error, true); }
      finally { busy = false; }
    };
  }
  function dismiss({ proceed = true } = {}) {
    if (!active || busy) return;
    active = false; generation++;
    travelTo('saturn'); dispose(); dispose = () => {};
    root.hidden = true; home.inert = false; home.removeAttribute('aria-hidden');
    saturn.resume();
    store.set({ entrySeen: true });
    if (proceed) onContinue();
  }
  root.onclick = e => {
    if (e.target.closest('[data-entry=retryGoogle]')) googleButton(++generation);
    if (e.target.closest('[data-entry=continue]')) { e.preventDefault(); dismiss(); }
    const lang = e.target.closest('[data-entry-lang]')?.dataset.entryLang;
    if (lang && !busy) { store.set({ lang }); render(); }
    if (e.target.closest('[data-entry=logout]') && !busy && confirm(c().logoutConfirm)) {
      busy = true;
      signOut().then(()=>{render();onAuthenticated?.();}).catch(()=>status(c().error,true)).finally(()=>{busy=false;});
    }
  };
  document.addEventListener('progresssync', e => {
    const el = root.querySelector('#syncStatus');
    if (el) { el.textContent = e.detail.ok ? c().synced : c().syncError; el.dataset.bad = String(!e.detail.ok); }
  });
  document.addEventListener('keydown', e => { if (active && e.key === 'Escape') dismiss(); });
  return {
    render, dismiss,
    show() {
      if (active) return;
      active = true; home.inert = true; home.setAttribute('aria-hidden','true');
      root.hidden = false; saturn.pause(); travelTo('entry');
      dispose = initEntryPlanet(root.querySelector('#entryPlanet'));
      render();
      root.querySelector('.entry-continue').focus({ preventScroll: true });
    },
  };
}
