import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

const activityUrl = new URL(
  "../public/activities/toefl-interactive-practice-test.html",
  import.meta.url,
);

async function loadQuestionBank() {
  const html = await readFile(activityUrl, "utf8");
  const scriptMatch = html.match(/<script>\s*('use strict';[\s\S]*?)<\/script>/);
  assert.ok(scriptMatch, "Expected the TOEFL application script");
  const cutoff = scriptMatch[1].indexOf("let tasks=selectSessionTasks();");
  assert.ok(cutoff > 0, "Expected the session initialization marker");

  const storage = new Map();
  const context = {
    localStorage: {
      getItem(key) { return storage.get(key) ?? null; },
      setItem(key, value) { storage.set(key, String(value)); },
    },
    Math,
  };
  vm.createContext(context);
  vm.runInContext(
    `${scriptMatch[1].slice(0, cutoff)}\n` +
      "globalThis.__toefl={taskPool,generatedForm,balanceAnswerPositions,selectSessionTasks,SECTION_ORDER,SECTION_COUNTS,POOL_SIZE,SESSION_SIZE};",
    context,
  );
  return { ...context.__toefl, html };
}

test("TOEFL bank keeps all 300 tasks in the correct skill sections", async () => {
  const { taskPool, generatedForm, SECTION_ORDER, SECTION_COUNTS } =
    await loadQuestionBank();
  const allowedKinds = {
    Reading: new Set(["mcq"]),
    Listening: new Set(["audioMcq"]),
    Writing: new Set(["sentence", "writing"]),
    Speaking: new Set(["speaking"]),
  };

  assert.equal(taskPool.length, 300);
  assert.equal(new Set(taskPool.map(task => task.id)).size, 300);
  assert.deepEqual(
    Object.fromEntries(
      SECTION_ORDER.map(section => [
        section,
        taskPool.filter(task => task.section === section).length,
      ]),
    ),
    { Reading: 120, Listening: 90, Writing: 45, Speaking: 45 },
  );

  for (const task of taskPool) {
    assert.ok(allowedKinds[task.section]?.has(task.kind), `${task.id} crossed sections`);
    assert.ok(task.id.includes(`-${task.section[0].toLowerCase()}-`), `${task.id} has a mismatched section id`);
    if (task.kind === "audioMcq" || task.kind === "speaking") {
      assert.ok(task.audio?.trim(), `${task.id} is missing audio`);
    }
    if (task.kind === "mcq" || task.kind === "audioMcq") {
      assert.equal(task.options.length, 4, `${task.id} must have four choices`);
      assert.ok(Number.isInteger(task.answer) && task.answer >= 0 && task.answer < 4);
      assert.equal(new Set(task.options).size, 4, `${task.id} has duplicate choices`);
      assert.ok(task.explanation?.includes(task.options[task.answer]), `${task.id} explanation and key disagree`);
    }
  }

  for (let form = 0; form < 15; form += 1) {
    const tasks = generatedForm(form);
    let offset = 0;
    for (const section of SECTION_ORDER) {
      const count = SECTION_COUNTS[section];
      assert.ok(
        tasks.slice(offset, offset + count).every(task => task.section === section),
        `Form ${form + 1} mixes ${section} with another section`,
      );
      offset += count;
    }
  }
});

test("TOEFL session selection preserves answer keys, order, and no-repeat history", async () => {
  const {
    taskPool,
    selectSessionTasks,
    SECTION_ORDER,
    SECTION_COUNTS,
    SESSION_SIZE,
  } = await loadQuestionBank();
  const sourceById = new Map(taskPool.map(task => [task.id, task]));
  const seen = new Set();

  for (let sessionNumber = 0; sessionNumber < 15; sessionNumber += 1) {
    const session = selectSessionTasks();
    assert.equal(session.length, SESSION_SIZE);
    let offset = 0;
    for (const section of SECTION_ORDER) {
      const count = SECTION_COUNTS[section];
      assert.ok(session.slice(offset, offset + count).every(task => task.section === section));
      offset += count;
    }

    for (const task of session) {
      assert.ok(!seen.has(task.id), `${task.id} repeated before the bank was exhausted`);
      seen.add(task.id);
      const source = sourceById.get(task.id);
      if (task.kind === "mcq" || task.kind === "audioMcq") {
        assert.equal(
          task.options[task.answer],
          source.options[source.answer],
          `${task.id} answer changed when choices were balanced`,
        );
      }
    }
  }
  assert.equal(seen.size, 300);
});

