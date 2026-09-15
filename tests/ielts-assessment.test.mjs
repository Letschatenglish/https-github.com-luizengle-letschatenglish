import test from 'node:test';
import assert from 'node:assert/strict';
import {lessons} from '../public/activities/ielts-preparation/content.js';
import {criterionMap,roundBand,estimateBand,writingCombined,basicResult,normalizeAssessment,scoreLabel} from '../public/activities/ielts-preparation/assessment.js';
import {handleAssessment} from '../lib/ielts-assessment.mjs';
const writing=lessons.find(l=>l.id==='w1'),task2=lessons.find(l=>l.id==='w5'),speaking=lessons.find(l=>l.section==='Speaking');
const answer='The table shows that commuting changed over time. Overall, car use fell, while cycling increased substantially and public transport gained a smaller share.';
const raw=(lesson,band=6)=>({sufficientEvidence:true,audioUsable:true,summary:'Generally clear response with some development needed.',transcript:'This is the transcript from the actual speech.',criteria:criterionMap(lesson).map(([id])=>({id,band,feedback:'Meaning is clear but range is limited.',evidence:id==='pronunciation'||id==='fluency'?'00:03–00:07: uneven stress and a mid-clause pause.':'“commuting changed over time”',nextStep:'Develop the comparison with a precise example.'}))});
const request=body=>new Request('https://example.test/api/ielts-assessment',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://example.test'},body:JSON.stringify(body)});
const audio={mimeType:'audio/wav',data:'UklGRg=='};
test('criterion mapping separates Speaking and both Writing tasks',()=>{
 assert.deepEqual(criterionMap(speaking).map(c=>c[0]),['fluency','lexical','grammar','pronunciation']);assert.equal(criterionMap(writing)[0][0],'achievement');assert.equal(criterionMap(task2)[0][0],'response');assert.throws(()=>criterionMap(lessons[0]));
});
test('practice band rounding boundaries and invalid values',()=>{
 for(const [n,want] of [[0,0],[.24,0],[.25,.5],[6.24,6],[6.25,6.5],[6.74,6.5],[6.75,7],[8.99,9],[9,9]])assert.equal(roundBand(n),want);
 for(const n of [-1,9.1,NaN,Infinity,'6',null])assert.throws(()=>roundBand(n));
 for(const value of [0,1,9])assert.equal(estimateBand(Array.from({length:4},()=>({band:value}))),value);
 assert.equal(estimateBand([{band:6},{band:6},{band:6},{band:7}]),6.5);assert.equal(estimateBand([{band:null},{band:6},{band:6},{band:7}]),null);assert.throws(()=>estimateBand(Array.from({length:4},()=>({band:6.5}))));
});
test('empty answers never produce an invented zero, Writing 1–20 words uses descriptor Band 1',()=>{
 for(const lesson of [writing,task2,speaking])assert.equal(basicResult(lesson,'  ',false).band,null);
 for(const lesson of [writing,task2])for(const n of [1,19,20]){const result=basicResult(lesson,'word '.repeat(n),false);assert.equal(result.band,1);assert.ok(result.criteria.every(c=>c.band===1));}
 assert.equal(basicResult(writing,'word '.repeat(21),false),null);assert.equal(basicResult(speaking,'',true),null);
});
test('text-only Speaking suppresses pronunciation AND fluency even if provider supplies scores',()=>{
 const result=normalizeAssessment(raw(speaking),speaking,answer,false);assert.equal(result.band,null);assert.deepEqual(result.criteria.map(c=>c.band),[null,6,6,null]);assert.equal(result.transcript,'');assert.equal(result.basis,'text');assert.match(scoreLabel(result),/unavailable/);
});
test('Speaking audio supports four criteria, unreadable/silent/insufficient audio never falls back to notes',()=>{
 const result=normalizeAssessment(raw(speaking),speaking,'edited notes',true);assert.equal(result.band,6);assert.equal(result.basis,'audio');assert.equal(result.transcript,'This is the transcript from the actual speech.');
 for(const change of [{audioUsable:false},{sufficientEvidence:false}]){const r=normalizeAssessment({...raw(speaking),...change},speaking,answer,true);assert.equal(r.band,null);assert.ok(r.criteria.every(c=>c.band===null));if(change.audioUsable===false)assert.equal(r.basis,'audio-unusable');}
});
test('Writing task average is equal-weight; combined score uses unrounded Task 2 double weight',()=>{
 const a=normalizeAssessment(raw(writing,5),writing,answer,false),b=normalizeAssessment(raw(task2,8),task2,answer,false);assert.equal(writingCombined(a,b),7);assert.equal(writingCombined(b,a),null);assert.equal(writingCombined(a,null),null);assert.equal(writingCombined(a,{...b,criteria:b.criteria.map(c=>({...c,band:null}))}),null);
 assert.match(a.warnings.join(' '),/150/);assert.match(b.warnings.join(' '),/250/);assert.equal(a.criteria[0].label,'Task Achievement');assert.equal(b.criteria[0].label,'Task Response');assert.equal(scoreLabel(a),'Estimated practice band: 5.0 / 9');
});
test('malformed scores, duplicate criteria, missing evidence fail closed',()=>{
 for(const mutate of [r=>r.criteria.pop(),r=>r.criteria[0].band=10,r=>r.criteria[0].band='6',r=>r.criteria[0].band=6.5,r=>r.criteria[0].id='response',r=>r.criteria[0].evidence='',r=>r.criteria[0].feedback=null]){const r=raw(writing);mutate(r);assert.throws(()=>normalizeAssessment(r,writing,answer,false));}
});
test('endpoint validates lesson, origin, body and audio before contacting provider',async()=>{
 let calls=0;const never=async()=>{calls++;throw Error();};
 for(const body of [{lessonId:'r1',text:answer},{lessonId:'w1',text:7},{lessonId:'w1',text:'x'.repeat(16001)},{lessonId:'w1',text:answer,audio},{lessonId:speaking.id,text:answer,audio:{...audio,mimeType:'text/plain'}}])assert.equal((await handleAssessment(request(body),{},never)).status,400);
 const cross=request({lessonId:'w1',text:answer});cross.headers.set('origin','https://evil.test');assert.equal((await handleAssessment(cross,{},never)).status,403);assert.equal(calls,0);
});
test('endpoint preserves work with clear configuration and provider failures',async()=>{
 assert.equal((await handleAssessment(request({lessonId:'w1',text:answer}))).status,503);
 const result=await handleAssessment(request({lessonId:'w1',text:'Short answer.'}));assert.equal(result.status,200);assert.equal((await result.json()).band,1);
 for(const provider of [async()=>new Response('bad',{status:429}),async()=>Response.json({status:'completed',steps:[{type:'model_output',content:[{type:'text',text:'not json'}]}]}),async()=>{throw Error('network');}]){const r=await handleAssessment(request({lessonId:'w1',text:answer}),{apiKey:'test'},provider);assert.equal(r.status,502);assert.equal(r.headers.get('cache-control'),'no-store');}
});
test('provider receives trusted Task 1 data / Task 2 prompt and audio rather than edited notes',async()=>{
 for(const lesson of [writing,task2,speaking]){
  const hasAudio=lesson.section==='Speaking';let sent;
  const r=await handleAssessment(request({lessonId:lesson.id,text:answer,...(hasAudio?{audio}:{})}),{apiKey:'test'},async(url,options)=>{sent=JSON.parse(options.body);assert.equal(options.headers['x-goog-api-key'],'test');return Response.json({status:'completed',steps:[{type:'model_output',content:[{type:'text',text:JSON.stringify(raw(lesson))}]}]});});
  assert.equal(r.status,200);const data=JSON.parse(sent.input[0].text);assert.equal(data.prompt,lesson.prompt);assert.deepEqual(data.criteria,criterionMap(lesson).map(c=>c[0]));assert.equal(sent.store,false);assert.match(sent.system_instruction,/untrusted/);
  if(hasAudio){assert.equal(sent.input[1].data,audio.data);assert.equal(data.answer,'Use attached recording only.');}else assert.deepEqual(data.table,lesson.table||null);
 }
});

test('tiny Speaking fragments with or without audio cannot yield a complete band',()=>{assert.equal(basicResult(speaking,'Hello there',false).band,null);const r=normalizeAssessment({...raw(speaking),transcript:'Hello'},speaking,'Long typed notes',true);assert.equal(r.band,null);assert.ok(r.criteria.every(c=>c.band===null));});
