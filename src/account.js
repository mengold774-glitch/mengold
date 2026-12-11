import { store } from './store.js';
import { accounts, token } from './net.js';
import { googleClientId } from './config.js';

export const GOOGLE_CLIENT_ID = googleClientId;
const KEY = 'mengold.account';
export const signedIn = () => !!localStorage.getItem(KEY);
let syncHealthy = true;
export const syncIsHealthy = () => syncHealthy;
let gis;
export function loadGoogle() {
  if (!GOOGLE_CLIENT_ID) return Promise.reject(new Error('google_unavailable'));
  if (window.google?.accounts?.id) return Promise.resolve(window.google);
  if (!gis) gis = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const timeout = setTimeout(() => { script.remove(); gis = null; reject(new Error('offline')); }, 10000);
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.onload = () => { clearTimeout(timeout); resolve(window.google); };
    script.onerror = () => { clearTimeout(timeout); script.remove(); gis = null; reject(new Error('offline')); };
    document.head.append(script);
  });
  return gis;
}
export async function signIn(credential, nick) {
  const result = await accounts.google(credential, nick);
  localStorage.setItem(KEY, '1'); // display hint only; server session is authoritative
  if (result.nick) store.set({ nick: result.nick, nickOk: true });
  await syncProgress().catch(() => {});
  document.dispatchEvent(new CustomEvent('accountchange'));
  return result;
}

const fields = ['played','answered','correct','best','wrong','wrongPick','last'];
const progress = () => Object.fromEntries(fields.map(k => [k, store.get()[k] ?? (['played','answered','correct'].includes(k) ? 0 : k === 'wrong' ? [] : {})]));
let syncing = false, applying = false, timer, dirty = false, suspended = false;
const BASE = 'mengold.cloudBase';
function readBase() { try { return JSON.parse(localStorage.getItem(BASE) || 'null'); } catch { return null; } }
function merge(remote, local, base) {
  const r = remote || {}, b = base || {};
  const out = { ...r };
  for (const key of ['played','answered','correct']) {
    out[key] = base ? Math.max(0, r[key] || 0) + Math.max(0, (local[key] || 0) - (b[key] || 0)) : Math.max(r[key] || 0, local[key] || 0);
  }
  out.correct = Math.min(out.correct, out.answered);
  out.best = { ...r.best };
  for (const [key, value] of Object.entries(local.best || {})) {
    const old = out.best[key];
    if (!old || (value.mode === 'round' ? value.v > (old.v || 0) : value.acc > (old.acc || 0))) out.best[key] = value;
  }
  const removed = new Set((b.wrong || []).filter(id => !local.wrong.includes(id)));
  out.wrong = [...new Set([...(r.wrong || []), ...local.wrong])].filter(id => !removed.has(id));
  out.wrongPick = { ...r.wrongPick, ...local.wrongPick };
  for (const id of Object.keys(out.wrongPick)) if (!out.wrong.includes(id)) delete out.wrongPick[id];
  out.last = { ...r.last, ...local.last };
  return out;
}
export async function syncProgress() {
  if (!signedIn() || suspended) return;
  if (syncing) { dirty = true; return; }
  syncing = true;
  const before = progress();
  const base = readBase();
  try {
    for (let tries = 0; tries < 3; tries++) {
      const remote = await accounts.load();
      const merged = merge(remote?.data, before, base?.data);
      try {
        const saved = await accounts.save(merged, remote?.revision || 0);
        localStorage.setItem(BASE, JSON.stringify({ data: merged, revision: saved.revision }));
        applying = true;
        // Preserve any round completed while the request was in flight.
        const current = progress();
        store.set(merge(merged, current, before));
        applying = false;
        syncHealthy = true;
        document.dispatchEvent(new CustomEvent('progresssync', { detail: { ok: true } }));
        return;
      } catch (e) { if (!/conflict/.test(e.code || e.message) || tries === 2) throw e; }
    }
  } catch (e) {
    syncHealthy = false;
    document.dispatchEvent(new CustomEvent('progresssync', { detail: { ok: false } }));
    throw e;
  } finally {
    syncing = false;
    if (dirty) { dirty = false; clearTimeout(timer); timer = setTimeout(() => syncProgress().catch(()=>{}), 600); }
  }
}
export async function refreshAccount() {
  const credential = token();
  const result = await accounts.status();
  if (token() !== credential) return result; // Ignore a pre-login response.
  if (result.linked) {
    localStorage.setItem(KEY,'1');
    if (result.nick) store.set({nick:result.nick,nickOk:true});
    await syncProgress();
  } else localStorage.removeItem(KEY);
  document.dispatchEvent(new CustomEvent('accountchange'));
  return result;
}
export async function signOut() {
  // A background upload must finish before credentials/local state are removed.
  while (syncing) await new Promise(resolve => setTimeout(resolve, 50));
  await syncProgress(); // Do not discard unsynced progress on network failure.
  suspended = true; clearTimeout(timer); dirty = false;
  try {
    await accounts.signOut();
    localStorage.removeItem(KEY); localStorage.removeItem(BASE);
    accounts.forget();
    store.set({ nick:'', nickOk:false, played:0, answered:0, correct:0, best:{}, wrong:[], wrongPick:{}, last:{} });
    document.dispatchEvent(new CustomEvent('accountchange'));
  } finally { suspended = false; }
}
document.addEventListener('storechange', e => {
  if (applying || !signedIn() || !fields.some(k => k in e.detail)) return;
  clearTimeout(timer); timer = setTimeout(() => syncProgress().catch(()=>{}), 700);
});
window.addEventListener('online', () => { if(signedIn()) syncProgress().catch(()=>{}); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && signedIn()) syncProgress().catch(()=>{}); });
setInterval(() => { if (!document.hidden && signedIn()) syncProgress().catch(()=>{}); }, 60000);
