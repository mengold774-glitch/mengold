// Модуль «Соц-пол»: данные и наборы. Вопросы лежат в questions.json.
// Поле a: индекс верного ответа в исходном порядке; в игре варианты перемешиваются.
import questions from './questions.json';
import rus from './rus.json';
import culture from '../culture/questions.json';
import { ORBIT_CHOICES, ORBIT_QUESTIONS, ORBIT_PASSAGES } from '../orbit/questions.js';
export const QUESTIONS = [...questions, ...rus, ...culture];
const SP = (q) => ['soc', 'pol', 'mix'].includes(q.m);
export const SETS = [
  { id: 'all',  glyph: 'planet', ru: 'Соц-пол', kk: 'Әлеум-саяс', descRu: 'Все 150 вопросов экзамена вперемешку', descKk: 'Емтиханның барлық 150 сұрағы', filter: SP, defaultCount: 20, time: 25, main: true },
  { id: 'soc',  glyph: 'people', ru: 'Социология', kk: 'Әлеуметтану', descRu: 'Модуль «Социология», 50 вопросов', descKk: '«Әлеуметтану» модулі, 50 сұрақ', filter: (q) => q.m === 'soc', defaultCount: 20, time: 25 },
  { id: 'pol',  glyph: 'crown',  ru: 'Политология', kk: 'Саясаттану', descRu: 'Модуль «Политология», 50 вопросов', descKk: '«Саясаттану» модулі, 50 сұрақ', filter: (q) => q.m === 'pol', defaultCount: 20, time: 25 },
  { id: 'mix',  glyph: 'link',   ru: 'Соц-пол микс', kk: 'Аралас блок', descRu: 'Смешанный блок: общество и власть, 50 вопросов', descKk: 'Аралас блок: қоғам мен билік, 50 сұрақ', filter: (q) => q.m === 'mix', defaultCount: 20, time: 25 },
  { id: 'blitz', glyph: 'bolt',  ru: 'Блиц', kk: 'Блиц', descRu: '10 случайных вопросов, по 12 секунд на каждый', descKk: '10 кездейсоқ сұрақ, әрқайсысына 12 секунд', filter: SP, defaultCount: 10, fixedCount: 10, time: 12 },
  { id: 'culture', glyph: 'book', ru: 'Культура и психология', kk: 'Мәдениет және психология', descRu: 'Культурология и психология общения: 150 вопросов', descKk: 'Мәдениеттану және қарым-қатынас психологиясы: 150 сұрақ', filter: (q) => q.m === 'culture', defaultCount: 20, time: 25 },
  { id: 'rus', glyph: 'book', ru: 'Русский язык', kk: 'Орыс тілі', descRu: 'Падежи, части речи, синтаксис и прямая речь: 151 вопрос', descKk: 'Септіктер, сөз таптары, синтаксис: 151 сұрақ', filter: (q) => q.m === 'rus', defaultCount: 20, time: 25 },
  {
    id: 'orbit',
    glyph: 'book',
    ru: 'Reading',
    kk: 'Reading',
    descRu: 'Английский язык: чтение, письмо и аудирование · 106 вопросов',
    descKk: 'Ағылшын тілі: оқу, жазу және тыңдалым · 106 сұрақ',
    questions: ORBIT_QUESTIONS,
    passages: ORBIT_PASSAGES,
    quizChoices: ORBIT_CHOICES,
    defaultCount: 20,
    time: 25,
  },
];
// Пиксельные глифы 5x5 для карточек
export const GLYPHS = {
  planet: ['.###.','#...#','#####','#...#','.###.'],
  people: ['.#.#.','.#.#.','#####','#.#.#','#...#'],
  crown:  ['#.#.#','#####','#####','.###.','.###.'],
  link:   ['##.##','#...#','#####','#...#','##.##'],
  bolt:   ['..##.','.##..','####.','..##.','.##..'],
  book:   ['##.##','#.#.#','#.#.#','#.#.#','#####'],
  cup:    ['#####','#####','.###.','..#..','.###.'],
};
