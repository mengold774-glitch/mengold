import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const url=process.env.TEST_URL || 'http://127.0.0.1:4173/';
const out=process.env.LIMIT_SHOTS || '/tmp/free-limit-shots';
fs.mkdirSync(out,{recursive:true});
const plans=[{tier:'free',price:0,days:0,dailyQuizzes:3,maxQuestions:30},{tier:'plus',price:300,days:30,dailyQuizzes:10,maxQuestions:50},{tier:'pro',price:500,days:45,dailyQuizzes:30,maxQuestions:100}];
const browser=await chromium.launch({args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
 for(const width of [1440,390])for(const lang of ['ru','kk']){
  const ctx=await browser.newContext({viewport:{width,height:width===390?844:1000},reducedMotion:'reduce'});
  await ctx.addInitScript(lang=>localStorage.setItem('mengold.v1',JSON.stringify({nick:'Visitor',nickOk:true,lang,sound:false,last:{all:{count:150,mode:'train'},soc:{count:50},culture:{count:150}},wrong:Array.from({length:40},(_,i)=>i+1)})),lang);
  let tier='free',creator=false,expired=false,creatorProfile=false,creatorBoard=false;
  const status=()=>({tier,creator,nick:'Visitor',badges:creator?['creator']:tier==='free'?[]:[tier],expiresAt:tier==='free'?null:Date.now()+(expired?-1000:86400000),limits:plans.find(p=>p.tier===tier),plans});
  await ctx.route('**/api/*',r=>{
   const {path}=r.request().postDataJSON();
   const value=path==='subscriptions:status'?status():path==='leaderboard:me'?{nick:'Visitor',badges:creatorProfile?['creator']:[],rank:null}:path==='googleAccounts:status'?{linked:false,nick:null}:path==='leaderboard:top'?{players:creatorBoard?1:0,list:creatorBoard?[{nick:'Visitor',badges:['creator']}]:[]}:path==='leaderboard:claim'?{nick:'Visitor',badges:[]}:path==='leaderboard:submit'?{gained:0,rank:1}:[];
   return r.fulfill({json:{status:'success',value}});
  });
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(url);await p.locator('.orbit-card[data-id=all]').click({force:true});
  await p.locator('.lobby-card').waitFor();
  await p.screenshot({path:`${out}/lobby-${width}-${lang}.png`});
  assert.deepEqual(await p.locator('[data-count]').evaluateAll(bs=>bs.map(b=>+b.dataset.count)),[10,20,30,150]);
  assert.equal(await p.locator('.chip.on').getAttribute('data-count'),'20','old full-module preference must be reset');
  assert.match(await p.locator('[data-count="150"]').innerText(),/Plus \/ Pro \/ Creator/);
  assert.equal(await p.locator('[data-count="150"] svg').count(),1);
  await p.screenshot({path:`${out}/lobby-${width}-${lang}.png`});
  // Keyboard activation opens the plans, and returning retains a safe count.
  await p.locator('[data-count="150"]').focus();await p.keyboard.press('Space');
  await p.locator('.member-reason').waitFor();
  assert.match(await p.locator('.member-reason').innerText(),/Creator/);
  await p.locator('.member-plan').first().waitFor();
  await p.screenshot({path:`${out}/reason-${width}-${lang}.png`});
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await p.locator('[data-act=exit]').click();
  await p.locator('.lobby-card').waitFor();
  assert.equal(await p.locator('.chip.on').getAttribute('data-count'),'20');
  // Both round and training allow free 10/20/30; play through a complete free run.
  for(const mode of ['train','round']){
   for(const count of [10,20,30]){
    await p.locator(`[data-mode=${mode}]`).click();await p.locator(`[data-count="${count}"]`).click();await p.locator('[data-act=start]').click();
    assert.match(await p.locator('.qmeta').innerText(),new RegExp(`1 / ${count}`));
    if(mode==='train' && count===10){
     for(let i=0;i<count;i++){await p.locator('.ans').first().click();await p.locator('[data-act=next]').click();}
     await p.locator('.result').waitFor();await p.locator('[data-act=again]').click();
     assert.match(await p.locator('.qmeta').innerText(),/1 \/ 10/);
    }
    await p.locator('[data-act=exit]').click();await p.locator('[data-m=yes]').click();
    await p.locator('.orbit-card[data-id=all]').click({force:true});await p.locator('.lobby-card').waitFor();
   }
  }
  await p.locator('[data-act=exit]').click();
  for(const id of ['soc','pol']){
   assert.equal(await p.locator(`.orbit-card[data-id=${id}]`).count(),0,`${id} orbit should be removed`);
  }
  for(const [id,total] of [['mix',50],['culture',150]]){
   await p.locator(`.orbit-card[data-id=${id}]`).click({force:true});await p.locator('.lobby-card').waitFor();
   assert.equal(await p.locator('.chip-locked').getAttribute('data-count'),String(total));
   assert.ok(+(await p.locator('.chip.on').getAttribute('data-count'))<=30);
   await p.locator('[data-act=exit]').click();
  }
  await p.locator('.orbit-card[data-id=blitz]').click({force:true});await p.locator('[data-act=start]').click();
  assert.match(await p.locator('.qmeta').innerText(),/1 \/ 10/);
  await p.locator('[data-act=exit]').click();await p.locator('[data-m=yes]').click();
  // Paid tiers and server Creator capability retain full access. Expired paid does not.
  for(const scenario of ['plus','pro','creator','expired']){
   tier=scenario==='pro'?'pro':scenario==='creator'?'free':'plus';creator=scenario==='creator';expired=scenario==='expired';
   await p.locator('.orbit-card[data-id=all]').click({force:true});await p.locator('.lobby-card').waitFor();
   if(expired){await p.locator('.chip-locked').waitFor();}
   else {
    await p.waitForFunction(()=>!document.querySelector('.chip-locked'));
    await p.locator('[data-count="150"]').click();await p.locator('[data-act=start]').click();
    assert.match(await p.locator('.qmeta').innerText(),/1 \/ 150/);
    await p.screenshot({path:`${out}/${scenario}-${width}-${lang}.png`});
    await p.locator('[data-act=exit]').click();await p.locator('[data-m=yes]').click();continue;
   }
   await p.locator('[data-act=exit]').click();
  }
  const readingChoices=[
   ['random-10',10],
   ['reading-1',15],['reading-2',16],['reading-3',15],
   ['writing-1',10],['writing-2',10],['writing-3',10],
   ['listening-free-time',10],['listening-assignment',10],['listening-missing-class',10],
  ];
  for(const [choice,count] of readingChoices){
   await p.locator('.orbit-card[data-id=orbit]').click({force:true});await p.locator('.lobby-card').waitFor();
   assert.equal(await p.locator('[data-choice]').count(),11);
   assert.equal(await p.locator('[data-count]').count(),0);
   await p.locator(`[data-choice="${choice}"]`).click();
   await p.locator('[data-act=start]').click();
   assert.match(await p.locator('.qmeta').innerText(),new RegExp(`1 / ${count}`),`${choice} should start its complete question set`);
   await p.locator('[data-act=exit]').click();await p.locator('[data-m=yes]').click();
  }
  for(const source of ['profile','leaderboard']){
   tier='free';creator=false;expired=false;creatorProfile=source==='profile';creatorBoard=source==='leaderboard';
   await p.locator('.orbit-card[data-id=orbit]').click({force:true});await p.locator('.lobby-card').waitFor();
   assert.equal(await p.locator('[data-choice="all"]').count(),1);
   await p.locator('[data-choice="all"]').click();
   await p.waitForFunction(()=>{const b=document.querySelector('[data-choice="all"]');return b&&!b.classList.contains('chip-locked');});
   await p.locator('[data-choice="all"]').click();await p.locator('[data-act=start]').click();
   assert.match(await p.locator('.qmeta').innerText(),/1 \/ 106/);
   await p.locator('[data-act=exit]').click();await p.locator('[data-m=yes]').click();
  }
  assert.deepEqual(errors,[]);await ctx.close();console.log(`PASS full-module access ${width} ${lang}`);
 }
}finally{await browser.close();}
