import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
const html=readFileSync(new URL('../public/activities/number-speaking-lab.html',import.meta.url),'utf8');
function lab(mode='numbers'){
  const nodes=new Map();
  const state={mode,expected:'fifty-five'};
  const ctx=vm.createContext({state,console,window:{},$:id=>{if(!nodes.has(id))nodes.set(id,{classList:{remove(){}},textContent:'',disabled:false});return nodes.get(id);},addAttempt:ok=>{ctx.correct=ok;},showFeedback:(text)=>{ctx.feedback=text;}});
  vm.runInContext(html.slice(html.indexOf('const ones='),html.indexOf('function saveStats()')),ctx);
  vm.runInContext(html.slice(html.indexOf('function speechCheck()'),html.indexOf('function checkTyped()')),ctx);
  return {ctx,nodes,state};
}
test('numeric transcripts and common ASR spellings match equivalent number words',()=>{
  const {ctx}=lab();
  for(const heard of ['55','55.0','55.00.','fifty-five','Fifty five!','fifty–five','fifty 5','55 point zero','fifty five point zero zero'])assert.equal(ctx.similarity(heard,'fifty-five'),100,heard);
  for(const [heard,expected] of [['1,055','one thousand fifty-five'],['1055.0','one thousand and fifty-five'],['fourty two','forty-two'],['one hundred and five','105'],['0','zero'],['oh','zero'],['1,000,000,000','one billion']])assert.equal(ctx.similarity(heard,expected),100,heard);
});
test('wrong values cannot pass through approximate string matching',()=>{
  const {ctx}=lab();
  for(const heard of ['54','55.1','.55','55.000000000000001','550','5 5','fifteen five','fifty-six','fifty','-55','- 55','minus fifty five','55/1','55,0','one fifty five','fifty five point zero one',''])assert.equal(ctx.similarity(heard,'fifty-five'),0,heard);
  assert.equal(ctx.similarity('one thousand fifty-six','one thousand fifty-five'),0);
});
test('actual speech result callback selects numeric alternative and updates stats/feedback',()=>{
  const {ctx,nodes,state}=lab();
  ctx.window.SpeechRecognition=class{start(){this.onresult({results:[[{transcript:'fifteen five'},{transcript:'55.0'}]]});this.onend();}};
  ctx.speechCheck();
  assert.equal(ctx.correct,true);assert.match(ctx.feedback,/100%/);assert.equal(nodes.get('#transcript').textContent,'55.0');assert.equal(nodes.get('#speechCheckBtn').disabled,false);
  state.expected='fifty-six';ctx.speechCheck();assert.equal(ctx.correct,false);
});
test('appointment sentence comparison keeps its existing behavior',()=>{
  const {ctx}=lab('appointment');
  assert.equal(ctx.similarity('My appointment is on May first at nine a.m.','My appointment is on May first at nine a.m.'),100);
});
