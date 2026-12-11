import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const url=process.env.TEST_URL || 'http://127.0.0.1:4173/';
const out=process.env.SUBS_SCREENSHOTS || '/tmp/subs-shots';
fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const plans=[{tier:'free',price:0,days:0,dailyQuizzes:3,maxQuestions:30},{tier:'plus',price:300,days:30,dailyQuizzes:10,maxQuestions:50},{tier:'pro',price:500,days:45,dailyQuizzes:30,maxQuestions:100}];
try{
 for(const width of [1440,390,320])for(const lang of ['ru','kk','both']){
  const c=await browser.newContext({viewport:{width,height:1000},reducedMotion:'reduce'});
  await c.addInitScript(lang=>localStorage.setItem('mengold.v1',JSON.stringify({nick:'Visitor',nickOk:true,lang,sound:false})),lang);
  let tier=lang==='both'?'plus':'free',restored=false,used=false;
  const status=()=>({tier,nick:restored?'Restored':'Visitor',badges:tier==='free'?[]:[tier],expiresAt:tier==='free'?null:Date.now()+45*86400000,limits:plans.find(p=>p.tier===tier),plans});
  await c.route('**/api/*',async r=>{
   const {path,args}=r.request().postDataJSON();let value=[];
   if(path==='subscriptions:status')value=status();
   if(path==='subscriptions:redeem'){
    if(args.code==='INVALID')value={ok:false,error:'promo_invalid'};
    else if(used)value={ok:false,error:'promo_already_used'};
    else {tier='pro';used=true;value={ok:true,...status()};}
   }
   if(path==='subscriptions:recoveryCode')value={code:'ABCD-1234-ABCD-1234-ABCD-1234-ABCD-1234'};
   if(path==='subscriptions:restore'){assert.equal(args.newToken.length,48);restored=true;value={ok:true,nick:'Restored'};}
   if(path==='community:approved')value=[{id:'fixture',title:'Author fixture',description:'Quiz',language:'ru',count:3,status:'approved',author:'Owner',authorBadges:['creator','plus']}];
   if(path==='community:get')value={id:'fixture',title:'Author fixture',description:'Quiz',language:'ru',count:3,status:'approved',author:'Owner',authorBadges:['creator','plus'],questions:Array.from({length:3},()=>({q:'Fixture question?',options:['Yes','No'],answer:0,explanation:''}))};
   if(path==='leaderboard:top')value={players:1,list:[{nick:'Owner',badges:['creator','pro'],points:10,tests:1,timeMs:60000,acc:100}]};
   if(path==='leaderboard:me')value={nick:'Visitor',badges:[],rank:null};
   await r.fulfill({json:{status:'success',value}});
  });
  const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(url);await p.locator('#membershipBtn').click();
  await p.locator('.member-plan').first().waitFor();
  assert.equal(await p.locator('.plan-buy').count(),2);
  assert.deepEqual(await p.locator('.plan-buy').evaluateAll(xs=>xs.map(x=>x.href)),['https://t.me/wernzer','https://t.me/wernzer']);
  assert.match(await p.locator('#memberCurrent').textContent(),tier==='plus'?/PLUS/:/FREE/);
  assert.match(await p.locator('.membership-page .studio-head').textContent(),lang==='kk'?/ЖАЗЫЛЫМ/:/ПОДПИСКА/);
  assert.match(await p.locator('#memberPlans').textContent(),/300/);
  assert.match(await p.locator('#memberPlans').textContent(),/500/);
  await p.screenshot({path:`${out}/plans-${width}-${lang}.png`,fullPage:true});
  await p.locator('#promoCode').fill('INVALID');await p.locator('#promoForm button').click();
  await p.waitForFunction(()=>document.querySelector('#memberStatus').dataset.tone==='bad');
  await p.locator('#promoCode').fill('TEST');await p.locator('#promoForm button').click();
  await p.waitForFunction(()=>document.querySelector('#memberCurrent').textContent.includes('PRO'));
  await p.locator('#promoForm button').click();
  await p.waitForFunction(()=>document.querySelector('#memberStatus').dataset.tone==='bad');
  await p.locator('[data-act=recovery]').click();await p.locator('#recoveryValue').waitFor();
  await p.locator('details summary').click();await p.locator('#restoreCode').fill('ABCD-1234');
  await p.locator('#restoreForm button').click();
  await p.waitForFunction(()=>JSON.parse(localStorage.getItem('mengold.v1')).nick==='Restored');
  await p.locator('[data-act=exit]').click();
  assert.equal(await p.locator('#nickBtn .badge-pro').isVisible(),true);
  assert.ok(await p.locator('#nickBtn .nb-name').evaluate(e=>e.getBoundingClientRect().width>20));
  await p.locator('#createQuizBtn').click();
  await p.locator('.builder-section').waitFor();
  assert.match(await p.locator('.builder-section').textContent(),/3\/100/);
  await p.locator('[data-act=exit]').click();await p.locator('#boardBtn').click();
  await p.locator('.badge-creator').first().waitFor();
  await p.screenshot({path:`${out}/creator-${width}-${lang}.png`,fullPage:true});
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await p.locator('[data-act=exit]').click();await p.locator('#communityBtn').click();
  await p.locator('.community-item .badge-plus').waitFor();
  await p.locator('[data-id=fixture]').click();
  await p.locator('.lobby .badge-creator').waitFor();
  assert.deepEqual(errors,[]);
  await c.close();console.log(`PASS membership ${width} ${lang}`);
 }
}finally{await browser.close();}
