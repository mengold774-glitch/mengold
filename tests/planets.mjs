import { chromium } from 'playwright';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const url = process.env.TEST_URL || 'http://127.0.0.1:4173/';
const live = process.env.LIVE === '1';
const out = process.env.SCREENSHOTS || '/tmp/mercury-shots';
fs.mkdirSync(out, {recursive:true});
const browser = await chromium.launch({args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const results = [];
try {
 for (const mobile of [false,true]) for (const lang of ['ru','kk']) {
  const label = `${mobile?'mobile':'desktop'}-${lang}`;
  const ctx = await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1440,height:1000},isMobile:mobile,deviceScaleFactor:1});
  await ctx.addInitScript(lang => {
   localStorage.setItem('mengold.v1',JSON.stringify({nick:'MercuryVisitor',nickOk:false,lang,sound:false}));
   const orig = HTMLCanvasElement.prototype.getContext;
   window.__glContexts = new Set();
   HTMLCanvasElement.prototype.getContext = function(type,...args) {
    const result = orig.call(this,type,...args);
    if(result && /webgl/.test(type)) window.__glContexts.add(result);
    return result;
   };
  },lang);
  const page = await ctx.newPage(), errors=[], mutations=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error' && /THREE|WebGL|shader|context/i.test(m.text()))errors.push(m.text())});
  if (!live) await ctx.route('**/api/*', async r => {
   const {path} = r.request().postDataJSON();
   let value=[];
   if(path==='leaderboard:top') value={players:0,list:[]};
   if(path==='leaderboard:me') value=null;
   if(path==='leaderboard:nickFree') value=true;
   await r.fulfill({json:{status:'success',value}});
  });
  page.on('request',r=>{if(r.url().endsWith('/api/mutation'))mutations.push(r.postData())});
  await page.goto(url);
  await page.locator('#createQuizBtn').waitFor();
  await page.waitForTimeout(1100);
  await page.screenshot({path:`${out}/${label}-home-before.png`});
  // Ordinary controls only: orbit -> Mercury -> Earth -> Saturn.
  await page.locator('#createQuizBtn').click();
  await page.locator('#mercury').waitFor({state:'attached'});
  await page.waitForTimeout(1100);
  assert.equal(await page.locator('.planet-canvas[data-planet=mercury]').count(),1);
  await page.screenshot({path:`${out}/${label}-builder.png`});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.locator('[name=title]').fill(`Mercury ${label}`);
  await page.locator('[data-act=board]').click();
  await page.locator('.board').waitFor();
  await page.waitForTimeout(1100);
  assert.equal(await page.locator('.planet-canvas[data-planet=earth]').count(),1);
  await page.screenshot({path:`${out}/${label}-leaderboard.png`});
  await page.locator('[data-act=exit]').click();
  await page.waitForTimeout(1100);
  assert.equal(await page.locator('.planet-canvas[data-planet=saturn]').count(),1);
  await page.screenshot({path:`${out}/${label}-home-after.png`});
  if(!live) {
   await page.locator('#createQuizBtn').click();
   await page.waitForTimeout(240);
   await page.screenshot({path:`${out}/${label}-transition.png`});
   // The flight is visual only; a form remains usable while it runs.
   await page.locator('[name=title]').fill('Input during flight');
   await page.locator('[data-act=add]').click();
   assert.equal(await page.locator('.builder-question').count(),4);
   await page.locator('[data-remove="3"]').click();
   assert.equal(await page.locator('.builder-question').count(),3);
   await page.locator('[data-act=exit]').click();
   for(let i=0;i<8;i++){
    await page.locator('#createQuizBtn').click();
    await page.locator('[data-act=board]').click();
    await page.locator('[data-act=exit]').click();
   }
   await page.waitForTimeout(1200);
   assert.equal(await page.locator('.planet-flight').count(),0);
   assert.equal(await page.evaluate(()=>window.__glContexts.size),1,'Only one WebGL context throughout repeat navigation');
   await page.emulateMedia({reducedMotion:'reduce'});
   await page.locator('#createQuizBtn').click();
   await page.waitForTimeout(50);
   assert.equal(await page.locator('.planet-flight').count(),0);
   assert.equal(await page.locator('[name=title]').inputValue(),'Input during flight');
   await page.screenshot({path:`${out}/${label}-reduced-motion.png`});
  }
  assert.deepEqual(errors,[]);
  assert.deepEqual(mutations,[],'Navigation must never mutate production data');
  results.push({label,passed:true,contexts:await page.evaluate(()=>window.__glContexts.size),mutations:mutations.length,errors});
  await ctx.close();
 }
 console.log(JSON.stringify({url,live,results,out},null,2));
 fs.writeFileSync(`${out}/results.json`,JSON.stringify({url,live,results},null,2));
} finally {await browser.close();}
