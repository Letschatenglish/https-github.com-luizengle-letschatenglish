import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
const read=name=>readFileSync(new URL('../public/activities/'+name,import.meta.url),'utf8');
const html=read('portuguese-spirits-business-english-voice-lab.html');
function load(store=new Map(),blocked=false){
 const context=vm.createContext({window:{},localStorage:{getItem:k=>store.get(k)??null,setItem(k,v){if(blocked)throw Error('blocked');store.set(k,v)},removeItem:k=>store.delete(k)}});
 vm.runInContext(read('non-repeating-pool.js'),context);
 vm.runInContext(read('portuguese-sales-bank.js'),context);
 vm.runInContext(html.slice(html.indexOf('    function numberWords('),html.indexOf('    function evaluate()'))+';globalThis.check=criterionMet;',context);
 return{...context.window.LCESalesBank,check:context.check};
}
test('400 unique sales scenarios cover 20 buyer settings and 20 sales moves',()=>{
 const {scenarios,check}=load();
 assert.equal(scenarios.length,400);
 assert.equal(new Set(scenarios.map(s=>s.id)).size,400);
 assert.equal(new Set(scenarios.map(s=>s.question)).size,400);
 assert.equal(new Set(scenarios.map(s=>s.channel)).size,20);
 assert.equal(new Set(scenarios.map(s=>s.skill)).size,20);
 for(const s of scenarios){
  for(const key of ['question','objective','plan','brief','model','goodReply','tryReply'])assert.ok(s[key].length>20,s.id+' '+key);
  assert.doesNotMatch(JSON.stringify(s),/\{(?:base|bulk|rate|price|constraint|use|net)\}/);
  assert.equal(s.criteria.length,3);
  assert.ok(s.deal.bulk>s.deal.base);
  assert.equal(s.deal.net,Number((s.deal.price*(1-s.deal.rate/100)).toFixed(2)));
  assert.equal(s.deal.saving,Number((s.deal.bulk*s.deal.price*s.deal.rate/100).toFixed(2)));
  for(const c of s.criteria)assert.ok(check(c,s.model.toLowerCase()),s.id+' model fails: '+c.label);
 }
});
test('discount checks require the approved rate, bottle threshold, and a condition',()=>{
 const {scenarios,check}=load(),s=scenarios.find(s=>s.skill==='volume');
 assert.equal(check(s.criteria[0],'I can offer a 99% discount.'),false);
 assert.equal(check(s.criteria[0],'I can offer four percent off.'),true);
 assert.equal(check(s.criteria[1],'If you buy 120 bottles, we can offer a discount.'),false);
 assert.equal(check(s.criteria[1],'Two hundred and forty bottles.'),false);
 assert.equal(check(s.criteria[1],'If you order two hundred and forty bottles, we can offer four percent off.'),true);
 assert.equal(check(s.criteria[1],'For less than 240 bottles we offer 4%.'),false);
});
for(const size of [6,9,12])test('saved '+size+'-question sessions exhaust 400 before repeating, including reloads',()=>{
 const store=new Map(),seen=new Set();let total=0,lastLength;
 while(total<400){
  const {createPicker}=load(store),picker=createPicker(items=>[...items].reverse());
  const selected=picker.select(size);lastLength=selected.length;
  assert.equal(new Set(selected.map(s=>s.id)).size,selected.length);
  for(const s of selected){assert.ok(!seen.has(s.id),'repeated '+s.id);seen.add(s.id)}
  total+=selected.length;
 }
 assert.equal(total,400);assert.equal(lastLength,400%size||size);
 const picker=load(store).createPicker(items=>items);
 assert.equal(picker.select(size).length,size);
 assert.equal(picker.progress().seen,size);
});
test('storage failure keeps non-repeat history for the lifetime of the page',()=>{
 const picker=load(new Map(),true).createPicker(items=>items),ids=[];
 assert.equal(picker.persistent,false);
 for(let i=0;i<34;i++)ids.push(...picker.select(12).map(s=>s.id));
 assert.equal(ids.length,400);assert.equal(new Set(ids).size,400);
});
test('activity loads the bank, displays deal terms, and selects through the saved cycle',()=>{
 assert.match(html,/portuguese-sales-bank\.js\?v=/);
 assert.match(html,/session=picker.select\(count\)/);
 assert.doesNotMatch(html,/session=shuffle\(scenarios\)/);
 assert.match(html,/\$\("dealBrief"\).textContent=s.brief/);
 assert.match(html,/if\(!answered\)return;answered=false;stopRebuttal\(\);index\+\+/);
});

test('wine-tasting events provide 20 sales scenarios with ordering and volume offers',()=>{
 const {scenarios}=load();
 const events=scenarios.filter(s=>s.channel==='wine-tasting-events');
 assert.equal(events.length,20);
 for(const scenario of events)assert.match(scenario.question,/wine-tasting event/);
 assert.ok(events.some(s=>s.skill==='close'&&s.model.includes('order')));
 assert.ok(events.some(s=>s.skill==='volume'&&s.model.includes('6%')));
 assert.ok(events.some(s=>s.model.includes('sales table')));
});
