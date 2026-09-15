import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';
const base=new URL('../public/activities/essential-grammar-adventure/',import.meta.url);
const [activity,bankSource,cycleSource]=await Promise.all(['index.html','question-bank.js','question-cycle.js'].map(name=>readFile(new URL(name,base),'utf8')));
const definitions=activity.slice(activity.indexOf('    const choice='),activity.indexOf('\n\n    function load'));
function storageMock(initial={}){const values=new Map(Object.entries(initial));return{getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,String(value)),removeItem:key=>values.delete(key)};}
function loadBank(){const context={window:{}};vm.runInNewContext(bankSource,context);vm.runInNewContext(`${definitions};window.activities=activities`,context);return {bank:context.window.LCEEssentialGrammarBank.create(context.window.activities),normalize:context.window.LCEEssentialGrammarBank.normalize,activities:context.window.activities};}
const {bank,normalize,activities}=loadBank();
function loadCycle(storage,shuffle=items=>items.slice(),sourceBank=bank){const context={window:{},localStorage:storage};vm.runInNewContext(cycleSource,context);return context.window.LCEGrammarCycle.create({bank:sourceBank,storageKey:'cycle',shuffle});}
function seededShuffle(seed){return items=>{const copy=items.slice();for(let i=copy.length-1;i>0;i--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const j=seed%(i+1);[copy[i],copy[j]]=[copy[j],copy[i]];}return copy;};}

test('exactly 1,000 independent prompts, IDs, substantive contexts and valid answers',()=>{
  assert.equal(bank.length,1000);
  for(const field of ['id','prompt','sourcePrompt'])assert.equal(new Set(bank.map(q=>normalize(q[field]))).size,1000,field);
  assert.doesNotMatch(bankSource,/VARIATIONS|replaceAll\(from|challenge \$|cloneQuestion|makePromptsDistinct/);
  assert.deepEqual(new Set(bank.map(q=>q.kind)),new Set(['choose','build','listen','dialogue','speak']));
  for(const mission of activities){const rows=bank.filter(q=>q.missionId===mission.id);assert.equal(rows.length,mission.id==='final-review'?76:66);assert.ok(new Set(rows.map(q=>q.kind)).size>=4);}
  for(const q of bank){
    assert.ok(q.explanation&&q.missionTitle);
    if(q.options){assert.equal(new Set(q.options).size,q.options.length);assert.ok(q.options[q.correct]);}
    if(q.kind==='build')assert.ok(q.answer&&!q.answer.includes('['));
    if(q.kind==='listen')assert.ok(q.text&&!q.text.includes('___'));
    if(q.kind==='speak')assert.ok(q.model&&q.keywords.length);
  }
  assert.ok(bank.some(q=>q.options?.includes('No article')));
});

test('100+ mixed sessions and VM reloads never repeat IDs or normalized prompts before all 1,000 answers',()=>{
  for(const seed of [1,42,932]){
    const storage=storageMock();const seenIds=new Set(),seenPrompts=new Set();let session=0;
    while(seenIds.size<1000){
      const cycle=loadCycle(storage,seededShuffle(seed+session));
      const mission=activities[(session*7)%activities.length].id;
      const selected=cycle.select([3,7,10,13][session%4],mission);
      assert.ok(selected.length>0);
      assert.equal(cycle.progress().seen,seenIds.size,'selecting must not consume queued cards');
      for(const q of selected){
        assert.ok(!seenIds.has(q.id),`repeat ID in session ${session}`);
        assert.ok(!seenPrompts.has(normalize(q.prompt)),`repeat prompt in session ${session}`);
        assert.equal(cycle.present(q.id,q.cycle),true);
        seenIds.add(q.id);seenPrompts.add(normalize(q.prompt));
        // Reload after displaying and again after answering, including mistakes.
        loadCycle(storage).mark(q.id,seenIds.size%3!==0);
        assert.equal(loadCycle(storage).progress().completed,seenIds.size);
      }
      session++;
    }
    assert.ok(session>=100);assert.equal(loadCycle(storage).progress().cycle,1);
    const fresh=loadCycle(storage).select(10,'final-review');
    assert.equal(fresh.length,10);assert.equal(new Set(fresh.map(q=>q.id)).size,10);
    assert.equal(loadCycle(storage).progress().cycle,2);
    assert.equal(loadCycle(storage).progress().seen,0);
  }
});

test('repeatedly choosing one mission spills into unseen topics instead of recycling its 66 cards',()=>{
  const cycle=loadCycle(storageMock());const seen=new Set();
  for(let session=0;session<100;session++)for(const q of cycle.select(10,'subject-pronouns')){
    assert.ok(!seen.has(q.id));seen.add(q.id);cycle.present(q.id,q.cycle);cycle.mark(q.id,true);
  }
  assert.equal(seen.size,1000);
});

test('last partial session never fills with repeats, and the final unanswered card blocks reset',()=>{
  const storage=storageMock();const cycle=loadCycle(storage);
  for(const q of cycle.select(999,'final-review')){cycle.present(q.id,q.cycle);cycle.mark(q.id,false);}
  const tail=cycle.select(10,'subject-pronouns');assert.equal(tail.length,1);
  cycle.present(tail[0].id,tail[0].cycle);
  assert.equal(cycle.progress().completed,999);
  assert.equal(loadCycle(storage).select(10,'final-review').length,0);
  assert.equal(cycle.progress().cycle,1);
  assert.deepEqual(Array.from(cycle.pending(),q=>q.id),[tail[0].id]);
  cycle.mark(tail[0].id,true);
  assert.equal(cycle.select(10,'final-review').length,10);assert.equal(cycle.progress().cycle,2);
});

test('abandoned queue remains unseen, duplicate display is rejected, and IDs survive bank reorder',()=>{
  const storage=storageMock();const first=loadCycle(storage).select(10,'articles');
  const otherTab=loadCycle(storage);assert.equal(otherTab.present(first[0].id,1),true);
  assert.equal(loadCycle(storage).present(first[0].id,1),false);
  const reordered=loadCycle(storage,items=>items,[...bank].reverse());
  const next=reordered.select(1000,'final-review');assert.equal(next.length,999);
  assert.ok(!next.some(q=>q.id===first[0].id));assert.ok(next.some(q=>q.id===first[1].id));
});

test('storage failures and malformed history fail visibly rather than silently restarting',()=>{
  const broken={getItem(){throw Error('storage denied');},setItem(){throw Error('storage denied');}};
  assert.throws(()=>loadCycle(broken).select(10,'articles'),/storage denied/);
  assert.throws(()=>loadCycle(storageMock({cycle:'broken JSON'})).select(10,'articles'),/history/);
  const readOnly={getItem:()=>null,setItem(){throw Error('quota exceeded');}};
  const cycle=loadCycle(readOnly);const q=cycle.select(1,'articles')[0];
  assert.throws(()=>cycle.present(q.id,q.cycle),/quota/);
});

// Execute the real page closure with a small DOM adapter. No production function
// is replaced: rendering, grading, saving, reopening, Next and results all run.
function page(storage){
  const elements=new Map();
  const element=selector=>{if(!elements.has(selector))elements.set(selector,{innerHTML:'',textContent:'',value:'',dataset:{},disabled:false,className:'',style:{},classList:{add(){},remove(){},contains(){return false;},toggle(){}},focus(){}});return elements.get(selector);};
  const document={body:{style:{}},documentElement:{dataset:{},setAttribute(){}},querySelector:element,querySelectorAll(){return[];},addEventListener(){}};
  const context={window:{},document,localStorage:storage,console,Set,Map,setTimeout:()=>0,clearTimeout(){},confirm:()=>true,location:{},URL,fetch:()=>Promise.reject(Error('offline'))};
  context.window.matchMedia=()=>({matches:false});vm.createContext(context);
  vm.runInContext(bankSource,context);vm.runInContext(cycleSource,context);
  const script=[...activity.matchAll(/<script>\s*([\s\S]*?)<\/script>/g)].find(match=>match[1].includes('const KEY='))[1];
  const instrumented=script.replace(/\}\)\(\);?\s*$/,`window.testPage={openActivity,closeActivity,nextQuestion,gradeChoice,gradeSpeech,recordAnswer,drawQuestion,get active(){return active},get state(){return state},get cycle(){return GRAMMAR_CYCLE}};})();`);
  vm.runInContext(instrumented,context);
  return{api:context.window.testPage,element};
}

