import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {BANK,CATEGORIES} from '../public/activities/english-survey-showdown/question-bank.js';
import {chooseDeck,createGame,question,transition,restoreSession} from '../public/activities/english-survey-showdown/game-engine.js';
const deck=BANK.slice(0,8).map(q=>q.id), names=['Sunrise','Ocean'];
const game=()=>createGame(deck,names);
const act=(s,type,rank)=>transition(s,{type,rank});
const clear=s=>{for(let i=0;i<6;i++)s=act(s,'reveal',i);return s;};
const norm=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
test('Showdown has 156 original, unique prompts across every requested topic',()=>{
  assert.equal(BANK.length,156); assert.equal(CATEGORIES.length,12);
  assert.equal(new Set(BANK.map(q=>q.id)).size,156);
  assert.equal(new Set(BANK.map(q=>norm(q.prompt))).size,156);
  for(const category of CATEGORIES)assert.equal(BANK.filter(q=>q.category===category).length,13);
  for(const q of BANK){
    assert.ok(q.prompt.startsWith('Name '));assert.ok(q.prompt.endsWith('.'));
    assert.ok(q.answers.length>=5&&q.answers.length<=8);
    assert.equal(new Set(q.answers.map(a=>norm(a.text))).size,q.answers.length);
    assert.equal(q.answers.reduce((sum,a)=>sum+a.points,0),100);
    q.answers.forEach((a,i)=>{assert.ok(a.text.trim());assert.ok(Number.isInteger(a.points)&&a.points>0);if(i)assert.ok(a.points<q.answers[i-1].points);});
  }
});
test('Decks prefer unseen boards and never repeat within a game, even near exhaustion',()=>{
  const seen=BANK.slice(0,154).map(q=>q.id);
  const chosen=chooseDeck('All topics',12,seen,()=>0.25);
  assert.deepEqual(new Set(chosen.slice(0,2)),new Set(BANK.slice(154).map(q=>q.id)));
  assert.equal(new Set(chosen).size,12);
  for(const c of CATEGORIES){const d=chooseDeck(c,12,BANK.map(q=>q.id));assert.equal(new Set(d).size,12);assert.ok(d.every(id=>BANK.find(q=>q.id===id).category===c));}
  assert.throws(()=>chooseDeck('Unknown',5));
});
test('Rejects invalid decks and ambiguous team names',()=>{
  assert.throws(()=>createGame([...deck.slice(1),deck[1]],names));
  assert.throws(()=>createGame(deck,['A',' a ']));assert.throws(()=>createGame(deck,['', 'B']));
  assert.throws(()=>createGame(deck.slice(0,4),names));
});
test('Reveal changes the bank only once, never mutates previous state, and hides score until award',()=>{
  const initial=game();const s=act(initial,'reveal',0);
  assert.equal(initial.pot,0);assert.equal(s.pot,30);assert.deepEqual(s.scores,[0,0]);
  assert.equal(act(s,'reveal',0),s);
  for(const rank of [-1,6,NaN,'0',0.5])assert.equal(act(s,'reveal',rank),s);
  assert.equal(act(s,'next'),s);
});
test('Clearing a board awards exactly 100 and locks scoring',()=>{
  const s=clear(game());assert.equal(s.phase,'settled');assert.deepEqual(s.scores,[100,0]);
  assert.equal(act(s,'reveal',0),s);assert.equal(act(s,'miss'),s);
  const next=act(s,'next');assert.equal(next.control,1);assert.equal(next.pot,0);assert.deepEqual(next.revealed,[]);assert.equal(next.strikes,0);
  assert.equal(act(next,'next'),next);
});
test('Three strikes open one steal; a correct steal includes only bank plus new answer',()=>{
  let s=act(game(),'reveal',0);for(let i=0;i<3;i++)s=act(s,'miss');
  assert.equal(s.phase,'steal');assert.equal(s.strikes,3);assert.deepEqual(s.scores,[0,0]);
  assert.equal(act(s,'reveal',0),s);s=act(s,'reveal',1);
  assert.deepEqual(s.scores,[0,55]);assert.deepEqual(s.award,{team:1,points:55});assert.equal(s.phase,'settled');
  assert.equal(act(s,'reveal',2),s);
});
test('Failed steal awards the existing bank to the original team, including zero',()=>{
  for(const reveal of [true,false]){
    let s=game();if(reveal)s=act(s,'reveal',2);
    for(let i=0;i<4;i++)s=act(s,'miss');
    assert.equal(s.phase,'settled');assert.deepEqual(s.scores,[reveal?18:0,0]);
  }
});
test('Each team gets exactly three bonus guesses; both scores determine the final result',()=>{
  let s=game();for(let i=0;i<6;i++){s=clear(s);s=act(s,'next');}
  assert.equal(s.phase,'bonus');assert.equal(s.control,0);assert.deepEqual(s.scores,[300,300]);
  s=act(s,'reveal',0);s=act(s,'miss');assert.deepEqual(s.scores,[300,300]);s=act(s,'reveal',1);
  assert.equal(s.phase,'settled');assert.equal(s.attempts,3);assert.deepEqual(s.scores,[355,300]);
  s=act(s,'next');assert.equal(s.phase,'bonus');assert.equal(s.control,1);
  s=act(s,'reveal',0);s=act(s,'reveal',1);s=act(s,'reveal',2);
  assert.deepEqual(s.scores,[355,373]);s=act(s,'next');assert.equal(s.phase,'finished');
  for(const type of ['next','miss','reveal'])assert.equal(act(s,type,4),s);
});
test('A whole game can end in a zero-point tie without getting stuck',()=>{
  let s=game();for(let i=0;i<8;i++){for(let j=0;j<(i<6?4:3);j++)s=act(s,'miss');s=act(s,'next');}
  assert.equal(s.phase,'finished');assert.deepEqual(s.scores,[0,0]);
});
test('Saved action replay restores scores, strikes, steal state and the exact current board',()=>{
  const actions=[{type:'reveal',rank:0},...Array.from({length:3},()=>({type:'miss'}))];
  const raw=JSON.stringify({version:1,deck,names,actions});
  const {state}=restoreSession(raw);assert.equal(state.phase,'steal');assert.equal(state.pot,30);assert.equal(question(state).id,deck[0]);
  actions.push({type:'reveal',rank:1});const settled=restoreSession(JSON.stringify({version:1,deck,names,actions}));assert.deepEqual(settled.state.scores,[0,55]);
  actions.pop();const undone=restoreSession(JSON.stringify({version:1,deck,names,actions}));assert.deepEqual(undone.state.scores,[0,0]);assert.equal(undone.state.phase,'steal');
  for(const raw of ['garbage','null','{}',JSON.stringify({version:1,deck,names,actions:[{type:'next'}]})])assert.throws(()=>restoreSession(raw));
});
test('Restart uses the same rounds but resets scores and actions',()=>{
  const old=clear(game());const fresh=createGame(old.deck,old.names);
  assert.deepEqual(fresh.scores,[0,0]);assert.equal(fresh.index,0);assert.deepEqual(fresh.deck,old.deck);assert.deepEqual(fresh.revealed,[]);
});
test('No-account activity retains official branding, navigation, theme and shared integrations',async()=>{
  const html=await readFile(new URL('../public/activities/english-survey-showdown/index.html',import.meta.url),'utf8');
  for(const marker of ['lets-chat-english-logo.jpg','activity-back.js','vocabulary-highlighter.js','app-device-tracker.js','lce-theme-v1','/games/','/academy/','No account','not real survey results'])assert.ok(html.includes(marker),marker);
  assert.doesNotMatch(html,/Family Feud|survey says/i);
  const app=await readFile(new URL('../public/activities/english-survey-showdown/app.js',import.meta.url),'utf8');
  assert.ok(app.includes('textContent'));assert.doesNotMatch(app,/innerHTML/);
});
test('Website and Academy each list Showdown once without replacing their game libraries',async()=>{
  for(const file of ['app/games/page.tsx','public/academy/index.html']){
    const text=await readFile(new URL('../'+file,import.meta.url),'utf8');
    assert.equal(text.split('/activities/english-survey-showdown/index.html').length-1,1);
    for(const path of ['phrasal-verb-word-search.html','esl-millionaire.html'])assert.ok(text.includes(path));
  }
});
test('Production Games page renders the new card alongside every existing destination',async()=>{
  const {default:worker}=await import('../dist/server/index.js');
  const response=await worker.fetch(new Request('http://localhost/games',{headers:{accept:'text/html'}}),{ASSETS:{fetch:async()=>new Response('Not found',{status:404})}},{waitUntil(){},passThroughOnException(){}});
  assert.equal(response.status,200);const html=await response.text();
  assert.match(html,/English Survey Showdown/);
  const source=await readFile(new URL('../app/games/page.tsx',import.meta.url),'utf8');
  for(const [,href] of source.matchAll(/href: "([^"]+)"/g))assert.ok(html.includes(`href="${href}"`),href);
});
