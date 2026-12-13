import { initNeptune } from './neptune.js';
import { THEORY_ANSWERS } from './theory-answers.js';
import { THEORY_QUESTIONS } from './theory-questions.js';
import './theory.css';

const STORAGE_KEY = 'mengold.theoryProgress.v1';
const esc = value => String(value ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const copy = {
  ru: {
    back: 'На орбиту', eyebrow: 'MenGold / Подготовка', title: 'Теория без перегруза',
    intro: 'Вопросы из твоих материалов. Вспомни ответ своими словами, затем отметь, насколько уверенно ответил.',
    planet: 'НЕПТУН / 08', subject: 'Предмет', math: 'Математика', physics: 'Физика',
    ticket: 'Тип билета', all: 'Все', ticket20: 'Билет 20', ticket30: 'Билет 30',
    count: 'Вопрос', of: 'из', know: 'Вспомнил', repeat: 'Повторить', repeatOnly: 'Только сложные',
    showAll: 'Все вопросы', previous: '← Назад', next: 'Дальше →', reveal: 'Показать краткий ответ',
    recallHint: 'Сначала ответь вслух или по памяти — не открывая конспект.',
    draftLabel: 'Черновой ответ — проверь перед экзаменом',
    known: 'Вспомнил', needsReview: 'Нужно повторить', saved: 'Отметка сохранена на этом устройстве.',
    storageReadError: 'Не удалось прочитать сохранённый прогресс. Можно продолжить, но старые отметки недоступны.',
    storageWriteError: 'Не удалось сохранить прогресс. Проверь доступ к хранилищу браузера.',
    emptyReview: 'Сложных вопросов пока нет. Отметь вопрос «Нужно повторить», чтобы добавить его сюда.',
    clear: 'Сбросить отметки', confirmClear: 'Сбросить отметки по всем теоретическим вопросам на этом устройстве?',
    cleared: 'Отметки сброшены.', clearError: 'Не удалось сбросить сохранённые отметки.',
    available: 'вопросов', question: 'Теоретический вопрос',
  },
  kk: {
    back: 'Орбитаға', eyebrow: 'MenGold / Дайындық', title: 'Теорияны жеңіл қайталау',
    intro: 'Сұрақтар сенің материалдарыңнан алынған. Жауапты өз сөзіңмен еске түсіріп, қаншалықты сенімді болғаныңды белгіле.',
    planet: 'НЕПТУН / 08', subject: 'Пән', math: 'Математика', physics: 'Физика',
    ticket: 'Билет түрі', all: 'Барлығы', ticket20: '20-билет', ticket30: '30-билет',
    count: 'Сұрақ', of: '/', know: 'Еске түсірдім', repeat: 'Қайталау керек', repeatOnly: 'Қиын сұрақтар',
    showAll: 'Барлық сұрақ', previous: '← Артқа', next: 'Келесі →', reveal: 'Қысқа жауапты көрсету',
    recallHint: 'Алдымен конспектіні ашпай, жауапты дауыстап немесе ойша айтып көр.',
    draftLabel: 'Жауап — тексеруге арналған жоба',
    known: 'Еске түсірдім', needsReview: 'Қайталау керек', saved: 'Белгі осы құрылғыда сақталды.',
    storageReadError: 'Сақталған прогресті оқу мүмкін болмады. Жалғастыруға болады, бірақ ескі белгілер қолжетімсіз.',
    storageWriteError: 'Прогресті сақтау мүмкін болмады. Браузер жадын тексер.',
    emptyReview: 'Әзірше қиын сұрақ жоқ. Сұрақты осында қосу үшін «Қайталау керек» деп белгіле.',
    clear: 'Белгілерді өшіру', confirmClear: 'Осы құрылғыдағы барлық теория сұрақтарының белгілерін өшіру керек пе?',
    cleared: 'Белгілер өшірілді.', clearError: 'Сақталған белгілерді өшіру мүмкін болмады.',
    available: 'сұрақ', question: 'Теориялық сұрақ',
  },
};

export function openTheory(root, { onExit, getLang }) {
  let lang = getLang?.() || 'ru';
  let text = copy[lang === 'kk' ? 'kk' : 'ru'];
  let progress = {};
  let storageMessage = '';
  let subject = 'math';
  let group = 'all';
  let onlyReview = false;
  let index = 0;
  let revealed = false;
  let feedback = '';

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      if (!saved || typeof saved !== 'object' || Array.isArray(saved)) throw new Error('Invalid theory progress');
      const validIds = new Set(THEORY_QUESTIONS.map(q => q.id));
      progress = Object.fromEntries(Object.entries(saved).filter(([id, value]) => validIds.has(id) && (value === 'known' || value === 'review')));
    }
  } catch {
    storageMessage = text.storageReadError;
  }

  root.innerHTML = `<main class="theory-page" aria-labelledby="theoryTitle">
    <header class="theory-head"><button class="ghost" type="button" data-act="exit">←</button><span class="eyebrow" id="theoryEyebrow"></span></header>
    <div class="theory-layout">
      <aside class="theory-aside">
        <div class="theory-neptune" aria-hidden="true"><canvas id="neptune"></canvas></div>
        <p class="theory-planet-caption"><span class="pix" id="theoryPlanet"></span><span>♆</span></p>
        <h1 class="pix" id="theoryTitle"></h1>
        <p class="lead" id="theoryIntro"></p>
      </aside>
      <section class="theory-work" aria-label="Теоретические вопросы">
        <div class="theory-controls">
          <div class="theory-control-group"><p class="label" id="subjectLabel"></p><div class="theory-subjects" id="theorySubjects"></div></div>
          <div class="theory-control-group"><p class="label" id="ticketLabel"></p><div class="theory-groups" id="theoryGroups"></div></div>
        </div>
        <div class="theory-progress" id="theoryProgress" aria-live="polite"></div>
        <div class="theory-question-card">
          <div class="theory-question-top"><span class="label" id="questionKind"></span><span class="theory-counter" id="theoryCounter"></span></div>
          <p class="hint" id="recallHint"></p>
          <div class="theory-question-text" id="theoryQuestion" aria-live="polite"></div>
          <button class="ghost theory-reveal" type="button" data-act="reveal"></button>
          <section class="theory-answer" id="theoryAnswer" aria-live="polite" hidden>
            <p class="label" id="theoryAnswerLabel"></p>
            <div class="theory-answer-text" id="theoryAnswerText"></div>
          </section>
          <div class="theory-feedback" id="theoryFeedback" role="status"></div>
          <div class="theory-rating" id="theoryRating" hidden>
            <button class="ghost" type="button" data-rating="review"></button>
            <button class="cta" type="button" data-rating="known"></button>
          </div>
        </div>
        <div class="theory-navigation">
          <button class="ghost" type="button" data-act="previous"></button>
          <button class="ghost" type="button" data-act="next"></button>
        </div>
        <div class="theory-footer">
          <button class="mini" type="button" data-act="review-filter"></button>
          <button class="mini theory-clear" type="button" data-act="clear"></button>
        </div>
      </section>
    </div>
  </main>`;

  const stopNeptune = initNeptune(root.querySelector('#neptune'));
  const onClick = event => {
    const button = event.target.closest('button');
    if (!button || !root.contains(button)) return;
    if (button.dataset.act === 'exit') { onExit(); return; }
    if (button.dataset.subject) { subject = button.dataset.subject; index = 0; revealed = false; feedback = ''; render(); return; }
    if (button.dataset.group) { group = button.dataset.group; index = 0; revealed = false; feedback = ''; render(); return; }
    if (button.dataset.act === 'previous') { index = Math.max(0, index - 1); revealed = false; feedback = ''; render(); return; }
    if (button.dataset.act === 'next') { index = (index + 1) % Math.max(1, deck().length); revealed = false; feedback = ''; render(); return; }
    if (button.dataset.act === 'review-filter') { onlyReview = !onlyReview; index = 0; revealed = false; feedback = ''; render(); return; }
    if (button.dataset.act === 'reveal') { revealed = true; feedback = ''; render(); return; }
    if (button.dataset.act === 'clear') {
      if (!window.confirm(text.confirmClear)) return;
      try {
        localStorage.removeItem(STORAGE_KEY);
        progress = {};
        storageMessage = '';
        feedback = text.cleared;
      } catch {
        feedback = text.clearError;
      }
      index = 0;
      revealed = false;
      render();
      return;
    }
    if (button.dataset.rating) {
      if (!revealed) return;
      const current = deck()[index];
      if (!current) return;
      progress[current.id] = button.dataset.rating;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
        feedback = text.saved;
      } catch {
        feedback = text.storageWriteError;
      }
      const nextDeck = deck();
      index = nextDeck.length ? (onlyReview ? Math.min(index, nextDeck.length - 1) : (index + 1) % nextDeck.length) : 0;
      revealed = false;
      render();
    }
  };
  root.addEventListener('click', onClick);

  function deck() {
    return THEORY_QUESTIONS.filter(q => q.subject === subject && (group === 'all' || q.group === Number(group)) && (!onlyReview || progress[q.id] === 'review'));
  }

  function render() {
    lang = getLang?.() || 'ru';
    text = copy[lang === 'kk' ? 'kk' : 'ru'];
    const all = THEORY_QUESTIONS.filter(q => q.subject === subject && (group === 'all' || q.group === Number(group)));
    const questions = deck();
    const current = questions[index];
    const knownCount = all.filter(q => progress[q.id] === 'known').length;
    const reviewCount = all.filter(q => progress[q.id] === 'review').length;

    root.querySelector('[data-act="exit"]').textContent = `← ${text.back}`;
    root.querySelector('#theoryEyebrow').textContent = text.eyebrow;
    root.querySelector('#theoryPlanet').textContent = text.planet;
    root.querySelector('#theoryTitle').textContent = text.title;
    root.querySelector('#theoryIntro').textContent = text.intro;
    root.querySelector('#subjectLabel').textContent = text.subject;
    root.querySelector('#ticketLabel').textContent = text.ticket;
    root.querySelector('#theorySubjects').innerHTML = [['math', text.math], ['physics', text.physics]].map(([id, label]) =>
      `<button class="theory-chip" type="button" data-subject="${id}" aria-pressed="${subject === id}">${label}</button>`).join('');
    root.querySelector('#theoryGroups').innerHTML = [['all', text.all], ['20', text.ticket20], ['30', text.ticket30]].map(([id, label]) =>
      `<button class="theory-chip" type="button" data-group="${id}" aria-pressed="${group === id}">${label}</button>`).join('');
    root.querySelector('#theoryProgress').innerHTML = `<span>${text.know}: <b>${knownCount}/${all.length}</b></span><span>${text.repeat}: <b>${reviewCount}</b></span>`;
    root.querySelector('#questionKind').textContent = text.question;
    root.querySelector('#recallHint').textContent = text.recallHint;
    root.querySelector('#theoryCounter').textContent = current ? `${text.count} ${index + 1} ${text.of} ${questions.length}` : '';
    root.querySelector('#theoryQuestion').innerHTML = current
      ? (lang === 'both'
        ? `<p lang="ru">${esc(current.ru)}</p><p lang="kk">${esc(current.kk)}</p>`
        : `<p lang="${lang === 'kk' ? 'kk' : 'ru'}">${esc(current[lang === 'kk' ? 'kk' : 'ru'])}</p>`)
      : `<p>${text.emptyReview}</p>`;
    const answer = current ? THEORY_ANSWERS[current.id] : null;
    root.querySelector('[data-act="reveal"]').textContent = text.reveal;
    root.querySelector('[data-act="reveal"]').hidden = !current || revealed;
    root.querySelector('[data-act="reveal"]').setAttribute('aria-expanded', String(revealed));
    root.querySelector('#theoryAnswer').hidden = !current || !revealed;
    root.querySelector('#theoryAnswerLabel').textContent = text.draftLabel;
    root.querySelector('#theoryAnswerText').innerHTML = current && revealed
      ? (lang === 'both'
        ? `<p lang="ru">${esc(answer.ru)}</p><p lang="kk">${esc(answer.kk)}</p>`
        : `<p lang="${lang === 'kk' ? 'kk' : 'ru'}">${esc(answer[lang === 'kk' ? 'kk' : 'ru'])}</p>`)
      : '';
    root.querySelector('#theoryFeedback').textContent = feedback || storageMessage;
    root.querySelector('[data-rating="review"]').textContent = text.needsReview;
    root.querySelector('[data-rating="known"]').textContent = text.known;
    root.querySelector('[data-act="previous"]').textContent = text.previous;
    root.querySelector('[data-act="next"]').textContent = text.next;
    root.querySelector('[data-act="review-filter"]').textContent = onlyReview ? text.showAll : text.repeatOnly;
    root.querySelector('[data-act="review-filter"]').setAttribute('aria-pressed', String(onlyReview));
    root.querySelector('[data-act="clear"]').textContent = text.clear;
    root.querySelector('[data-act="clear"]').hidden = Object.keys(progress).length === 0;
    root.querySelector('#theoryRating').hidden = !current || !revealed;
    root.querySelectorAll('[data-rating], [data-act="previous"], [data-act="next"]').forEach(button => { button.disabled = !current; });
  }

  render();
  return () => {
    root.removeEventListener('click', onClick);
    stopNeptune();
    root.innerHTML = '';
  };
}
