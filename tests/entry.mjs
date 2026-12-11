import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const url = process.env.TEST_URL || 'http://localhost:4173/';
const out = process.env.ENTRY_SCREENSHOTS || '/tmp/entry-shots';
fs.mkdirSync(out,{recursive:true});
const browser = await chromium.launch({args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
  for (const width of [1440,768,390,320]) for (const lang of ['ru','kk','both']) {
    const ctx = await browser.newContext({viewport:{width,height:width<600?844:1000},reducedMotion:'reduce'});
    await ctx.addInitScript(lang=>{
      if(!localStorage.getItem('mengold.v1'))localStorage.setItem('mengold.v1',JSON.stringify({lang,sound:false}));
      window.__contexts=new Set();
      // Avoid contacting Google during layout/navigation regression.
      window.google={accounts:{id:{initialize(){},renderButton(el){const b=document.createElement('button');b.textContent='Google';el.append(b);}}}};
      const get=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(type,...args){const r=get.call(this,type,...args);if(r&&/webgl/.test(type))window.__contexts.add(r);return r;};
    },lang);
    let mutations=0;
    await ctx.route('**/api/*',r=>{
      const {path}=r.request().postDataJSON();
      if(r.request().url().endsWith('/mutation'))mutations++;
      return r.fulfill({json:{status:'success',value:path==='googleAccounts:status'?{linked:false,nick:null}:path==='leaderboard:me'?null:[]}});
    });
    const p=await ctx.newPage(),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(url);
    await p.locator('#entryTitle').waitFor();
    await p.evaluate(()=>document.fonts.ready);
    await p.waitForTimeout(150);
    assert.equal(await p.locator('#home').evaluate(e=>e.inert),true);
    assert.equal(await p.locator('#overlay').isVisible(),false);
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    // Read the compositor screenshot: reduced motion now stops the idle RAF,
    // so WebGL's non-preserved drawing buffer is intentionally empty at rest.
    const raster = await p.locator('.entry-scene .planet-canvas').screenshot();
    const darkSide = await p.evaluate(base64=>new Promise(resolve=>{
      const source=new Image();
      source.onload=()=>{
      const canvas=document.createElement('canvas');canvas.width=source.width;canvas.height=source.height;
      const ctx=canvas.getContext('2d');ctx.drawImage(source,0,0);
      // NaN fragment output used to create an all-black vertical seam here.
      const pixels=[];
      for(const x of [.74,.75,.76,.8,.85])pixels.push(...ctx.getImageData(Math.floor(canvas.width*x),Math.floor(canvas.height*.5),1,1).data.slice(0,3));
      resolve(pixels);
      };source.src='data:image/png;base64,'+base64;
    }),raster.toString('base64'));
    assert(darkSide.every(value=>value>=5),'Planet dark side has a continuous ink floor, no NaN black band');
    assert.equal(await p.locator('#googleButton button').count(),1);
    if(process.env.EXPECT_GOOGLE_DISABLED)assert.equal(await p.locator('#googleButton button').isDisabled(),true);
    assert.equal(await p.evaluate(()=>performance.getEntriesByType('resource').some(r=>r.name.includes('accounts.google.com'))),false,'No Google script or tracking until configured');
    await p.screenshot({path:`${out}/entry-${width}-${lang}.png`,fullPage:true});
    await p.locator('[data-entry=continue]').last().click();
    await p.locator('#introTitle').waitFor();
    await p.locator('#introSkip').click();
    await p.locator('#accountBtn').click();
    await p.locator('#entryTitle').waitFor();
    await p.locator('[data-entry-lang=kk]').click();
    assert.match(await p.locator('#entryTitle').innerText(),/Сенің/);
    await p.keyboard.press('Escape');
    await p.locator('#entry').waitFor({state:'hidden'});
    assert.equal(await p.evaluate(()=>window.__contexts.size),1);
    await p.reload();
    assert.equal(await p.locator('#entry').isVisible(),false);
    assert.deepEqual(errors,[]);
    assert.equal(mutations,0);
    await ctx.close();
  }
  console.log('Entry: 12 viewport/language combinations, graceful missing config, guest→Saturn→orbit, account re-entry, keyboard and single shared context passed.');
} finally { await browser.close(); }
