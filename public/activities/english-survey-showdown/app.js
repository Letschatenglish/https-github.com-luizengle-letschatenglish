import {BANK,CATEGORIES} from './question-bank.js';
import {SESSION_KEY,HISTORY_KEY,chooseDeck,createGame,question,transition,restoreSession} from './game-engine.js';

const $=id=>document.getElementById(id);

let state=null;
let record=null;
let history=[];
let computerTimer=null;
let computerBusy=false;

function notice(text){
  $('notice').textContent=text;
  $('notice').hidden=!text;
}

function save(){
  try{
    if(record)localStorage.setItem(SESSION_KEY,JSON.stringify(record));
    localStorage.setItem(HISTORY_KEY,JSON.stringify(history));
  }catch{
    notice('Browser storage is unavailable or full. You can still play, but this game may not resume after closing or reloading.');
  }
}

try{
  const savedHistory=JSON.parse(localStorage.getItem(HISTORY_KEY)||'[]');
  if(Array.isArray(savedHistory)){
    history=[...new Set(savedHistory.filter(id=>BANK.some(q=>q.id===id)))];
  }

  const raw=localStorage.getItem(SESSION_KEY);
  if(raw){
    ({state,record}=restoreSession(raw));
    $('resume').hidden=false;
  }
}catch{
  notice('The saved game could not be loaded. Start a new game; any readable round history is kept.');
}

for(const category of CATEGORIES){
  const option=document.createElement('option');
  option.textContent=category;
  $('category').append(option);
}

function syncTheme(){
  const dark=document.documentElement.dataset.theme==='dark';
  $('theme').textContent=dark?'Light mode':'Dark mode';
  $('theme').setAttribute('aria-pressed',String(dark));
}

$('theme').onclick=()=>{
  const next=document.documentElement.dataset.theme==='dark'?'light':'dark';
  document.documentElement.dataset.theme=next;
  try{localStorage.setItem('lce-theme-v1',next)}catch{}
  window.dispatchEvent(new Event('lce-theme-change'));
  syncTheme();
};

syncTheme();

function node(tag,text,className){
  const el=document.createElement(tag);
  if(text!==undefined)el.textContent=text;
  if(className)el.className=className;
  return el;
}

