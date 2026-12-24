const copy = {
  ru: {
    kicker: 'Твоя вселенная знаний',
    title: 'Знания —<br>на новую<br><em>орбиту.</em>',
    desc: 'Проходи квизы, поднимайся в рейтинге и создавай свои. От первого вопроса — до личного рекорда.',
    start: 'На орбиту', skip: 'Пропустить интро',
    planet: 'Сатурн / точка старта', note: 'Выбери свой следующий вызов',
    quiz: 'Играй', quizDesc: 'Соц-пол · Культура и психология',
    board: 'Соревнуйся', boardDesc: 'Общий рейтинг игроков',
    create: 'Создавай', createDesc: 'Твои вопросы. Твои правила.',
  },
  kk: {
    kicker: 'Сенің білім ғаламың',
    title: 'Біліміңді<br>жаңа <em>орбитаға</em><br>шығар.',
    desc: 'Квиз ойна, рейтингте көтеріл, өз квизіңді жаса. Алғашқы сұрақтан — жеке рекордыңа дейін.',
    start: 'Орбитаға', skip: 'Кіріспені өткізу',
    planet: 'Сатурн / бастау нүктесі', note: 'Келесі сын-қатерді таңда',
    quiz: 'Ойна', quizDesc: 'Әлеумет-саясат · Мәдениет және психология',
    board: 'Жарыс', boardDesc: 'Ойыншылардың ортақ рейтингі',
    create: 'Жаса', createDesc: 'Өз сұрақтарың. Өз ережелерің.',
  },
};

// The intro is a view of the existing Saturn, not another canvas or renderer.
export function initIntro({ home, saturn, store, onBoard, onCreate }) {
  const root = document.querySelector('#intro');
  let active = false;
  function render() {
    const c = copy[store.get().lang === 'kk' ? 'kk' : 'ru'];
    root.innerHTML = `
      <div class="intro-copy">
        <p class="intro-kicker"><span aria-hidden="true">✦</span> ${c.kicker}</p>
        <h1 id="introTitle">${c.title}</h1>
        <p class="intro-description">${c.desc}</p>
        <div class="intro-launch"><button class="cta" data-intro="start">${c.start}<span aria-hidden="true">↗</span></button><span class="intro-launch-note">RU / ҚАЗ<br>MenGold Quiz</span></div>
      </div>
      <div class="intro-planet-label" aria-hidden="true"><span>06 / SATURN</span><i></i><span>${c.planet}</span></div>
      <div class="intro-bottom">
        <p class="intro-note">${c.note}<span aria-hidden="true">↓</span></p>
        <nav class="intro-paths" aria-label="${c.note}">
          <button data-intro="start"><span class="intro-index">01</span><span><b>${c.quiz}</b><small>${c.quizDesc}</small></span><span aria-hidden="true">↗</span></button>
          <button data-intro="board"><span class="intro-index">02</span><span><b>${c.board}</b><small>${c.boardDesc}</small></span><span aria-hidden="true">↗</span></button>
          <button data-intro="create"><span class="intro-index">03</span><span><b>${c.create}</b><small>${c.createDesc}</small></span><span aria-hidden="true">↗</span></button>
        </nav>
      </div>`;
    document.querySelector('#introSkip').textContent = c.skip + ' ↗';
  }
  function setHomeInert(value) {
    for (const selector of ['#layerBack', '#layerFront', '.hero-foot', '#orbitSpark', '#nickBtn', '#boardBtn', '#soundBtn']) {
      document.querySelector(selector).inert = value;
    }
  }
  function dismiss({ focus = true } = {}) {
    if (!active) return;
    active = false;
    store.set({ introSeen: true });
    home.classList.remove('is-intro');
    root.hidden = true;
    document.querySelector('#introSkip').hidden = true;
    setHomeInert(false);
    saturn.setIntro(false);
    if (focus) document.querySelector('#mainCta').focus({ preventScroll: true });
  }
  root.addEventListener('click', e => {
    const action = e.target.closest('[data-intro]')?.dataset.intro;
    if (!action) return;
    dismiss({ focus: action === 'start' });
    if (action === 'board') onBoard();
    if (action === 'create') onCreate();
  });
  document.querySelector('#introSkip').onclick = () => dismiss();
  document.addEventListener('keydown', e => {
    if (active && e.key === 'Escape') dismiss();
  });
  return {
    render,
    dismiss,
    show() {
      active = true;
      home.classList.add('is-intro');
      root.hidden = false;
      document.querySelector('#introSkip').hidden = false;
      setHomeInert(true);
      render();
      saturn.setIntro(true, true);
    },
  };
}
