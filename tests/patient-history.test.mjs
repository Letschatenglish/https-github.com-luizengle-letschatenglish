import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const root=new URL('..',import.meta.url).pathname.replace(/\/$/,'');
const html=readFileSync(root+'/public/activities/patient-history-taking-class-activity.html','utf8');
const code=html.match(/<script>\s*\(\(\)=>\{([\s\S]*?)\}\)\(\);?\s*<\/script>/)[1];
const part=(a,b)=>code.slice(code.indexOf(a),code.indexOf(b));
function lab(){
 const elements=new Map();
 const $=id=>{if(!elements.has(id))elements.set(id,{value:'',checked:true,textContent:'',innerHTML:'',disabled:false,className:'',events:{},classList:{add(){},remove(){}},addEventListener(n,f){this.events[n]=f;}});return elements.get(id);};
 $('#voiceCase').value='0';$('#patientVoice').value='aura-2-thalia-en';
 const turns=[],speech=[];let fallback=0;
 const ctx=vm.createContext({$,console,window:{LCEVoice:{speak:async(text,opts)=>{speech.push({text,opts});return {};},cancel(){}}},speechSynthesis:{speak(){fallback++;},cancel(){}},SpeechSynthesisUtterance:function(){fallback++;},mark(){},addVoiceTurn:(role,text)=>turns.push({role,text})});
 vm.runInContext(part('    const stages=','    const checklistGroups=')+`
 let voiceTurns=0,lastVoiceAnswer='',lastVoiceSpeaker='Patient',lastVoiceModel='aura-2-thalia-en',recognition=null,voiceContextVersion=0,discoveredHistory=new Set(),orderedInvestigations=[];
 `+part('    async function speakPatient','    function addVoiceTurn')+part('    function guardianVoiceFor','    function renderVoiceCase')+part('    const investigationCatalogue','    function renderInvestigationChoices')+`\nthis.api={cases,voiceProfiles,voiceResponse,processVoiceQuestion,speakPatient,investigationPlan,fictionalResult,discoveredHistory,choosePatientSpeaker,get speaker(){return lastVoiceSpeaker},get model(){return lastVoiceModel}};`,ctx);
 return {ctx,api:ctx.api,$,turns,speech,fallback:()=>fallback};
}
function choose(l,id){l.$('#voiceCase').value=String(l.api.cases.findIndex(c=>c.id===id));assert.notEqual(l.$('#voiceCase').value,'-1');}
test('77 distinct patients, 30 pediatric cases and all presenting-story answers',()=>{
 const l=lab();assert.equal(l.api.cases.length,77);assert.equal(l.api.cases.filter(c=>c.pediatric).length,30);assert.equal(new Set(l.api.cases.map(c=>c.id)).size,77);
 for(const c of l.api.cases){choose(l,c.id);const answer=l.api.voiceResponse('Can you tell me what happened?');assert.ok(answer?.length>5,c.id);assert.doesNotMatch(answer,/not quite sure|undefined/,c.id);assert.ok(l.api.discoveredHistory.has('main'));}
});
test('child, parent, father and teen routes retain distinct voice selection',()=>{
 const l=lab();choose(l,'peds-abdo-7');assert.equal(l.api.voiceResponse('Can you tell me what happened?'),'My tummy has hurt since this morning.');assert.equal(l.api.speaker,'Child');assert.equal(l.api.model,'aura-2-apollo-en');
 assert.equal(l.api.voiceResponse('Does he take any medication?'),'He takes no regular medicine.');assert.equal(l.api.speaker,'Parent');assert.equal(l.api.model,'aura-2-thalia-en');
 choose(l,'peds-diarrhea-toddler');l.api.voiceResponse('What happened?');assert.equal(l.api.speaker,'Parent');assert.equal(l.api.model,'aura-2-apollo-en');
 choose(l,'peds-wrist-13');l.$('#patientVoice').value='aura-2-apollo-en';l.api.voiceResponse('What happened?');assert.equal(l.api.speaker,'Teen');assert.equal(l.api.model,'aura-2-apollo-en');
});
test('medical history does not answer medication; repeat questions do not inflate discovery',()=>{
 const l=lab();choose(l,'peds-asthma-6');assert.equal(l.api.voiceResponse('What is his past medical history?'),'He has asthma and eczema.');l.api.voiceResponse('What is his past medical history?');assert.equal(l.api.discoveredHistory.size,1);
});
test('infant identity uses months once and known allergy stays consistent',()=>{
 const l=lab();choose(l,'peds-fever-infant');assert.match(l.api.voiceResponse('What is your name and age?'),/8 months old/);assert.doesNotMatch(l.api.voiceResponse('What is your age?'),/years/);
 choose(l,'peds-allergy-8');assert.match(l.api.voiceResponse('Any allergies?'),/peanut allergy/);
});
test('all investigation plans and results resolve; negative symptoms do not select unrelated tests',()=>{
 const l=lab();for(const c of l.api.cases){const p=l.api.voiceProfiles[c.id];for(const id of l.api.investigationPlan(c,p).appropriate)assert.ok(l.api.fictionalResult(id,c,p).length>10);}
 for(const [id,expected] of [['peds-abdo-7',[]],['peds-urine-6',['urinalysis','urineculture']],['peds-wrist-13',['xray']],['peds-asthma-6',['pulseox','spirometry']]]){const c=l.api.cases.find(c=>c.id===id);assert.deepEqual(Array.from(l.api.investigationPlan(c,l.api.voiceProfiles[id]).appropriate),expected,id);}
});
test('patient audio uses LCEVoice only, including rejection and unavailable-library paths',async()=>{
 const l=lab();await l.api.speakPatient('Test');assert.equal(l.speech[0].opts.noFallback,true);
 l.ctx.window.LCEVoice.speak=async()=>null;await l.api.speakPatient('Test');assert.match(l.$('#voiceStatus').textContent,/audio is unavailable/);
 l.ctx.window.LCEVoice.speak=async()=>{throw Error('Network')};await l.api.speakPatient('Test');delete l.ctx.window.LCEVoice;await l.api.speakPatient('Test');assert.equal(l.fallback(),0);
});
test('microphone recognition event runs the same actual conversation handler; denial remains actionable',()=>{
 const l=lab();let mic; l.ctx.window.SpeechRecognition=class{constructor(){mic=this;}start(){this.onstart();}abort(){}};
 l.ctx.renderVoiceCase=()=>{};
 vm.runInContext(part('    const Recognition=','    const investigationCatalogue'),l.ctx);
 choose(l,'peds-abdo-7');l.$('#startVoice').events.click();assert.match(l.$('#voiceStatus').textContent,/Listening/);
 mic.onresult({results:[[{transcript:'Can you tell me what happened?'}]]});assert.equal(l.turns.length,2);assert.equal(l.turns[1].text,'Child: My tummy has hurt since this morning.');assert.equal(l.api.discoveredHistory.size,1);
 mic.onerror({error:'not-allowed'});assert.match(l.$('#voiceStatus').textContent,/permission was not granted/);mic.onend();
});
test('unique DOM IDs, no repeated inline scripts or discovery patches; inline syntax compiles',()=>{
 const ids=Array.from(html.matchAll(/\bid="([^"]+)"/g),m=>m[1]).filter(id=>!id.includes('${'));
 assert.equal(new Set(ids).size,ids.length);const scripts=Array.from(html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g),m=>m[1]).filter(Boolean);assert.equal(scripts.length,1);for(const s of scripts)new vm.Script(s);
 assert.equal((code.match(/discoveredHistory\.add\(key\)/g)||[]).length,1);
});
test('shared voice helper sends selected model, suppresses fallback, and cancels pending playback',async()=>{
 const source=readFileSync(root+'/public/activities/voice-selector.js','utf8');let resolveFetch;let played=0,native=0;const calls=[];
 const context={window:{},document:{createElement:()=>({}),head:{appendChild(){}}},localStorage:{getItem:()=>null},console,URL:{createObjectURL:()=> 'blob:test',revokeObjectURL(){}},Audio:class{addEventListener(){}pause(){}async play(){played++;}},SpeechSynthesisUtterance:class{},fetch:async(url,options)=>{calls.push(JSON.parse(options.body));return new Promise(r=>resolveFetch=r);}};
 context.window.speechSynthesis={speak(){native++;},cancel(){},getVoices:()=>[],addEventListener(){}};
 vm.runInNewContext(source,context);
 const voice=context.window.LCEVoice;
 let pending=voice.speak('Test',{voice:'aura-2-apollo-en',noFallback:true});voice.cancel();resolveFetch({ok:true,blob:async()=>({})});assert.equal(await pending,null);assert.equal(played,0);assert.equal(calls[0].voice,'aura-2-apollo-en');
 pending=voice.speak('Test',{voice:'aura-2-thalia-en',noFallback:true});resolveFetch({ok:false});assert.equal(await pending,null);assert.equal(native,0);
 pending=voice.speak('Test',{noFallback:true});resolveFetch({ok:true,blob:async()=>({})});assert.ok(await pending);assert.equal(played,1);
});
test('everyday questions and brief follow-ups select the correct history area',()=>{
 const l=lab();const classify=q=>vm.runInContext('patientQuestionKey('+JSON.stringify(q)+')',l.ctx);
 const examples={
 main:['What brings you here?','What brought you in today?','What’s the matter?','How are you feeling?','Tell me what happened','Why did you come here?','What is going on?','What is the problem?','Does it hurt?'],
 site:['Show me where it hurts','Can you point to it?','Which side?','And where?'],
 onset:['Since when?','How long have you felt like this?','When did that begin?','And when?'],
 radiation:['Does it hurt anywhere else?','Does the pain spread?','Does it go somewhere else?'],
 severity:['How much does it hurt?','Is it really bad?','Rate the pain out of ten','How painful is it?'],
 timing:['Does it come and go?','Is it there all the time?','How often?','How long does each episode last?'],
 character:['What does it feel like?','Is it sharp or dull?','What kind of pain?'],
 factors:['Does anything make it better?','What makes it worse?','Does resting help the pain?'],
 meds:['Are you taking any pills?','Do you take anything?','Any meds?','Are you taking painkillers?'],
 allergy:['Are you allergic to anything?','What medicines are you allergic to?'],
 pmh:['Have you been sick before?','Are you usually healthy?','Any past medical history?'],
 family:['Does anything run in your family?','Is anyone in your family ill?'],
 concern:['Are you scared?','What worries you?'],
 associated:['Have you thrown up?','Are you drinking enough?','Do you have a fever?'],
 home:['Who do you live with?','How about school?'],
 closing:['Any questions for me?'],repeat:['Say that again','Again'],greeting:['Hello']
 };
 for(const [key,questions] of Object.entries(examples))for(const q of questions)assert.equal(classify(q),key,q);
 assert.equal(classify('Do you like dinosaurs?'),'');
});
test('child effect is opt-in, adult playback stays normal, and microphone alternatives improve matching',async()=>{
 const l=lab();choose(l,'peds-abdo-7');l.api.voiceResponse('How are you feeling?');await l.api.speakPatient('My tummy hurts.');assert.equal(l.speech[0].opts.childStyle,true);assert.equal(l.speech[0].opts.speed,.86);
 choose(l,'peds-diarrhea-toddler');l.api.voiceResponse('What happened?');await l.api.speakPatient('Test');assert.equal(l.speech[1].opts.childStyle,false);
 let mic;l.ctx.window.SpeechRecognition=class{constructor(){mic=this;}start(){}abort(){}};l.ctx.renderVoiceCase=()=>{};vm.runInContext(part('    const Recognition=','    const investigationCatalogue'),l.ctx);
 assert.equal(mic.maxAlternatives,3);choose(l,'peds-abdo-7');mic.onresult({results:[[{transcript:'candy tome happy'},{transcript:'Can you tell me what happened?'}]]});assert.match(l.turns.at(-1).text,/Child: My tummy/);
 const source=readFileSync(root+'/public/activities/voice-selector.js','utf8');const audios=[];const c={window:{},document:{createElement:()=>({}),head:{appendChild(){}}},URL:{createObjectURL:()=> 'blob:test',revokeObjectURL(){}},Audio:class{constructor(){this.preservesPitch=true;this.playbackRate=1;audios.push(this);}addEventListener(){}pause(){}async play(){}},fetch:async()=>({ok:true,blob:async()=>({})})};vm.runInNewContext(source,c);
 await c.window.LCEVoice.speak('Child',{childStyle:true,noFallback:true});await c.window.LCEVoice.speak('Adult',{noFallback:true});assert.equal(audios[0].preservesPitch,false);assert.equal(audios[0].playbackRate,1.18);assert.equal(audios[1].preservesPitch,true);assert.equal(audios[1].playbackRate,1);
});
test('specific symptom questions use documented findings and do not invent missing facts',()=>{
 const l=lab();choose(l,'peds-abdo-7');assert.match(l.api.voiceResponse('Do you have a fever?'),/haven't had a fever/);assert.match(l.api.voiceResponse('Have you thrown up?'),/haven't thrown up/);
 choose(l,'peds-cough-2');assert.equal(vm.runInContext("patientQuestionKey('Tell me about your cough')",l.ctx),'main');
 const before=l.api.discoveredHistory.size;assert.match(l.api.voiceResponse('Have you thrown up?'),/not sure|isn't in this fictional/);assert.equal(l.api.discoveredHistory.size,before);
});
