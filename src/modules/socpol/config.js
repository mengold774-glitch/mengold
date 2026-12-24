// Cultural-psychology question bank and public orbit modules.
import culture from '../culture/questions.json';
export const QUESTIONS = culture;
export const SETS = [
  { id: 'culture', glyph: 'book', ru: 'Культура и психология', kk: 'Мәдениет және психология', descRu: 'Культурология и психология общения: 150 вопросов', descKk: 'Мәдениеттану және қарым-қатынас психологиясы: 150 сұрақ', filter: (q) => q.m === 'culture', defaultCount: 20, time: 25, main: true },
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