function normalize(text){
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g,'')
    .replace(/[’']/g,'')
    .replace(/[^a-z0-9\s-]/g,' ')
    .replace(/\b(a|an|the|their|his|her|your|my|some)\b/g,' ')
    .replace(/\s+/g,' ')
    .trim();
}

function stemWord(word){
  if(word.length>5&&word.endsWith('ing'))return word.slice(0,-3);
  if(word.length>4&&word.endsWith('ies'))return word.slice(0,-3)+'y';
  if(word.length>4&&word.endsWith('ed'))return word.slice(0,-2);
  if(word.length>3&&word.endsWith('s'))return word.slice(0,-1);
  return word;
}

function canonical(text){
  return normalize(text)
    .split(' ')
    .filter(Boolean)
    .map(stemWord)
    .join(' ');
}

function matchingRank(guess){
  const q=question(state);
  const raw=canonical(guess);
  if(!raw)return -1;

  for(let rank=0;rank<q.answers.length;rank++){
    const target=canonical(q.answers[rank].text);

    if(raw===target)return rank;

    const g=raw.split(' ');
    const t=target.split(' ');

    if(g.length>=2&&t.length>=2){
      const overlap=g.filter(word=>t.includes(word)).length;
      if(overlap===Math.min(g.length,t.length)&&Math.abs(g.length-t.length)<=1){
        return rank;
      }
    }
  }

  return -1;
}

function activeTeam(){
  if(!state)return 0;
  if(state.phase==='steal')return 1-state.control;
  return state.control;
}

function isComputerTurn(){
  return state &&
    ['play','steal','bonus'].includes(state.phase) &&
    activeTeam()===1;
}

function clearComputerTimer(){
  if(computerTimer){
    clearTimeout(computerTimer);
    computerTimer=null;
  }
}

function act(action){
  const next=transition(state,action);
  if(next===state)return false;

  state=next;
  record.actions.push(action);
  save();
  render();
  return true;
}

function finishRoundHistory(){
  const id=state?.deck?.[state.index];
  if(id&&!history.includes(id)){
    history.push(id);
    save();
  }
}

function computerChoice(){
  const q=question(state);
  const available=q.answers
    .map((answer,rank)=>({answer,rank}))
    .filter(item=>!state.revealed.includes(item.rank));

  if(!available.length)return {type:'miss'};

  const steal=state.phase==='steal';
  const bonus=state.phase==='bonus';

  // The computer is competitive, but deliberately imperfect.
  const successChance=steal?0.68:bonus?0.72:Math.max(0.48,0.76-state.strikes*0.08);

  if(Math.random()>successChance)return {type:'miss'};

  // Higher-ranked answers are more likely, but not guaranteed.
  const weighted=[];
  available.forEach((item,index)=>{
    const copies=Math.max(1,7-index);
    for(let i=0;i<copies;i++)weighted.push(item);
  });

  const chosen=weighted[Math.floor(Math.random()*weighted.length)];
  return {type:'reveal',rank:chosen.rank};
}

function runComputerTurn(){
  clearComputerTimer();

  if(!isComputerTurn()||computerBusy)return;

  computerBusy=true;
  $('guess-input').disabled=true;
  $('guess-submit').disabled=true;
  $('guess-feedback').textContent='Computer is thinking…';

  computerTimer=setTimeout(()=>{
    computerBusy=false;

    if(!isComputerTurn())return;

    const q=question(state);
    const action=computerChoice();

    if(action.type==='reveal'){
      const answer=q.answers[action.rank];
      $('guess-feedback').textContent=`Computer guessed: ${answer.text}.`;
      act(action);
    }else{
      $('guess-feedback').textContent=state.phase==='steal'
        ? 'Computer missed the steal.'
        : 'Computer guessed incorrectly.';
      act({type:'miss'});
    }

    if(isComputerTurn()){
      runComputerTurn();
    }
  },900+Math.floor(Math.random()*700));
}

function render(focusPrompt=false){
  clearComputerTimer();

  if(!state)return;

  $('setup').hidden=true;
  $('game').hidden=false;

  const finished=state.phase==='finished';
  const settled=state.phase==='settled';
  const bonus=state.index>=state.regularCount;
  const q=question(state);
  const active=activeTeam();

  const scoreA=state.scores[0];
  const scoreB=state.scores[1];

  $('scores').replaceChildren(
    node('div',`Student · ${scoreA}`,'score-card'+(active===0&&!settled&&!finished?' active':'')),
    node('div',`Computer · ${scoreB}`,'score-card'+(active===1&&!settled&&!finished?' active':''))
  );

  document.querySelector('.stage').hidden=finished;
  document.querySelector('.host').hidden=finished;
  $('results').hidden=!finished;

  if(finished){
    $('result-title').textContent=
      scoreA===scoreB?"It's a draw!":
      scoreA>scoreB?'You win! 🎉':'Computer wins this time.';

    $('result-detail').textContent=
      `Student: ${scoreA} points · Computer: ${scoreB} points. `+
      (scoreA>scoreB
        ?'Excellent work. You found more of the survey-board English.'
        :scoreA===scoreB
          ?'Very close. Try another set of rounds and break the tie.'
          :'Try another game and see if you can beat the computer.');

    $('result-title').tabIndex=-1;
    if(focusPrompt)$('result-title').focus();
    return;
  }

  $('round-label').textContent=bonus
    ?`FINAL BONUS · ${state.names[state.control].toUpperCase()}`
    :`ROUND ${state.index+1} OF ${state.regularCount}`;

  $('topic').textContent=q.category;
  $('prompt').textContent=q.prompt;
  $('pot').textContent=String(state.pot);

  $('strikes').textContent=bonus
    ?`${state.attempts} / 3 guesses used`
    :`Strikes: ${'✕ '.repeat(state.strikes)}${'○ '.repeat(3-state.strikes)}`;

  if(settled){
    $('status').textContent=
      `${state.names[state.award.team]} receive ${state.award.points} points. Round complete.`;
    $('host-hint').textContent='Review the revealed answers, then continue to the next round.';
  }else if(state.phase==='steal'){
    $('status').textContent=active===0
      ?'Your steal! You have one guess to win the round bank.'
      :'Computer gets one guess to steal the round bank.';
    $('host-hint').textContent=active===0
      ?'Type one answer that has not already been revealed.'
      :'The computer will make its steal automatically.';
  }else if(bonus){
    $('status').textContent=active===0
      ?`Your bonus round: ${3-state.attempts} guesses left.`
      :`Computer bonus round: ${3-state.attempts} guesses left.`;
    $('host-hint').textContent=active===0
      ?'Find three different answers from the board.'
      :'The computer will make its bonus guesses automatically.';
  }else{
    $('status').textContent=active===0
      ?'Your turn. Keep guessing until you clear the board or reach three strikes.'
      :'Computer turn. Watch its guesses and score.';
    $('host-hint').textContent=active===0
      ?'Type one English answer and submit it.'
      :'The computer is playing automatically.';
  }

  $('next').hidden=!settled;
  $('next').textContent=
    state.index===state.deck.length-1
      ?'See final scores →'
      :state.index===state.regularCount-1
        ?'Start final bonus →'
        :bonus
          ?'Next bonus →'
          :'Next round →';

  $('board').replaceChildren(...q.answers.map((answer,rank)=>{
    const visible=state.revealed.includes(rank);
    const el=node('div',undefined,`tile${visible?' revealed':''}`);

    el.append(
      node('span',String(rank+1),'rank'),
      node('span',visible?answer.text:`Hidden answer ${rank+1}`,'answer'),
      node('span',visible?String(answer.points):'—','points')
    );

    return el;
  }));

  const studentTurn=!settled&&active===0;

  $('guess-input').disabled=!studentTurn;
  $('guess-submit').disabled=!studentTurn;

  if(settled){
    $('guess-feedback').textContent='Round complete.';
  }else if(active===0){
    $('guess-feedback').textContent='';
    setTimeout(()=>$('guess-input').focus(),0);
  }

  if(focusPrompt)$('prompt').focus();

  if(isComputerTurn())runComputerTurn();
}

$('start-form').onsubmit=event=>{
  event.preventDefault();

  try{
    const deck=chooseDeck(
      $('category').value,
      Number($('rounds').value)+2,
      history
    );

    const next=createGame(deck,['Student','Computer']);

    if(record&&state?.phase!=='finished'&&!confirm(
      'Replace the saved game with a new game? Scores will reset.'
    ))return;

    state=next;
    record={
      version:1,
      deck,
      names:state.names,
      actions:[]
    };

    notice('');
    save();
    render(true);
  }catch(error){
    notice(error.message);
  }
};

$('resume').onclick=()=>{
  if(state)render(true);
};

$('guess-form').onsubmit=event=>{
  event.preventDefault();

  if(!state||activeTeam()!==0||!['play','steal','bonus'].includes(state.phase))return;

  const input=$('guess-input');
  const guess=input.value.trim();

  if(!guess){
    $('guess-feedback').textContent='Type an answer first.';
    input.focus();
    return;
  }

  const rank=matchingRank(guess);

  if(rank>=0&&!state.revealed.includes(rank)){
    const answer=question(state).answers[rank];
    $('guess-feedback').textContent=`Correct! ${answer.text} · ${answer.points} points.`;
    input.value='';
    act({type:'reveal',rank});
  }else{
    $('guess-feedback').textContent=rank>=0
      ?'That answer is already on the board. It counts as a miss.'
      :'Not on this board. That counts as a miss.';
    input.value='';
    act({type:'miss'});
  }
};

$('next').onclick=()=>{
  if(!state||state.phase!=='settled')return;

  finishRoundHistory();
  act({type:'next'});
};

$('restart').onclick=()=>{
  if(!record)return;

  if(!confirm(
    'Restart these same rounds from zero? This deliberately repeats the current game questions.'
  ))return;

  state=createGame(record.deck,['Student','Computer']);
  record={
    version:1,
    deck:[...state.deck],
    names:[...state.names],
    actions:[]
  };

  save();
  render(true);
};

$('new-game').onclick=()=>{
  clearComputerTimer();
  $('game').hidden=true;
  $('setup').hidden=false;
  $('category').focus();
};

$('return-bonus').onclick=()=>{
  notice('Start a new game to play another set of rounds.');
};

if(state){
  $('resume').hidden=false;
}
