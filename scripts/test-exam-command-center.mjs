import {chromium} from '/Users/luiz/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import assert from 'node:assert/strict';
import {diagnosticBank} from '../public/learning-hubs/exam-prep/diagnostic.js';
const root=resolve('public');
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 const page=await browser.newPage({viewport:{width:1366,height:900}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 let accountMode=false;
 await page.route('http://exam.local/**',async route=>{
  const u=new URL(route.request().url());
  if(u.pathname.startsWith('/api/')){
   if(accountMode&&u.pathname==='/api/account-progress')return route.fulfill({json:{summary:{openMistakes:4},recent:[],badges:[{name:'First Step',earned:true}]}});
   if(accountMode&&u.pathname==='/api/professional-practice')return route.fulfill({json:{reports:[{id:'reading',sessionId:'reading',kind:'exam',profile:{exam:'TOEFL',skill:'Reading'},at:Date.now(),report:{score:30}},{id:'writing',sessionId:'writing',kind:'exam',profile:{exam:'TOEFL',skill:'Writing'},at:Date.now(),report:{score:85}}]}});
   if(accountMode&&u.pathname==='/api/activity-mistakes')return route.fulfill({json:{mistakes:[]}});
   return route.fulfill({status:401,json:{loggedIn:false}});
  }
  try{const path=resolve(root,'.'+u.pathname+(u.pathname.endsWith('/')?'index.html':''));assert.ok(path.startsWith(root+'/'));return route.fulfill({body:await readFile(path),contentType:({'.js':'text/javascript','.html':'text/html','.css':'text/css','.jpg':'image/jpeg'})[extname(path)]||'application/octet-stream'});}catch{return route.fulfill({status:404,body:'Not found'});}
 });
 await page.goto('http://exam.local/learning-hubs/exam-prep/');
 await page.getByText('Sign in to include account progress.',{exact:false}).waitFor();
 assert.equal(await page.locator('#skill-cards progress').count(),0);
 await page.locator('#training-exam').selectOption('TOEIC');
 await page.locator('#skill-cards .card').first().getByRole('link',{name:'Practice now'}).click();
 assert.equal(await page.locator('#exam').inputValue(),'TOEIC');assert.equal(await page.locator('#skill').inputValue(),'Reading');
 await page.locator('#training-exam').selectOption('Cambridge');
 await page.locator('[data-studio-skill="Mock test"]').first().click();assert.equal(await page.locator('#skill').inputValue(),'Mock test');assert.equal(await page.locator('#exam').inputValue(),'Cambridge');
 await page.locator('#training-exam').selectOption('TOEFL');await page.locator('#training-goal').selectOption('5.5');await page.reload();assert.equal(await page.locator('#training-goal').inputValue(),'5.5');
 await page.locator('#start-diagnostic').click();
 for(let i=0;i<12;i++){
  const q=diagnosticBank[i];
  if(q.audio){await page.locator('#diagnostic-answer button').click(); // required answer remains empty
   assert.equal(await page.locator('#diagnostic-text').isVisible(),false);
   await page.locator('#diagnostic-transcript').click();}
  const answer=q.answers[0];
  if(q.options)await page.locator('#diagnostic-answer input').filter({visible:true}).evaluateAll((els,value)=>{const el=els.find(e=>e.value===value);el.checked=true;el.dispatchEvent(new Event('change',{bubbles:true}));},answer);
  else await page.locator('#diagnostic-input').fill(answer);
  await page.locator('#diagnostic-answer button').click();await page.locator('#diagnostic-next').click();
 }
 assert.match(await page.locator('#diagnostic-app').innerText(),/8 \/ 8 independent/);
 assert.match(await page.locator('#diagnostic-app').innerText(),/Listening: Not independently assessed/);
 await page.reload();assert.match(await page.locator('#diagnostic-app').innerText(),/Your starting-point review/);
 accountMode=true;await page.evaluate(()=>localStorage.removeItem('lceExamCommandV1'));await page.reload();await page.locator('#training-exam').selectOption('TOEFL');
 await page.waitForFunction(()=>document.getElementById('recommendation').textContent.includes('Reading has your lowest'));
 assert.match(await page.locator('#mistake-count').innerText(),/4 open mistakes/);
 await page.evaluate(()=>{localStorage.setItem('lceLearningHubsV1',JSON.stringify({'exam-prep':{drafts:{session:{profile:{exam:'TOEFL'},history:[],total:3}}}}));});await page.reload();assert.match(await page.locator('#recommendation').innerText(),/Continue your saved exam session/);
 await mkdir('work/exam-command-center/screenshots',{recursive:true});
 for(const width of [1366,768,390,320]){await page.setViewportSize({width,height:900});await page.waitForTimeout(100);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow at '+width);await page.screenshot({path:`work/exam-command-center/screenshots/${width}.png`,fullPage:true});await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:`work/exam-command-center/screenshots/top-${width}.png`});}
 await page.goto('http://exam.local/learning-hubs/');await page.locator('a[href="/learning-hubs/exam-prep/"]').click();await page.locator('#training-exam').waitFor();
 await page.getByRole('link',{name:'IELTS & TOEFL learning path →',exact:true}).click();await page.locator('[data-stage]').first().waitFor();
 assert.deepEqual(errors,[]);
 console.log('PASS: guest/account recommendations, goals, exam gateways, diagnostic completion/assistance/persistence, saved session, 4 responsive widths, directory links; no browser errors.');
}finally{await browser.close();}