test("TOEFL listening preloads prompts and protects playback and feedback state", async () => {
  const { html } = await loadQuestionBank();
  const voiceSelector = await readFile(
    new URL("../public/activities/voice-selector.js", import.meta.url),
    "utf8",
  );

  assert.match(html, /function preloadPromptAudio/);
  assert.match(html, /primeUpcomingAudio\(0\)/);
  assert.match(html, /Loading audio…/);
  assert.match(html, /Audio ready\./);
  assert.match(html, /Browser voice ready\./);
  assert.match(html, /aria-live="polite"/);
  assert.match(html, /window\.LCEVoice\?\.speakBrowser\?/);
  assert.match(html, /state\.renderToken!==feedbackRenderToken/);
  assert.match(html, /answer\.taskId=t\.id/);
  assert.match(html, /state\.answers\[i\]\?\.taskId===t\.id/);
  assert.match(voiceSelector, /function speakBrowser/);
  assert.match(voiceSelector, /nativeSpeak\(utterance\)/);
});

async function audioHarness({ failFetch = false, holdPlayback = false } = {}) {
  const { html, taskPool } = await loadQuestionBank();
  const requests = [], played = [], spoken = [], audios = [];
  const elements = { listenBtn: {}, audioStatus: {} };
  const voices = [{voiceURI:'voice-a',lang:'en-US'}, {voiceURI:'voice-b',lang:'en-US'}];
  const task = taskPool.find(t=>t.type==='Campus Conversation');
  const context = {
    task, tasks:[task], state:{index:0,renderToken:1}, promptAudioCache:new Map(),
    $:id=>elements[id], AbortSignal,
    fetch:async (_url,options)=>{requests.push(JSON.parse(options.body));return {ok:!failFetch,blob:async()=>({})}},
    URL:{createObjectURL:()=>`blob:${requests.length}:${Math.random()}`,revokeObjectURL:()=>{}},
    Audio:class {
      constructor(url){this.url=url;this.events={};audios.push(this)}
      addEventListener(name,fn){this.events[name]=fn}
      async play(){played.push(this.url);if(!holdPlayback)queueMicrotask(()=>this.events.ended())}
    },
    window:{speechSynthesis:{getVoices:()=>voices},LCEVoice:{speakBrowser:(text,options)=>{
      spoken.push({text,...options});const utterance={};queueMicrotask(()=>utterance.onend());return utterance;
    }}},
  };
  vm.createContext(context);
  vm.runInContext(html.slice(html.indexOf('    function promptAudioTurns('),html.indexOf('    function clearPromptAudioCache(')),context);
  return {context,requests,played,spoken,task,elements,audios};
}

test('TOEFL assigns stable distinct voices and preserves every dialogue turn on replay', async()=>{
  const {context,requests,played,task}=await audioHarness();
  const turns=context.promptAudioTurns(task);
  assert.deepEqual(Array.from(turns,t=>t.speaker),[0,1,0,1,0]);
  assert.deepEqual(Array.from(turns,t=>t.voice),['aura-2-thalia-en','aura-2-apollo-en','aura-2-thalia-en','aura-2-apollo-en','aura-2-thalia-en']);
  assert.equal(turns.map(t=>t.text).join(' '),task.audio.replace(/(?:Student|Advisor):\s*/g,'').trim());
  await context.playPromptAudio(task);
  assert.equal(requests.length,5);assert.equal(played.length,5);
  assert.deepEqual(requests.map(r=>r.voice),Array.from(turns,t=>t.voice));
  await context.playPromptAudio(task);
  assert.equal(requests.length,5);assert.equal(played.length,10);
  const labels=context.promptAudioTurns({section:'Listening',audio:'Speaker A: Hello. Speaker B: Hi. Speaker A: Welcome.'});
  assert.deepEqual(Array.from(labels,t=>t.speaker),[0,1,0]);
  const lecture='Professor: This is one lecture. Note: keep this wording.';
  assert.equal(context.promptAudioTurns({section:'Listening',audio:lecture})[0].text,lecture);
  await context.preloadAudioTurn({text:'Hello.',voice:'aura-2-thalia-en'});
  await context.preloadAudioTurn({text:'Hello.',voice:'aura-2-apollo-en'});
  assert.equal(requests.length,7,'The cache must distinguish identical text in different voices');
});

