import {BANK,CATEGORIES} from './question-bank.js';
import {SESSION_KEY,HISTORY_KEY,chooseDeck,createGame,question,transition,restoreSession} from './game-engine.js';
const $ = id => document.getElementById(id);
let state=null, record=null, history=[], review=new Set();
function notice(text) { $('notice').textContent=text; $('notice').hidden=!text; }
function save() {
  try { localStorage.setItem(SESSION_KEY,JSON.stringify(record)); localStorage.setItem(HISTORY_KEY,JSON.stringify(history)); }
  catch { notice('Browser storage is unavailable or full. You can still play, but this game may not resume after closing or reloading.'); }
}
try {
  const savedHistory=JSON.parse(localStorage.getItem(HISTORY_KEY)||'[]');
  if(Array.isArray(savedHistory)) history=[...new Set(savedHistory.filter(id=>BANK.some(q=>q.id===id)))];
  const raw=localStorage.getItem(SESSION_KEY);
  if(raw) { ({state,record}=restoreSession(raw)); $('resume').hidden=false; }
} catch { notice('The saved game could not be loaded. Start a new game; any readable round history is kept.'); }
for(const category of CATEGORIES) { const option=document.createElement('option'); option.textContent=category; $('category').append(option); }
function syncTheme() {
  const dark=document.documentElement.dataset.theme==='dark';
  $('theme').textContent=dark?'Light mode':'Dark mode'; $('theme').setAttribute('aria-pressed',String(dark));
}
$('theme').onclick=()=>{
  const next=document.documentElement.dataset.theme==='dark'?'light':'dark';
  document.documentElement.dataset.theme=next;
  try {localStorage.setItem('lce-theme-v1',next);} catch {}
  window.dispatchEvent(new Event('lce-theme-change'));
};
window.addEventListener('lce-theme-change',syncTheme);
window.addEventListener('storage',event=>{if(event.key==='lce-theme-v1'){document.documentElement.dataset.theme=event.newValue==='dark'?'dark':'light';syncTheme();}});
syncTheme();
function closeKey() { $('answer-key').hidden=true; $('answer-key').replaceChildren(); $('key-toggle').setAttribute('aria-expanded','false'); $('key-toggle').textContent='Show host answer key'; }
function node(tag, text, className) { const el=document.createElement(tag); if(text!==undefined)el.textContent=text; if(className)el.className=className; return el; }
function render(focusPrompt=false) {
  if(!state)return;
  $('setup').hidden=true; $('game').hidden=false; $('resume').hidden=false;
  closeKey();
  const q=question(state), finished=state.phase==='finished', settled=state.phase==='settled', bonus=state.index>=state.regularCount;
  if(!history.includes(q.id)) {history.push(q.id);save();}
  const active=state.phase==='steal'?1-state.control:state.control;
  $('scores').replaceChildren(...state.names.map((name,i)=>{
    const el=node('div',undefined,'score'+(!finished&&!settled&&active===i?' active':''));
    const label=node('div'); label.append(node('div',`TEAM ${i+1}${!finished&&!settled&&active===i?' · YOUR TURN':''}`,'team-label'),node('div',name,'team-name'));
    el.append(label,node('strong',String(state.scores[i]))); return el;
  }));
  document.querySelector('.stage').hidden=finished; document.querySelector('.host').hidden=finished;
  $('results').hidden=!finished;
  if(finished) {
    const [a,b]=state.scores;
    $('result-title').textContent=a===b?"It's a draw!":`${state.names[a>b?0:1]} win!`;
    $('result-detail').textContent=`${state.names[0]}: ${a} points · ${state.names[1]}: ${b} points. Great speaking, everyone. Start a new game to explore more rounds.`;
    $('result-title').tabIndex=-1; if(focusPrompt)$('result-title').focus(); return;
  }
  $('round-label').textContent=bonus?`FINAL BONUS · TEAM ${state.control+1}`:`ROUND ${state.index+1} OF ${state.regularCount}`;
  $('topic').textContent=q.category; $('prompt').textContent=q.prompt; $('pot').textContent=String(state.pot);
  $('strikes').textContent=bonus?`${state.attempts} / 3 guesses used`:`Strikes: ${'✕ '.repeat(state.strikes)}${'○ '.repeat(3-state.strikes)}`;
  $('status').textContent=settled?`${state.names[state.award.team]} receive ${state.award.points} points. Round complete.`:state.phase==='steal'?`${state.names[active]}: one guess to steal the bank!`:bonus?`${state.names[active]}: ${3-state.attempts} guesses left. Find three different answers.`:`${state.names[active]}: say one guess aloud.`;
  $('host-hint').textContent=settled?'Points are awarded. Reveal remaining answers for discussion, or continue.':state.phase==='steal'?'A new board answer wins the bank plus its points. A failed steal awards the bank to the original team.':bonus?'Reveal a matching answer or choose Miss / repeated answer. Each action uses one of three guesses.':'Match each spoken guess to an unrevealed answer. Use Add a strike for a miss or repeated answer.';
  $('miss').hidden=settled; $('miss').textContent=state.phase==='steal'?'Steal failed':bonus?'Miss / repeated answer':'Add a strike ✕';
  $('next').hidden=!settled; $('next').textContent=state.index===state.deck.length-1?'See final scores →':state.index===state.regularCount-1?'Start final bonus →':bonus?'Next team’s bonus →':'Next round →';
  $('undo').disabled=!record.actions.length;
  $('board').replaceChildren(...q.answers.map((answer,rank)=>{
    const scored=state.revealed.includes(rank), visible=scored||review.has(rank);
    const el=node(visible?'div':'button',undefined,`tile${visible?' revealed':''}${visible&&!scored?' review':''}`);
    el.append(node('span',String(rank+1),'rank'),node('span',visible?answer.text:`Hidden answer ${rank+1}`,'answer'),node('span',visible?String(answer.points):'—','points'));
    if(!visible) {el.type='button';el.setAttribute('aria-label',`Reveal answer ${rank+1}${settled?' for review (no points)':''}`);el.onclick=()=>{if(state.phase==='settled'){review.add(rank);render();}else act({type:'reveal',rank});};}
    return el;
  }));
  if(focusPrompt)$('prompt').focus();
}
function act(action) {
  const next=transition(state,action); if(next===state)return;
  state=next;record.actions.push(action); review=new Set();save();render(action.type==='next');
  if(state.phase==='settled')$('next').focus();
}
$('start-form').onsubmit=event=>{
  event.preventDefault();
  try {
    const deck=chooseDeck($('category').value,Number($('rounds').value)+2,history);
    const next=createGame(deck,["Student","Computer"]);
    if(record&&state?.phase!=='finished'&&!confirm('Replace the saved game with a new game? Scores will reset.'))return;
    state=next; record={version:1,deck,names:state.names,actions:[]}; review=new Set(); notice('');save();render(true);
  } catch(error) {notice(error.message);}
};
$('resume').onclick=()=>render(true);
$('miss').onclick=()=>act({type:'miss'});
$('next').onclick=()=>act({type:'next'});
$('undo').onclick=()=>{
  if(!record.actions.length)return;
  record.actions.pop();({state,record}=restoreSession(JSON.stringify(record)));review=new Set();save();render(true);
};
$('return-bonus').onclick=()=>{if(state.phase==='finished')$('undo').onclick();};
$('restart').onclick=()=>{
  if(!confirm('Restart these same rounds from zero? This deliberately repeats the current game’s questions.'))return;
  state=createGame(record.deck,record.names);record.actions=[];review=new Set();save();render(true);
};
$('new-game').onclick=()=>{closeKey();$('game').hidden=true;$('setup').hidden=false;$('category').focus();};
$('key-toggle').onclick=()=>{
  if(!$('answer-key').hidden){closeKey();return;}
  const warning=node('p','Host only — these answers are visible to anyone viewing this screen.');
  const list=node('ol');
  for(const [rank,answer] of question(state).answers.entries()) list.append(node('li',`${answer.text} — ${answer.points} points${state.revealed.includes(rank)?' · already scored':''}`));
  $('answer-key').replaceChildren(warning,list);$('answer-key').hidden=false;$('key-toggle').setAttribute('aria-expanded','true');$('key-toggle').textContent='Hide host answer key';
};
