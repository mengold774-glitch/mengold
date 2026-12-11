// Run against a build with VITE_GOOGLE_CLIENT_ID=mock-client.apps.googleusercontent.com.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const url=process.env.TEST_URL||'http://localhost:4173/';
try {
  for(const mode of ['existing','new','conflict']) {
    const ctx=await browser.newContext({viewport:{width:390,height:844}});
    let revision=2, saved, signed=false, conflictOnce=true, actions=[];
    await ctx.addInitScript(mode=>{
      localStorage.setItem('mengold.v1',JSON.stringify({lang:'ru',sound:false,...(mode==='new'?{}:{nick:'OldPlayer',nickOk:true,played:7,answered:10,correct:8,best:{soc:{mode:'round',v:900}},wrong:['q1'],wrongPick:{q1:2}})}));
      localStorage.setItem('mengold.token','a'.repeat(48));
      window.google={accounts:{id:{
        initialize:opts=>{window.__google=opts;},
        renderButton:el=>{const b=document.createElement('button');b.textContent='Войти через Google';b.onclick=()=>window.__google.callback({credential:'mock-signed-token'});el.append(b);},
      }}};
    },mode);
    await ctx.route('**/api/*',async r=>{
      const {path,args}=r.request().postDataJSON();
      let value=[];
      if(path==='googleAccounts:status')value={linked:signed,nick:signed?'OldPlayer':null};
      if(path==='leaderboard:me')value=null;
      if(path==='googleAccounts:signIn'){
        actions.push(args);
        if(mode==='conflict')value={ok:false,error:'google_account_conflict'};
        else if(mode==='new'&&!args.nick)value={ok:false,error:'google_nick_required'};
        else {signed=true;value={ok:true,token:'b'.repeat(48),nick:args.nick||'OldPlayer',linked:true};}
      }
      if(path==='progress:load')value={data:{played:9,answered:20,correct:15,best:{soc:{mode:'round',v:1200}},wrong:['q2'],last:{}},revision};
      if(path==='progress:save'){
        await new Promise(resolve=>setTimeout(resolve,100));
        if(conflictOnce){conflictOnce=false;revision++;value={ok:false,error:'progress_conflict'};}
        else {saved=args.data;value={ok:true,revision:++revision,data:saved};}
      }
      if(path==='googleAccounts:signOut'){signed=false;value={ok:true};}
      await r.fulfill({json:{status:'success',value}});
    });
    const p=await ctx.newPage();await p.goto(url);
    if(mode!=='new')await p.locator('#accountBtn').click();
    await p.locator('#googleButton button').click();
    if(mode==='conflict'){
      await p.waitForFunction(()=>document.querySelector('#entryStatus')?.textContent.includes('другим игроком'));
      assert.equal(await p.evaluate(()=>localStorage.getItem('mengold.token')),'a'.repeat(48));
      assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('mengold.v1')).played),7);
    } else {
      if(mode==='new'){await p.locator('#entryNick').fill('NewPlayer');await p.locator('#entryRegistration button').click();}
      await p.locator('.entry-linked').waitFor();
      assert.equal(await p.evaluate(()=>localStorage.getItem('mengold.token')),'b'.repeat(48));
      assert.equal(saved.played,9,'Initial merge uses max, not duplicate counts');
      assert.equal(saved.best.soc.v,1200);
      if(mode==='existing')assert.deepEqual(saved.wrong.sort(),['q1','q2']);
      assert.equal(actions[0].idToken,'mock-signed-token');
      p.on('dialog',d=>d.accept());
      await p.evaluate(()=>window.dispatchEvent(new Event('online')));
      await p.locator('[data-entry=logout]').click();
      await p.locator('#googleButton button').waitFor();
      await p.waitForTimeout(250);
      assert.equal(await p.evaluate(()=>localStorage.getItem('mengold.account')),null);
      assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('mengold.v1')).nick),'');
      assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('mengold.v1')).played),0,'Pending uploads cannot resurrect signed-out state');
    }
    await ctx.close();
  }
  console.log('Accounts: legacy binding + progress CAS retry/merge, new Google nickname registration, conflict preservation and device sign-out passed (mock GIS/API).');
} finally { await browser.close(); }
