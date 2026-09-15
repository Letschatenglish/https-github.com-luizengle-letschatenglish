import {chromium} from '/Users/luiz/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import assert from 'node:assert/strict';
import {questionPool} from '../public/learning-hubs/round-content.js';
const root=resolve('public');
const server=createServer(async(req,res)=>{try{const path=decodeURIComponent(req.url.split('?')[0]);const file=resolve(root,'.'+path+(path.endsWith('/')?'index.html':''));if(!file.startsWith(root+'/'))throw Error();res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg'})[extname(file)]||'application/octet-stream');res.end(await readFile(file));}catch{res.statusCode=404;res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.route('**/api/**',route=>route.fulfill({status:503,json:{error:'Offline test'}}));
await page.addInitScript(()=>{window.Audio=class{async play(){setTimeout(()=>this.onended?.(),10);}pause(){}};});
try{
for(const id of ['medical-english','logistics','agricultural-commodities','it','business-english','accounting','investigation','ielts-toefl','engineering','exam-prep','travel']){
 await page.goto(base+'/learning-hubs/'+id+'/#practice/quick');
 if(['engineering','exam-prep','travel'].includes(id))await page.locator('summary').filter({hasText:'Interactive practice rounds'}).click();
 await page.locator('#round-start').waitFor();await page.locator('#round-start').click();await page.locator('#round-controls').waitFor();
 console.log('PASS route '+id);
}
const id='medical-english',pool=questionPool(id);
await page.goto(base+'/learning-hubs/'+id+'/#practice/quick');
await page.evaluate(({ids,id})=>{localStorage.setItem('lceLearningHubsV1',JSON.stringify({[id]:{completed:{email:123},results:{old:{correct:true}},drafts:{email:'Keep this draft'},units:[1],mixedLab:{seen:[],attempts:0,correct:0,scored:0,reviewed:0,rounds:0,active:{ids,index:0,answers:[],draft:'',assisted:false}}},logistics:{drafts:{email:'Other hub'}}}));},{ids:pool.map(q=>q.id),id});
await page.reload();await page.locator('#round-start').click();
await page.setViewportSize({width:320,height:900});
for(const q of pool){
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'mobile overflow: '+q.kind);
 if(q.kind==='listening'){
  assert.equal(await page.locator('[data-choice]').count(),0);
  await page.locator('#round-play').click();await page.getByText('Audio unavailable. Retry or use the assisted transcript.',{exact:true}).waitFor();
  await page.locator('#round-reveal').click();await page.locator(`[data-choice="${q.answer}"]`).click();
 }else if(q.options)await page.locator(`[data-choice="${q.answer}"]`).click();
 else if(q.accepted){await page.locator('#round-answer').fill(q.accepted[0].toUpperCase());await page.locator('#round-form button').click();}
 else if(q.kind==='matching'){for(let i=0;i<q.pairs.length;i++)await page.locator(`[data-match="${i}"]`).selectOption(String(i));await page.locator('#round-form button').click();}
 else{await page.locator('#round-model').click();await page.getByText('Add at least eight words',{exact:false}).waitFor();await page.locator('#round-notes').fill('Here is the confirmed fact and my request for clarification.');await page.locator('#round-model').click();await page.locator('#round-reviewed').check();await page.locator('#round-save-review').click();}
 await page.locator('#round-next').click();
}
await page.getByRole('heading',{name:'Round complete'}).waitFor();
let state=await page.evaluate(()=>JSON.parse(localStorage.getItem('lceLearningHubsV1')));
assert.equal(state[id].mixedLab.rounds,1);assert.equal(state[id].mixedLab.seen.length,pool.length);assert.equal(state[id].mixedLab.reviewed,8);assert.equal(state[id].mixedLab.correct,state[id].mixedLab.scored);assert.equal(state[id].drafts.email,'Keep this draft');assert.equal(state[id].completed.email,123);assert.equal(state.logistics.drafts.email,'Other hub');
console.log('PASS all interaction types, assisted scoring, empty rehearsal gate and progress preservation');
await page.locator('#round-again').click();
await page.locator('[data-stage=learn]').click();await page.locator('[data-stage=practice]').click();await page.locator('[data-tab=quick]').click();await page.locator('#round-start').click();
state=await page.evaluate(()=>JSON.parse(localStorage.getItem('lceLearningHubsV1')));assert.ok(state[id].mixedLab.active);
console.log('PASS leave and resume round without stale progress overwrite');
for(const width of [1366,390,320]){await page.setViewportSize({width,height:900});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+width);await page.screenshot({path:resolve('work/hub-upgrade/round-'+width+'.png'),fullPage:true});}
console.log('PASS desktop and mobile overflow checks');
// Successful hidden-first playback and double-submission guard.
const listening=pool.find(q=>q.kind==='listening');
await page.evaluate(({id,qid})=>{const all=JSON.parse(localStorage.getItem('lceLearningHubsV1'));all[id].mixedLab.active={ids:[qid],index:0,answers:[],draft:'',assisted:false};localStorage.setItem('lceLearningHubsV1',JSON.stringify(all));},{id,qid:listening.id});
await page.route('**/api/pronunciation',route=>route.fulfill({status:200,contentType:'audio/mpeg',body:'test'}));
await page.goto(base+'/learning-hubs/'+id+'/#practice/quick');await page.reload();await page.locator('#round-start').click();assert.equal(await page.locator('[data-choice]').count(),0);await page.locator('#round-play').click();await page.locator('[data-choice]').first().waitFor();await page.locator(`[data-choice="${listening.answer}"]`).click();await page.reload();await page.locator('#round-start').click();assert.match(await page.locator('#round-feedback').innerText(),/^Correct/);assert.equal(await page.locator('[data-choice]').count(),0);
console.log('PASS completed playback unlocks answers; answered task survives reload without rescore');
assert.deepEqual(errors,[]);console.log('PASS no browser runtime errors');
}finally{await browser.close();server.close();}
