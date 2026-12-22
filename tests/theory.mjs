import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { THEORY_ANSWERS } from '../src/theory-answers.js';
import { THEORY_QUESTIONS } from '../src/theory-questions.js';

const bySubject = subject => THEORY_QUESTIONS.filter(q => q.subject === subject);
assert.equal(THEORY_QUESTIONS.length, 60);
assert.equal(bySubject('math').length, 30);
assert.equal(bySubject('physics').length, 30);
assert.equal(THEORY_QUESTIONS.filter(q => q.group === 20).length, 30);
assert.equal(THEORY_QUESTIONS.filter(q => q.group === 30).length, 30);
assert.equal(THEORY_QUESTIONS.some(q => q.group === 50 || q.ru.includes('Задача №')), false);
assert.ok(THEORY_QUESTIONS.every(q => q.ru.trim() && q.kk.trim()));
assert.equal(new Set(THEORY_QUESTIONS.map(q => q.id)).size, 60);
assert.deepEqual(Object.keys(THEORY_ANSWERS).sort(), THEORY_QUESTIONS.map(q => q.id).sort());
assert.ok(Object.values(THEORY_ANSWERS).every(a => a.ru.trim() && a.kk.trim()));

const url = process.env.TEST_URL || 'http://127.0.0.1:4173/';
const plans = [
  {tier:'free',price:0,days:0,dailyQuizzes:3,maxQuestions:30},
  {tier:'plus',price:300,days:30,dailyQuizzes:10,maxQuestions:50},
  {tier:'pro',price:500,days:45,dailyQuizzes:30,maxQuestions:100},
];
const browser = await chromium.launch({args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
  const context = await browser.newContext({viewport:{width:390,height:844},isMobile:true,deviceScaleFactor:1});
  await context.addInitScript(() => {
    localStorage.setItem('mengold.v1', JSON.stringify({nick:'TheoryVisitor',nickOk:true,lang:'both',sound:false,entrySeen:true,introSeen:true,wrong:[1]}));
    const original = HTMLCanvasElement.prototype.getContext;
    window.__glContexts = new Set();
    HTMLCanvasElement.prototype.getContext = function(type,...args) {
      const result = original.call(this,type,...args);
      if(result && /webgl/.test(type)) window.__glContexts.add(result);
      return result;
    };
  });
  const page = await context.newPage();
  const errors = [];
  let tier = 'plus', expired = false, creator = false;
  const membership = () => ({
    tier, creator:false, nick:'TheoryVisitor', badges:tier==='free'?[]:[tier],
    expiresAt:tier==='free'?null:Date.now()+(expired?-1:86400000),
    limits:plans.find(plan=>plan.tier===tier), plans,
  });
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error' && /THREE|WebGL|shader|context/i.test(message.text()))errors.push(message.text())});
  await context.route('**/api/*', route => {
    const {path}=route.request().postDataJSON();
    const value=path==='subscriptions:status'?membership()
      :path==='leaderboard:me'?{nick:'OtherProfile',badges:[]}
      :path==='leaderboard:top'?{players:1,list:[{nick:'TheoryVisitor',badges:creator?['creator']:[]}]}
      :[];
    return route.fulfill({json:{status:'success',value}});
  });
  await page.goto(url);
  await page.locator('#theoryBtn').waitFor();
  await page.locator('#theoryBtn').click();
  await page.locator('.theory-page').waitFor();
  await page.locator('.planet-canvas[data-planet=neptune]').waitFor();
  assert.equal(await page.locator('#theoryQuestion p[lang=ru]').count(),1);
  assert.equal(await page.locator('#theoryQuestion p[lang=kk]').count(),1);
  assert.equal(await page.locator('#theoryAnswer').isVisible(),false);
  await page.locator('[data-act=reveal]').click();
  assert.equal(await page.locator('#theoryAnswer').isVisible(),true);
  assert.equal(await page.locator('#theoryAnswerText p[lang=ru]').count(),1);
  assert.equal(await page.locator('#theoryAnswerText p[lang=kk]').count(),1);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  assert.equal(await page.evaluate(()=>window.__glContexts.size),1);

  await page.locator('[data-subject=physics]').click();
  await page.locator('[data-group="30"]').click();
  assert.match(await page.locator('#theoryQuestion').innerText(),/криволинейное движение/);
  await page.locator('[data-act=reveal]').click();
  assert.match(await page.locator('#theoryAnswerText').innerText(),/ускорение/);
  await page.locator('[data-rating=review]').click();
  assert.match(await page.locator('#theoryProgress').innerText(),/1/);
  assert.ok(await page.evaluate(()=>JSON.parse(localStorage.getItem('mengold.theoryProgress.v1'))['physics-30-01']==='review'));
  await page.locator('[data-act=review-filter]').click();
  assert.match(await page.locator('#theoryCounter').innerText(),/1/);
  await page.locator('[data-act=reveal]').click();
  await page.locator('[data-rating=known]').click();
  assert.equal(await page.locator('#theoryQuestion').innerText(), 'Сложных вопросов пока нет. Отметь вопрос «Нужно повторить», чтобы добавить его сюда.');
  await page.locator('[data-act=review-filter]').click();
  await page.locator('[data-subject=math]').click();
  await page.locator('[data-group="20"]').click();
  assert.match(await page.locator('#theoryQuestion').innerText(),/определителям второго и третьего порядка/);
  await page.locator('[data-act=exit]').click();
  await page.waitForTimeout(1050);
  assert.equal(await page.locator('.planet-canvas[data-planet=saturn]').count(),1);
  assert.equal(await page.evaluate(()=>window.__glContexts.size),1);

  tier='free';
  await page.locator('#theoryBtn').click();
  await page.locator('.member-reason').waitFor();
  assert.match(await page.locator('.member-reason').innerText(),/Plus и Pro, а также Creator/);
  assert.equal(await page.locator('.theory-page').count(),0);
  await page.locator('[data-act=exit]').click();

  await page.locator('#mistLink').click();
  await page.locator('.member-reason').waitFor();
  assert.match(await page.locator('.member-reason').innerText(),/Работа над ошибками доступна/);
  assert.equal(await page.locator('.mist').count(),0);
  await page.locator('[data-act=exit]').click();

  await page.locator('#fixBtn').click();
  await page.locator('.member-reason').waitFor();
  assert.equal(await page.locator('[data-act=start]').count(),0);
  await page.locator('[data-act=exit]').click();

  tier='plus';
  await page.locator('#mistLink').click();
  await page.locator('.mist').waitFor();
  await page.locator('[data-act=exit]').click();

  tier='pro';
  await page.locator('#fixBtn').click();
  await page.locator('[data-act=start]').waitFor();
  assert.equal(await page.locator('.member-reason').count(),0);
  await page.locator('[data-act=exit]').click();

  tier='free'; creator=true;
  await page.locator('#mistLink').click();
  await page.locator('.mist').waitFor();
  await page.locator('[data-act=exit]').click();

  tier='pro';
  await page.locator('#theoryBtn').click();
  await page.locator('.theory-page').waitFor();
  await page.locator('[data-act=exit]').click();
  await page.waitForTimeout(1050);

  tier='plus'; expired=true; creator=false;
  await page.locator('#theoryBtn').click();
  await page.locator('.member-reason').waitFor();
  assert.equal(await page.locator('.theory-page').count(),0);
  await page.locator('[data-act=exit]').click();

  tier='free'; expired=false; creator=true;
  await page.locator('#theoryBtn').click();
  await page.locator('.theory-page').waitFor();
  assert.equal(await page.locator('.planet-canvas[data-planet=neptune]').count(),1);
  await page.locator('[data-act=exit]').click();
  await page.locator('#fixBtn').click();
  await page.locator('[data-act=start]').waitFor();
  await page.locator('[data-act=exit]').click();
  assert.deepEqual(errors,[]);
  await context.close();
} finally {
  await browser.close();
}

console.log('theory and mistakes: bilingual cards, study progress, paid/Creator access gates');
