import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const url=process.env.TEST_URL || 'http://127.0.0.1:4173/';
const plans=[{tier:'free',price:0,days:0,dailyQuizzes:3,maxQuestions:30},{tier:'plus',price:300,days:30,dailyQuizzes:10,maxQuestions:50},{tier:'pro',price:500,days:45,dailyQuizzes:30,maxQuestions:100}];
const browser=await chromium.launch({args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
 for(const [width,lang] of [[1440,'ru'],[390,'kk']]){
  const ctx=await browser.newContext({viewport:{width,height:width===390?844:1000},reducedMotion:'reduce'});
  await ctx.addInitScript(lang=>localStorage.setItem('mengold.v1',JSON.stringify({nick:'Visitor',nickOk:true,lang,sound:false,wrong:Array.from({length:40},(_,i)=>i+1)})),lang);
  let tier='free',creator=false,expired=false,creatorProfile=false,creatorBoard=false;
  const status=()=>({tier,creator,nick:'Visitor',badges:creator?['creator']:tier==='free'?[]:[tier],expiresAt:tier==='free'?null:Date.now()+(expired?-1000:86400000),limits:plans.find(p=>p.tier===tier),plans});
  await ctx.route('**/api/*',r=>{
   const {path}=r.request().postDataJSON();
   const value=path==='subscriptions:status'?status():path==='leaderboard:me'?{nick:'Visitor',badges:creatorProfile?['creator']:[],rank:null}:path==='googleAccounts:status'?{linked:false,nick:null}:path==='leaderboard:top'?{players:creatorBoard?1:0,list:creatorBoard?[{nick:'Visitor',badges:['creator']}]:[]}:path==='leaderboard:claim'?{nick:'Visitor',badges:[]}:path==='leaderboard:submit'?{gained:0,rank:1}:[];
   return r.fulfill({json:{status:'success',value}});
  });
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(url);
  assert.equal(await p.locator('.orbit-card').count(),2,'Culture and Russian language should be the public subject orbits');
  assert.match(await p.locator('.orbit-card[data-id=culture] .oc-meta').textContent(),/150/);
  assert.match(await p.locator('.orbit-card[data-id=russian] .oc-meta').textContent(),/201/);
  for(const id of ['all','soc','pol','mix','blitz','orbit','rus']) assert.equal(await p.locator(`.orbit-card[data-id=${id}]`).count(),0,`${id} orbit should be removed`);

  await p.locator('.orbit-card[data-id=culture]').click({force:true});
  await p.locator('.lobby-card').waitFor();
  assert.deepEqual(await p.locator('[data-count]').evaluateAll(bs=>bs.map(b=>+b.dataset.count)),[10,20,30,150]);
  assert.match(await p.locator('[data-count="150"]').innerText(),/Plus \/ Pro \/ Creator/);
  await p.locator('[data-count="30"]').click();
  await p.locator('[data-act=start]').click();
  assert.match(await p.locator('.qmeta').innerText(),/1 \/ 30/);
  await p.locator('[data-act=exit]').click();await p.locator('[data-m=yes]').click();
  await p.locator('.orbit-card[data-id=culture]').click({force:true});

  for(const scenario of ['plus','pro','creator','creator-profile','creator-board','expired']){
   tier=['plus','pro'].includes(scenario)?scenario:scenario==='expired'?'plus':'free';
   creator=scenario==='creator';
   creatorProfile=scenario==='creator-profile';
   creatorBoard=scenario==='creator-board';
   expired=scenario==='expired';
   await p.locator('.lobby > [data-act=exit]').click();
   await p.locator('.orbit-card[data-id=culture]').click({force:true});
   await p.locator('.lobby-card').waitFor();
   if(['creator-profile','creator-board'].includes(scenario)){
    await p.locator('[data-count="150"]').click();
    await p.waitForFunction(()=>{const b=document.querySelector('[data-count="150"]');return b&&!b.classList.contains('chip-locked');});
   } else if(scenario==='expired'){
    assert.equal(await p.locator('.chip-locked[data-count="150"]').count(),1);
    continue;
   } else {
    await p.waitForFunction(()=>!document.querySelector('.chip-locked'));
   }
   await p.locator('[data-count="150"]').click();await p.locator('[data-act=start]').click();
   assert.match(await p.locator('.qmeta').innerText(),/1 \/ 150/,`${scenario} should access the complete module`);
   await p.locator('[data-act=exit]').click();await p.locator('[data-m=yes]').click();
   await p.locator('.orbit-card[data-id=culture]').click({force:true});
  }
  assert.deepEqual(errors,[]);await ctx.close();console.log(`PASS culture and Russian orbits and full-pool access ${width} ${lang}`);
 }
}finally{await browser.close();}
