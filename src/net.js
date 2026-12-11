// Глобальный лидерборд: публичный API (Convex), без аккаунтов.
// Игрок = никнейм + случайный секрет в localStorage; сервер хранит только хеш секрета.
const URL_ = import.meta.env.VITE_LB_URL || 'https://glad-quail-860.convex.cloud';
const TK = 'mengold.token';
export function token() {
  let t = localStorage.getItem(TK);
  if (!t) { const a = new Uint8Array(24); crypto.getRandomValues(a); t = [...a].map((b) => b.toString(16).padStart(2, '0')).join(''); localStorage.setItem(TK, t); }
  return t;
}
async function call(kind, path, args) {
  const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 9000);
  try {
    const r = await fetch(`${URL_}/api/${kind}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ path, args, format: 'json' }), signal: ctl.signal });
    const j = await r.json();
    if (j.status !== 'success') { const e = new Error(j.errorData || 'server'); e.code = typeof j.errorData === 'string' ? j.errorData : 'server'; throw e; }
    return j.value;
  } catch (e) { if (!e.code) e.code = 'offline'; throw e; } finally { clearTimeout(tm); }
}
export const lb = {
  nickFree: (nick) => call('query', 'leaderboard:nickFree', { nick }),
  claim: (nick) => call('mutation', 'leaderboard:claim', { nick, token: token() }),
  submit: (r) => call('mutation', 'leaderboard:submit', { token: token(), ...r }),
  top: (limit = 100) => call('query', 'leaderboard:top', { limit }),
  me: () => call('query', 'leaderboard:me', { token: token() }),
};
export const NICK_RE = /^[\p{L}\p{N}_.\- ]{3,16}$/u;
export const community = {
  create: (quiz) => call('mutation', 'community:create', { token: token(), ...quiz }),
  get: (id) => call('query', 'community:get', { id }),
  approved: () => call('query', 'community:approved', {}),
  mine: () => call('query', 'community:mine', { token: token() }),
};

async function checked(path,args) {
  const r=await call('mutation',path,args);
  if(r.ok===false)throw Object.assign(new Error(r.error),{code:r.error});
  return r;
}
export const subscriptions={
  status:()=>call('query','subscriptions:status',{token:token()}),
  redeem:code=>checked('subscriptions:redeem',{token:token(),code}),
  recoveryCode:()=>checked('subscriptions:recoveryCode',{token:token()}),
  restore:async code=>{
    const bytes=crypto.getRandomValues(new Uint8Array(24));
    const newToken=[...bytes].map(b=>b.toString(16).padStart(2,'0')).join('');
    const result=await checked('subscriptions:restore',{code,newToken});
    localStorage.setItem(TK,newToken);
    localStorage.removeItem('mengold.account');
    localStorage.removeItem('mengold.cloudBase');
    return result;
  },
};

function resultChecked(result) {
  if (result.ok === false) throw Object.assign(new Error(result.error), { code: result.error });
  return result;
}
export const accounts = {
  google: async (idToken, nick) => {
    const result = resultChecked(await call('action', 'googleAccounts:signIn', {
      idToken, token: token(), ...(nick ? { nick } : {}),
    }));
    // Never replace an existing bearer credential before server success.
    localStorage.setItem(TK, result.token);
    return result;
  },
  status: () => call('query', 'googleAccounts:status', { token: token() }),
  signOut: () => call('mutation', 'googleAccounts:signOut', { token: token() }),
  forget: () => localStorage.removeItem(TK),
  load: () => call('query', 'progress:load', { token: token() }),
  save: (data, baseRevision) => call('mutation', 'progress:save', { token: token(), data, baseRevision }).then(resultChecked),
};
