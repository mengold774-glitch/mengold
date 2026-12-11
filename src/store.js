const K = 'mengold.v1';
const def = { lang: 'ru', sound: true, played: 0, answered: 0, correct: 0, best: {}, wrong: [], last: {} };
let s;
try { s = { ...def, ...JSON.parse(localStorage.getItem(K) || '{}') }; } catch { s = { ...def }; }
export const store = {
  get: () => s,
  set(patch) { s = { ...s, ...patch }; try { localStorage.setItem(K, JSON.stringify(s)); } catch {} document.dispatchEvent(new CustomEvent('storechange',{detail:patch})); },
};
