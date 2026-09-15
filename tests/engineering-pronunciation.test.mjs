import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {disciplines} from '../public/learning-hubs/engineering/content.js';
const html=fs.readFileSync('public/activities/past-tense-pronunciation-lab.html','utf8');
const banks=new Function(html.slice(html.indexOf('const voiceBank='),html.indexOf('function save()'))+';return {voiceBank,edBank,speakBank,advanced}')();
test('all 21 engineering disciplines have distinct cases and meaningful terminology',()=>{assert.equal(disciplines.length,21);assert.equal(new Set(disciplines.map(d=>d.id)).size,21);assert.equal(new Set(disciplines.map(d=>d.reading)).size,21);for(const d of disciplines){assert.equal(d.terms.length,4);assert.ok(d.reading.length>180);assert.notEqual(d.good,d.bad);for(const t of d.terms)assert.ok(t.meaning.length>8)}});
test('expanded pronunciation bank has unique verbs, complete sentences, and sound-consistent answers',()=>{assert.ok(banks.edBank.length>=85);assert.equal(new Set(banks.edBank.map(w=>w.base)).size,banks.edBank.length);for(const w of banks.edBank){const expected=['/t/','/d/'].includes(w.final)?'id':['/k/','/p/','/f/','/s/','/ʃ/','/tʃ/'].includes(w.final)?'t':'d';assert.equal(w.type,expected,w.base)}for(const s of banks.speakBank)assert.ok(s.s?.length>15);assert.equal(banks.advanced.length,6)});
test('non-repeating selection exhausts a pool before reuse and avoids immediate boundary repeats',()=>{const code=html.slice(html.indexOf('function pick('),html.indexOf('function say('));const pick=new Function('state','save',code+';return pick')({},()=>{});const bank=Array.from({length:10},(_,i)=>i);const first=Array.from({length:10},()=>pick(bank,'seen'));assert.equal(new Set(first).size,10);assert.notEqual(pick(bank,'seen'),first.at(-1));});
