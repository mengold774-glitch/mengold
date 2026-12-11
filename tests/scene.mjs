import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const url=process.env.TEST_URL||'http://localhost:4173/';
const out=process.env.SCENE_SCREENSHOTS||'/tmp/scene-shots';
fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 for(const [width,lang]of [[1440,'ru'],[390,'kk']]){
  const ctx=await browser.newContext({viewport:{width,height:width===1440?1000:844}});
  await ctx.addInitScript(lang=>{
   localStorage.setItem('mengold.v1',JSON.stringify({lang,sound:false}));
   window.google={accounts:{id:{initialize(){},renderButton(el){const b=document.createElement('button');b.textContent='Google';el.append(b);}}}};
   window.__draws=0;window.__contexts=new Set();
   for(const type of [WebGLRenderingContext,WebGL2RenderingContext]){
    for(const method of ['drawElements','drawArrays']){
     const original=type.prototype[method];
     type.prototype[method]=function(...args){window.__draws++;window.__contexts.add(this);return original.apply(this,args);};
    }
   }
  },lang);
  await ctx.route('**/api/*',r=>r.fulfill({json:{status:'success',value:r.request().postDataJSON().path==='googleAccounts:status'?{linked:false}:[]}}));
  const p=await ctx.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error'&&/WebGL|THREE|shader/i.test(m.text()))errors.push(m.text());});
  const map=p.waitForResponse(r=>r.url().endsWith('earth-land.png')&&r.status()===200);
  await p.goto(url);await map;
  await p.locator('#entryPlanet[data-scene=saturn-earth][data-motion=animated]').waitFor({state:'attached'});
  await p.waitForTimeout(1200);
  const canvas=p.locator('.entry-scene .planet-canvas');
  const a=await canvas.screenshot();await p.waitForTimeout(900);
  const b=await canvas.screenshot();
  assert(!a.equals(b),'Saturn shimmer/drift, Earth rotation and stars animate');
  await p.screenshot({path:`${out}/animated-${width}-${lang}.png`,fullPage:true});
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.locator('#entryPlanet[data-motion=still]').waitFor({state:'attached'});
  await p.waitForTimeout(200);
  const frozenA=await canvas.screenshot();
  const draws=await p.evaluate(()=>window.__draws);
  await p.waitForTimeout(650);
  const frozenB=await canvas.screenshot();
  assert(frozenA.equals(frozenB),'Reduced-motion scene is pixel-identical at rest');
  assert.equal(await p.evaluate(()=>window.__draws),draws,'Reduced motion stops idle GPU draws');
  await p.screenshot({path:`${out}/reduced-${width}-${lang}.png`,fullPage:true});
  await p.emulateMedia({reducedMotion:'no-preference'});await p.waitForTimeout(350);
  assert(await p.evaluate(()=>window.__draws)>draws,'Animation resumes after preference change');
  assert.equal(await p.evaluate(()=>window.__contexts.size),1,'One persistent WebGL context');
  await p.locator('[data-entry=continue]').last().click();await p.locator('#introTitle').waitFor();
  await p.locator('#introSkip').click();
  await p.locator('#accountBtn').click();
  await p.locator('#entryPlanet[data-scene=saturn-earth]').waitFor({state:'attached'});
  await p.keyboard.press('Escape');
  assert.deepEqual(errors,[]);
  console.log(`Scene ${width} ${lang}: animation, frozen reduced-motion/no idle GPU draws, resume, Earth map, shared context and guest roundtrip PASS`);
  await ctx.close();
 }
}finally{await browser.close();}
