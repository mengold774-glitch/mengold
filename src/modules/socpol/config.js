// Модуль «Соц-пол»: данные и наборы. Вопросы лежат в questions.json.
// Поле a: индекс верного ответа в исходном порядке; в игре варианты перемешиваются.
import questions from './questions.json';
export const QUESTIONS = questions;
export const SETS = [
  { id: 'all',  glyph: 'planet', ru: 'Соц-пол', kk: 'Әлеум-саяс', descRu: 'Все 150 вопросов экзамена вперемешку', descKk: 'Емтиханның барлық 150 сұрағы', filter: () => true, defaultCount: 20, time: 25, main: true },
  { id: 'soc',  glyph: 'people', ru: 'Социология', kk: 'Әлеуметтану', descRu: 'Модуль «Социология», 50 вопросов', descKk: '«Әлеуметтану» модулі, 50 сұрақ', filter: (q) => q.m === 'soc', defaultCount: 20, time: 25 },
  { id: 'pol',  glyph: 'crown',  ru: 'Политология', kk: 'Саясаттану', descRu: 'Модуль «Политология», 50 вопросов', descKk: '«Саясаттану» модулі, 50 сұрақ', filter: (q) => q.m === 'pol', defaultCount: 20, time: 25 },
  { id: 'mix',  glyph: 'link',   ru: 'Соц-пол микс', kk: 'Аралас блок', descRu: 'Смешанный блок: общество и власть, 50 вопросов', descKk: 'Аралас блок: қоғам мен билік, 50 сұрақ', filter: (q) => q.m === 'mix', defaultCount: 20, time: 25 },
  { id: 'blitz', glyph: 'bolt',  ru: 'Блиц', kk: 'Блиц', descRu: '10 случайных вопросов, по 12 секунд на каждый', descKk: '10 кездейсоқ сұрақ, әрқайсысына 12 секунд', filter: () => true, defaultCount: 10, fixedCount: 10, time: 12 },
];
// Пиксельные глифы 5x5 для карточек
export const GLYPHS = {
  planet: ['.###.','#...#','#####','#...#','.###.'],
  people: ['.#.#.','.#.#.','#####','#.#.#','#...#'],
  crown:  ['#.#.#','#####','#####','.###.','.###.'],
  link:   ['##.##','#...#','#####','#...#','##.##'],
  bolt:   ['..##.','.##..','####.','..##.','.##..'],
};