test('TOEFL browser fallback preserves turn order and speaker identity',async()=>{
  const {context,spoken,task,elements}=await audioHarness({failFetch:true});
  await context.playPromptAudio(task);
  assert.deepEqual(spoken.map(s=>s.voice.voiceURI),['voice-a','voice-b','voice-a','voice-b','voice-a']);
  assert.equal(elements.listenBtn.disabled,false);
  assert.equal(elements.audioStatus.textContent,'Audio ready to replay.');
});

test('TOEFL stale playback cannot advance to the next speaker or change the new task controls',async()=>{
  const {context,task,audios,played,elements}=await audioHarness({holdPlayback:true});
  const pending=context.playPromptAudio(task);
  await new Promise(resolve=>setImmediate(resolve));
  context.state.playbackToken++;
  elements.audioStatus.textContent='New task';
  audios[0].events.ended();await pending;
  assert.equal(played.length,1);assert.equal(elements.audioStatus.textContent,'New task');
});

test('Pronunciation accepts only the alternate voice and preserves the default',async()=>{
  const ts=await import('typescript');
  const source=await readFile(new URL('../app/api/pronunciation/route.ts',import.meta.url),'utf8');
  const js=ts.transpile(source.replace('import { env } from "cloudflare:workers";','').replace('export async function','async function'),{target:ts.ScriptTarget.ES2022});
  const urls=[];
  const context={env:{DEEPGRAM_API_KEY:'test'},Response,console,fetch:async url=>{urls.push(url);return new Response('audio')}};
  vm.createContext(context);vm.runInContext(js,context);
  for(const voice of [undefined,'aura-2-apollo-en','unapproved-model']){
    const response=await context.POST({json:async()=>({text:'Hello',voice})});assert.equal(response.status,200);
  }
  assert.deepEqual(urls.map(url=>new URL(url).searchParams.get('model')),['aura-2-thalia-en','aura-2-apollo-en','aura-2-thalia-en']);
});

test('Shared LCE browser helper honors explicit speaker voices and retains its default',async()=>{
  const source=await readFile(new URL('../public/activities/voice-selector.js',import.meta.url),'utf8');
  const spoken=[];
  const context={window:{speechSynthesis:{}},nativeSpeak:u=>spoken.push(u),nativeCancel:()=>{},apply:u=>{u.voice='saved-default'},SpeechSynthesisUtterance:class{constructor(text){this.text=text}}};
  vm.createContext(context);
  vm.runInContext(source.slice(source.indexOf('  function speakBrowser('),source.indexOf('  function installLegacyBridge(')),context);
  context.speakBrowser('First',{voice:'speaker-a'});
  context.speakBrowser('Second',{voice:'speaker-b'});
  context.speakBrowser('Normal activity');
  assert.deepEqual(spoken.map(u=>u.voice),['speaker-a','speaker-b','saved-default']);
});


test('TOEFL Professor and Student keep distinct voices across alternating turns and replay',async()=>{
  const {context,requests,task}=await audioHarness();
  task.audio='Professor: Have you reviewed the results? Student: Yes, but I have a question. Professor: Which result concerns you? Student: The second measurement.';
  const turns=context.promptAudioTurns(task);
  assert.deepEqual(Array.from(turns,t=>t.speaker),[0,1,0,1]);
  assert.deepEqual(Array.from(turns,t=>t.voice),['aura-2-thalia-en','aura-2-apollo-en','aura-2-thalia-en','aura-2-apollo-en']);
  assert.equal(turns.map(t=>t.text).join(' '),task.audio.replace(/(?:Professor|Student):\s*/g,'').trim());
  await context.playPromptAudio(task);
  await context.playPromptAudio(task);
  assert.equal(requests.length,4);
  assert.deepEqual(requests.map(r=>r.voice),Array.from(turns,t=>t.voice));
});
