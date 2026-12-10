import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const url=process.env.TEST_URL || 'http://127.0.0.1:4173/';
const out=process.env.BUILDER_SCREENSHOTS || '/tmp/builder-fix-shots';
fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const DRAFT='mengold.quizDraft.v1';
const valid=(n=3)=>({title:'Ғарыш: космос',description:'Описание / сипаттама',language:'kk',questions:Array.from({length:n},(_,i)=>({q:`Вопрос / сұрақ ${i+1}?`,options:['Ответ / жауап A','Ответ / жауап B'],answer:1,explanation:'Автор түсініктемесі'}))});
const results=[];
try {
 for(const mobile of [false,true]) for(const lang of ['ru','kk']){
  const label=`${mobile?'mobile':'desktop'}-${lang}`;
  const c=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1440,height:1000},isMobile:mobile,reducedMotion:'reduce'});
  await c.addInitScript(lang=>localStorage.setItem('mengold.v1',JSON.stringify({nick:'BuilderVisitor',nickOk:true,lang,sound:false})),lang);
  let quiz=null,creates=0,submits=0,code=null,hold=null;
  await c.route('**/api/*',async r=>{
   const {path,args}=r.request().postDataJSON();
   let value=[];
   if(path==='leaderboard:nickFree') value=true;
   if(path==='leaderboard:claim') value={nick:args.nick};
   if(path==='leaderboard:top') value={players:0,list:[]};
   if(path==='community:create'){
    creates++;
    if(hold) await hold;
    if(code) {await r.fulfill({json:{status:'error',errorData:code}});return;}
    quiz={...args,id:'fixture-quiz',count:args.questions.length,status:'pending',author:'Visitor'};value=quiz.id;
   }
   if(path==='community:get') value=quiz;
   if(path==='community:mine') value=quiz?[quiz]:[];
   if(path==='leaderboard:submit') {submits++;value={gained:100,rank:1};}
   await r.fulfill({json:{status:'success',value}});
  });
  const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(url);await p.locator('#createQuizBtn').click();
  // Empty submission uses localised errors, never browser-language bubbles or a distant green message.
  await p.locator('[type=submit]').click();
  assert.equal(await p.locator('[name=title]').getAttribute('aria-invalid'),'true');
  assert.ok(await p.locator('[name=title]').getAttribute('aria-describedby'));
  assert.equal(await p.locator('[name=title]').evaluate(e=>e===document.activeElement),true);
  assert.equal(await p.locator('[type=radio]:checked').count(),0,'New questions need an explicit correct answer');
  await p.screenshot({path:`${out}/after-${label}-validation.png`});
  await p.locator('[name=title]').fill('аб');
  await p.locator('[data-act=preview]').click();
  assert.match(await p.locator('#builderStatus').textContent(),/3/);
  await p.locator('[name=title]').fill('Космос');
  await p.locator('textarea[name=description]').fill('Қазақша сипаттама');
  await p.locator('[name=language]').selectOption('kk');
  for(let i=0;i<3;i++){
   const q=p.locator('.builder-question').nth(i);
   await q.locator('[name=q]').fill(`Вопрос / сұрақ ${i+1}?`);
   await q.locator('[name=option]').nth(0).fill('Бір / один');
   await q.locator('[name=option]').nth(1).fill('Екі / два');
   if(i<2) await q.locator('[type=radio]').nth(1).check();
   await q.locator('[name=explanation]').fill('Түсініктеме / объяснение');
  }
  await p.locator('[data-act=preview]').click();
  assert.match(await p.locator('#builderStatus').textContent(),lang==='kk'?/дұрыс жауапты таңда/:/верный ответ/);
  await p.locator('.builder-question').nth(2).locator('[type=radio]').nth(1).check();
  const q=p.locator('.builder-question').first();
  // Answer editing: five maximum, two minimum, chosen index survives shifts, deleting chosen answer requires re-selection.
  for(let i=0;i<3;i++)await q.locator('[data-option-add]').click();
  assert.equal(await q.locator('[name=option]').count(),5);
  assert.equal(await q.locator('[data-option-add]').isDisabled(),true);
  await q.locator('[data-option-remove="0:0"]').click();
  assert.equal(await q.locator('[type=radio]:checked').getAttribute('value'),'0');
  await q.locator('[data-option-remove="0:0"]').click();
  assert.equal(await q.locator('[type=radio]:checked').count(),0);
  await q.locator('[data-option-remove]').last().click();
  assert.equal(await q.locator('[name=option]').count(),2);
  assert.equal(await q.locator('[data-option-remove]').count(),0);
  await q.locator('[name=option]').nth(0).fill(' бір ');
  await q.locator('[name=option]').nth(1).fill('БІР');
  await q.locator('[type=radio]').nth(0).check();
  await p.locator('[data-act=preview]').click();
  assert.match(await p.locator('#builderStatus').textContent(),lang==='kk'?/қайталанбауы/:/повторяться/);
  await q.locator('[name=option]').nth(1).fill('Екі');
  await q.locator('[name=q]').fill('abc');
  await p.locator('[data-act=preview]').click();
  assert.equal(await q.locator('[name=q]').evaluate(e=>e===document.activeElement),true);
  await q.locator('[name=q]').fill('Тексеру сұрағы?');
  // Add is persisted immediately (without typing); reload restores language, explanation, answer.
  await q.locator('[data-option-add]').click();
  await p.locator('[data-act=add]').click();
  assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).questions.length,DRAFT),4);
  await p.reload();await p.locator('#createQuizBtn').click();
  assert.equal(await p.locator('.builder-question').count(),4);
  assert.equal(await p.locator('[name=language]').inputValue(),'kk');
  assert.equal(await p.locator('.builder-question').first().locator('[name=option]').count(),3,'An explicitly added empty answer survives reload too');
  await p.locator('[data-option-remove="0:2"]').click();
  await p.locator('[data-remove="3"]').click();
  assert.equal(await p.locator('.builder-question').count(),3);
  assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).questions.length,DRAFT),3);
  const saved=await p.evaluate(()=>localStorage.getItem('mengold.v1'));
  await p.locator('[data-act=preview]').scrollIntoViewIfNeeded();
  const scroll=await p.locator('#overlay').evaluate(e=>e.scrollTop);
  await p.locator('[data-act=preview]').click();
  assert.match(await p.locator('.custom-notice').textContent(),lang==='kk'?/әлі жарияланбаған/:/ещё не опубликован/);
  assert.equal(await p.locator('#overlay').evaluate(e=>e.scrollTop),0);
  await p.locator('[data-mode=train]').click();await p.locator('[data-act=start]').click();
  for(let i=0;i<3;i++){
   await p.locator('.ans').first().click();
   assert.match(await p.locator('.why').textContent(),/Түсініктеме/);
   await p.locator('[data-act=next]').click();
  }
  await p.locator('.result').waitFor();
  assert.equal(await p.locator('#lbLine').count(),0);assert.equal(submits,0);
  assert.equal(await p.evaluate(()=>localStorage.getItem('mengold.v1')),saved,'Preview cannot alter stats, bests or recent choices');
  await p.screenshot({path:`${out}/after-${label}-preview-result.png`});
  await p.locator('[data-act=home]').click();
  assert.ok(Math.abs(await p.locator('#overlay').evaluate(e=>e.scrollTop)-scroll)<3,'Return to editing scroll');
  assert.equal(await p.locator('textarea[name=description]').inputValue(),'Қазақша сипаттама');
  // Backend errors retain the draft and explain the actual problem.
  for(const [err,match] of [['invalid_quiz',lang==='kk'?/қабылдамады/:/не принял/],['daily_limit',/00:00 UTC/],['no_player',lang==='kk'?/Никнеймді/:/никнейм/],['offline',lang==='kk'?/байланыс/:/связи/]]){
   code=err;await p.locator('[type=submit]').click();
   await p.waitForFunction(()=>!document.querySelector('form').inert);
   assert.match(await p.locator('#builderStatus').textContent(),match);
   assert.equal(await p.locator('#builderStatus').getAttribute('data-tone'),'bad');
   assert.ok(await p.evaluate(k=>localStorage.getItem(k),DRAFT));
   if(err==='invalid_quiz' || err==='daily_limit') await p.screenshot({path:`${out}/after-${label}-${err}.png`});
  }
  await p.screenshot({path:`${out}/after-${label}-backend-error.png`});
  code=null;let release;hold=new Promise(r=>release=r);
  await p.locator('[type=submit]').click();
  await p.waitForFunction(()=>document.querySelector('form').inert);
  assert.equal(await p.locator('form').getAttribute('aria-busy'),'true');
  release();await p.locator('#shareLink').waitFor();hold=null;
  assert.equal(creates,5);assert.equal(await p.evaluate(k=>localStorage.getItem(k),DRAFT),null);
  assert.equal(await p.locator('#overlay').evaluate(e=>e.scrollTop),0,'Published screen starts at the top');
  assert.match(await p.locator('#shareLink').inputValue(),/#quiz=fixture-quiz$/);
  await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:()=>Promise.reject(new Error('blocked'))}}));
  await p.locator('[data-act=copy]').click();
  assert.match(await p.locator('#copyStatus').textContent(),lang==='kk'?/қолмен/:/вручную/);
  await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.__copied=text;}}}));
  await p.locator('[data-act=copy]').click();
  assert.match(await p.evaluate(()=>window.__copied),/#quiz=fixture-quiz$/);
  await p.screenshot({path:`${out}/after-${label}-published.png`});
  await p.locator('[data-act=play]').click();await p.locator('.lobby-card').waitFor();
  assert.equal(await p.locator('#overlay').evaluate(e=>e.scrollTop),0);
  await p.locator('[data-act=exit]').click();
  await p.locator('#communityBtn').click();await p.locator('[data-tab=mine]').click();await p.locator('.community-item').waitFor();
  await p.locator('[data-id=fixture-quiz]').click();await p.locator('.lobby-card').waitFor();await p.locator('[data-act=exit]').click();
  await p.locator('.community-item').waitFor();
  assert.equal(await p.locator('[data-tab=mine]').getAttribute('class'),'chip on','Return to My quizzes, not home');
  await p.waitForTimeout(1100);
  await p.screenshot({path:`${out}/after-${label}-mine.png`});
  assert.equal(await p.locator('#overlay').evaluate(e=>e.scrollWidth>innerWidth),false);
  await p.locator('[data-act=exit]').click();
  await p.locator('#createQuizBtn').click();
  assert.equal(await p.locator('[name=title]').inputValue(),'');
  await p.screenshot({path:`${out}/after-${label}-builder.png`});
  if(mobile){
   await p.setViewportSize({width:320,height:740});
   assert.equal(await p.locator('#overlay').evaluate(e=>e.scrollWidth>innerWidth),false,'Builder fits a narrow phone');
   await p.locator('[data-act=exit]').click();await p.locator('#communityBtn').click();await p.locator('[data-tab=mine]').click();await p.locator('.community-item').waitFor();
   assert.equal(await p.locator('#overlay').evaluate(e=>e.scrollWidth>innerWidth),false,'My quizzes fits a narrow phone');
  }
  assert.deepEqual(errors,[]);
  results.push({label,passed:true,creates,submits,errors});
  await c.close();
 }
 // Bad/old storage, maximum bounds, quota failures and removeItem failures.
 const c=await browser.newContext({reducedMotion:'reduce'});
 await c.addInitScript(()=>localStorage.setItem('mengold.v1',JSON.stringify({nick:'StorageVisitor',nickOk:true,sound:false})));
 let creates=0,failList=false;
 await c.route('**/api/*',async r=>{
  const {path}=r.request().postDataJSON();if(path==='community:create')creates++;
  await r.fulfill({json:failList && path==='community:approved'?{status:'error',errorData:'offline'}:{status:'success',value:path==='community:create'?'storage-quiz':[]}});
 });
 const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(url);
 for(const bad of ['{','null',JSON.stringify({questions:[null,null,null]})]){
  await p.evaluate(({k,bad})=>localStorage.setItem(k,bad),{k:DRAFT,bad});await p.locator('#createQuizBtn').click();
  assert.equal(await p.locator('.builder-question').count(),3);await p.locator('[data-act=exit]').click();
 }
 await p.evaluate(({k,d})=>localStorage.setItem(k,JSON.stringify(d)),{k:DRAFT,d:valid(30)});
 await p.locator('#createQuizBtn').click();
 assert.equal(await p.locator('.builder-question').count(),30);assert.equal(await p.locator('[data-act=add]').isDisabled(),true);
 assert.match(await p.locator('.builder-section').textContent(),/30\/30/);
 await p.locator('[data-remove="29"]').click();assert.equal(await p.locator('[data-act=add]').isDisabled(),false);
 p.once('dialog',d=>d.dismiss());await p.locator('[data-act=clear]').click();assert.equal(await p.locator('.builder-question').count(),29);
 p.once('dialog',d=>d.accept());await p.locator('[data-act=clear]').click();assert.equal(await p.locator('.builder-question').count(),3);
 await p.evaluate(k=>{const orig=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key===k)throw new DOMException('quota','QuotaExceededError');return orig.call(this,key,value)}},DRAFT);
 await p.locator('[name=title]').fill('Not saved');
 assert.equal(await p.locator('#draftStatus').getAttribute('data-tone'),'bad');
 await p.locator('#draftStatus').scrollIntoViewIfNeeded();
 assert.ok(await p.locator('#draftStatus').evaluate(e=>{const r=e.getBoundingClientRect();return r.top>=0 && r.bottom<=innerHeight}),'Save failure must be visible, even on a short desktop');
 await p.screenshot({path:`${out}/after-storage-warning.png`});
 await p.locator('[data-act=exit]').click();
 await p.reload();
 const long=valid();long.questions[0].options=['A','','B','',''];long.questions[0].answer=2;
 await p.evaluate(({k,d})=>localStorage.setItem(k,JSON.stringify(d)),{k:DRAFT,d:long});await p.locator('#createQuizBtn').click();
 assert.equal(await p.locator('.builder-question').first().locator('[name=option]').count(),3,'Legacy trailing blanks migrate safely');
 assert.equal(await p.locator('.builder-question').first().locator('[type=radio]:checked').getAttribute('value'),'2');
 await p.locator('[data-act=exit]').click();
 const tooLong=valid();tooLong.title='A'.repeat(61);tooLong.questions[0].q='Q'.repeat(501);
 await p.evaluate(({k,d})=>localStorage.setItem(k,JSON.stringify(d)),{k:DRAFT,d:tooLong});await p.locator('#createQuizBtn').click();await p.locator('[data-act=preview]').click();
 assert.equal(await p.locator('[name=title]').getAttribute('aria-invalid'),'true');
 assert.equal(await p.locator('[name=q]').first().getAttribute('aria-invalid'),'true');
 await p.locator('[data-act=exit]').click();
 for(const [field,expected] of [['description','textarea[name=description]'],['option','[name=option]'],['explanation','[name=explanation]']]){
  const d=valid();
  if(field==='description')d.description='D'.repeat(241);
  if(field==='option')d.questions[0].options[0]='A'.repeat(201);
  if(field==='explanation')d.questions[0].explanation='E'.repeat(501);
  await p.evaluate(({k,d})=>localStorage.setItem(k,JSON.stringify(d)),{k:DRAFT,d});await p.locator('#createQuizBtn').click();await p.locator('[data-act=preview]').click();
  assert.equal(await p.locator(expected).first().getAttribute('aria-invalid'),'true',`${field} backend maximum is also checked locally`);
  await p.locator('[data-act=exit]').click();
 }
 await p.evaluate(({k,d})=>localStorage.setItem(k,JSON.stringify(d)),{k:DRAFT,d:valid(5)});await p.locator('#createQuizBtn').click();
 const beforeStats=await p.evaluate(()=>localStorage.getItem('mengold.v1'));
 await p.locator('[data-act=preview]').click();await p.locator('[data-mode=train]').click();await p.locator('[data-act=start]').click();
 for(let i=0;i<5;i++){await p.locator('.ans').first().click();await p.locator('[data-act=next]').click();}
 assert.equal(await p.locator('.badge').count(),0,'Preview does not claim a new saved record');
 assert.equal(await p.evaluate(()=>localStorage.getItem('mengold.v1')),beforeStats);
 await p.locator('[data-act=home]').click();await p.locator('[data-act=exit]').click();
 failList=true;await p.locator('#communityBtn').click();await p.locator('[data-act=retry]').waitFor();
 assert.doesNotMatch(await p.locator('.community-list').textContent(),/Черновик|Қаралама/,'A loading error must not claim a draft was saved');
 failList=false;await p.locator('[data-act=retry]').click();await p.locator('.community-empty').waitFor();await p.locator('[data-act=exit]').click();
 await p.evaluate(({k,d})=>localStorage.setItem(k,JSON.stringify(d)),{k:DRAFT,d:valid()});await p.locator('#createQuizBtn').click();
 await p.evaluate(()=>{Storage.prototype.removeItem=()=>{throw new Error('blocked')}});
 await p.locator('[type=submit]').click();await p.locator('#shareLink').waitFor();assert.equal(creates,1,'Storage cleanup failure is not a failed publication');
 assert.deepEqual(errors,[]);await c.close();
 console.log(JSON.stringify({passed:true,results,storage:true,out},null,2));
 fs.writeFileSync(`${out}/builder-results.json`,JSON.stringify({passed:true,results,storage:true},null,2));
}finally{await browser.close();}
