// Public-orbit question banks and modules.
import culture from '../culture/questions.json';
import russian from '../russian/questions.json';
export const QUESTIONS = [...culture, ...russian];
export const SETS = [
  { id: 'culture', glyph: 'book', ru: 'Культура и психология', kk: 'Мәдениет және психология', descRu: 'Культурология и психология общения: 150 вопросов', descKk: 'Мәдениеттану және қарым-қатынас психологиясы: 150 сұрақ', filter: (q) => q.m === 'culture', defaultCount: 20, time: 25, main: true },
  { id: 'russian', glyph: 'book', ru: 'Русский язык', kk: 'Орыс тілі', descRu: 'Русский язык А2: 200 основных вопросов и 1 дополнительный', descKk: 'Орыс тілі А2: 200 негізгі сұрақ және 1 қосымша', filter: (q) => q.m === 'russian', defaultCount: 20, time: 25, main: true },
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