test('real page sessions: all 1,000 displayed questions, scoring, reload, repeated Next and reset history',()=>{
  const storage=storageMock();let ui=page(storage),seen=new Set(),prompts=new Set();
  for(let round=0;round<100;round++){
    ui.api.openActivity(round%15);
    assert.equal(ui.api.active.questions.length,10);
    for(let i=0;i<10;i++){
      let a=ui.api.active,q=a.questions[a.questionIndex];
      assert.ok(!seen.has(q.id),`actual page repeated ${q.id}`);seen.add(q.id);
      assert.ok(!prompts.has(normalize(q.prompt)));prompts.add(normalize(q.prompt));
      ui.api.nextQuestion();assert.equal(ui.api.active.questionIndex,i,'unanswered Next');
      if(q.options)ui.api.gradeChoice(q,q.correct);
      else if(q.kind==='speak')ui.api.gradeSpeech(q,q.model);
      else{a.selected=q.answer.split(' ').map((_,index)=>index);ui.element('#checkBuild').onclick();ui.element('#checkBuild').onclick();}
      assert.equal(ui.api.active.score,i+1,'one score per answer');
      if(i===4){
        ui=page(storage);ui.api.openActivity((round+4)%15);
        assert.equal(ui.api.active.questions[ui.api.active.questionIndex].id,q.id,'resume current card');
        assert.equal(ui.api.active.locked,true,'answered card stays locked');
        assert.equal(ui.api.active.score,5);
      }
      ui.api.nextQuestion();ui.api.nextQuestion();
      if(i<9)assert.equal(ui.api.active.questionIndex,i+1,'Next must advance once');
    }
    assert.equal(ui.api.active.finished,true);assert.equal(storage.getItem('lceEssentialGrammarAdventureSessionV1'),null);
    ui.api.closeActivity();
    ui=page(storage);
  }
  assert.equal(seen.size,1000);assert.equal(ui.api.cycle.progress().completed,1000);
  const historyBefore=storage.getItem('lceEssentialGrammarAdventureGlobalV1');
  ui.element('#resetBtn').onclick();assert.equal(storage.getItem('lceEssentialGrammarAdventureGlobalV1'),historyBefore,'score reset must preserve cycle');
  ui.api.openActivity(14);assert.equal(ui.api.cycle.progress().cycle,2);
});

test('real page close/reload resumes an unanswered card and does not consume its queued cards',()=>{
  const storage=storageMock();let ui=page(storage);ui.api.openActivity(0);
  const first=ui.api.active.questions[0].id;assert.equal(ui.api.cycle.progress().seen,1);
  ui.api.closeActivity();ui=page(storage);assert.equal(ui.element('#continueBtn').textContent,'Resume your session →');ui.api.openActivity(14);
  assert.equal(ui.api.active.questions[0].id,first);assert.equal(ui.api.cycle.progress().seen,1);
  assert.equal(ui.api.cycle.progress().completed,0);assert.equal(ui.api.active.locked,false);
});
