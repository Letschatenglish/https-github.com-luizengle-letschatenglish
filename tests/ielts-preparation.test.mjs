import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
import {lessons,mark,wordCount,validateBank} from '../public/activities/ielts-preparation/content.js';
import {LessonAudio} from '../public/activities/ielts-preparation/audio.js';
test('IELTS bank contains 32 original lessons with separated skill stimuli',()=>{
 assert.equal(validateBank(),true);assert.equal(lessons.length,32);assert.equal(new Set(lessons.map(l=>l.id)).size,32);
 assert.deepEqual(Object.fromEntries(['Reading','Listening','Speaking','Writing'].map(s=>[s,lessons.filter(l=>l.section===s).length])),{Reading:4,Listening:8,Speaking:12,Writing:8});
 for(const l of lessons){if(l.section==='Listening'){assert.ok(l.turns.length);assert.equal(l.passage,undefined);}if(l.section==='Reading'){assert.ok(l.passage.length);assert.equal(l.turns,undefined);}if(['Speaking','Writing'].includes(l.section))assert.equal(l.questions,undefined);}
 assert.equal(lessons.reduce((n,l)=>n+(l.questions?.length||0),0),88);
});
test('all answer keys mark correctly, all distractors fail, and word limits apply',()=>{
 for(const l of lessons)for(const q of l.questions||[]){for(const a of q.answers){assert.ok(mark(q,a),`${l.id}: ${a}`);assert.ok(mark(q,` ${a.toUpperCase()} `));}for(const d of q.options||[])assert.equal(mark(q,d),q.answers.includes(d));assert.equal(mark(q,''),false);if(q.maxWords)assert.equal(mark(q,'extra '.repeat(q.maxWords+1)+q.answers[0]),false);}
 assert.equal(wordCount('a well-known example'),3);
});
test('required IELTS question types and all speaking/listening parts are represented',()=>{
 const types=new Set(lessons.flatMap(l=>(l.questions||[]).map(q=>q.type)));
 for(const type of ['Multiple choice','Matching headings','Sentence completion','Form completion','Note completion','Table completion','True / False / Not Given','Yes / No / Not Given','Short answer'])assert.ok(types.has(type),type);
 for(let i=1;i<=4;i++)assert.equal(lessons.filter(l=>l.section==='Listening'&&l.part===`Part ${i}`).length,2);
 for(let i=1;i<=3;i++)assert.equal(lessons.filter(l=>l.section==='Speaking'&&l.part===`Part ${i}`).length,4);
 for(const l of lessons.filter(l=>l.section==='Writing')){assert.equal(l.minWords,l.part==='Task 1'?150:250);assert.equal(l.minutes,l.part==='Task 1'?20:40);if(l.part==='Task 1')assert.ok(l.table.length>2);}
});
function environment(){const played=[];let requests=0;return {played,get requests(){return requests;},fetch:async()=>{requests++;return {ok:true,blob:async()=>({})};},URL:{createObjectURL:()=>`blob:${requests}`,revokeObjectURL(){}},Audio:class{constructor(url){this.url=url;}play(){played.push(this);queueMicrotask(()=>{this.onplaying?.();this.onended?.();});return Promise.resolve();}pause(){this.paused=true;}}};}
test('listening preloads and caches audio, uses distinct dialogue voices, and completes all turns',async()=>{
 const env=environment(),bodies=[];const fetch=env.fetch;env.fetch=(url,options)=>{bodies.push(JSON.parse(options.body));return fetch();};const audio=new LessonAudio(env),turns=lessons.find(l=>l.id==='l1').turns;
 audio.prime(turns);await audio.play(turns);const n=env.requests;assert.equal(n,turns.length);assert.equal(env.played.length,turns.length);assert.equal(bodies[0].voice,'aura-2-thalia-en');assert.equal(bodies[1].voice,'aura-2-apollo-en');await audio.play(turns);assert.equal(env.requests,n);
});
test('switching lessons cancels pending startup before audio can play',async()=>{
 const env=environment();let resolve;env.fetch=()=>new Promise(r=>resolve=r);const audio=new LessonAudio(env);const pending=audio.play([{speaker:0,text:'Pending lesson'}]);audio.stop();resolve({ok:true,blob:async()=>({})});assert.equal(await pending,false);assert.equal(env.played.length,0);
});
test('stop cancels active playback and never reports completion',async()=>{
 const env=environment();let started;const ready=new Promise(r=>started=r);env.Audio=class{play(){started();return Promise.resolve();}pause(){}};const audio=new LessonAudio(env);const pending=audio.play([{speaker:0,text:'Test'}]);await ready;audio.stop();assert.equal(await pending,false);
});
test('audio failure uses browser speech and failed fallback does not unlock listening',async()=>{
 const env=environment();env.fetch=async()=>{throw Error('offline');};const audio=new LessonAudio(env);assert.equal(await audio.play([{speaker:0,text:'Test'}]),false);
 env.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};env.speechSynthesis={cancel(){},getVoices:()=>[],speak:u=>queueMicrotask(()=>u.onend())};assert.equal(await audio.play([{speaker:0,text:'Test'}]),true);
});
test('module includes mobile controls, shared integrations and library route',async()=>{
 const base=new URL('../public/activities/ielts-preparation/',import.meta.url);const html=await readFile(new URL('index.html',base),'utf8'),css=await readFile(new URL('style.css',base),'utf8'),catalog=await readFile(new URL('../app/exercises/page.tsx',import.meta.url),'utf8');
 for(const script of ['vocabulary-highlighter.js','activity-back.js','/app-device-tracker.js'])assert.ok(html.includes(script));assert.ok(html.includes('/lets-chat-english-logo.jpg'));assert.match(css,/min-height:46px/);assert.match(css,/@media\(max-width:480px\)/);assert.ok(catalog.includes('href: "/activities/ielts-preparation/"'));
});
