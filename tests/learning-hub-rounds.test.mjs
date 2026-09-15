import test from 'node:test';
import assert from 'node:assert/strict';
import {hubs} from '../public/learning-hubs/content.js';
import {questionPool,nextRound,accepts} from '../public/learning-hubs/round-content.js';
const ids=[...hubs.map(h=>h.id),'engineering','exam-prep'];
test('every hub has expanded, valid pools covering all requested interactions',()=>{
 for(const id of ids){const pool=questionPool(id);assert.ok(pool.length>=28,id);assert.equal(new Set(pool.map(q=>q.id)).size,pool.length);for(const kind of ['reading','typed','matching','listening','scenario','correction','speaking'])assert.ok(pool.some(q=>q.kind===kind),id+kind);
  for(const q of pool){assert.ok(q.prompt);assert.ok(q.explanation);assert.ok([1,2,3].includes(q.level));if(q.options){assert.ok(q.options[q.answer]);assert.equal(new Set(q.options).size,q.options.length);}if(q.accepted)assert.ok(q.accepted.every(a=>a.length));if(q.pairs)assert.equal(new Set(q.pairs.map(p=>p[1])).size,q.pairs.length);}
 }
});
test('rounds exhaust every unseen question before recycling, including filtered levels',()=>{
 for(const id of ids)for(const level of ['all','1','2','3']){const pool=questionPool(id),eligible=pool.filter(q=>level==='all'||q.level===+level);let seen=[];
  while(seen.length<eligible.length){const round=nextRound(pool,seen,8,level);assert.equal(round.reset,false);assert.ok(round.questions.length>0);for(const q of round.questions){assert.ok(!seen.includes(q.id));seen.push(q.id);}assert.deepEqual(round.questions.map(q=>q.level),round.questions.map(q=>q.level).sort());}
  assert.equal(new Set(seen).size,eligible.length);assert.equal(nextRound(pool,seen,8,level).reset,true);
 }
});
test('typed answers tolerate case and whitespace but reject unrelated words',()=>{const q={accepted:['Shipment window']};assert.ok(accepts(q,' SHIPMENT   WINDOW.'));assert.equal(accepts(q,'shipment'),false);assert.equal(accepts(q,''),false);});
