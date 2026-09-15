import {BANK} from './question-bank.js';
const byId = new Map(BANK.map(q => [q.id, q]));
export const SESSION_KEY = 'lceSurveyShowdownSessionV1';
export const HISTORY_KEY = 'lceSurveyShowdownHistoryV1';
export function chooseDeck(category, count, seen = [], random = Math.random) {
  const eligible = BANK.filter(q => category === 'All topics' || q.category === category);
  if (!Number.isInteger(count) || count < 1 || count > eligible.length) throw new Error('Not enough rounds for this game.');
  const shuffle = list => {
    const copy = [...list];
    for (let i=copy.length-1; i>0; i--) { const j=Math.floor(random()*(i+1)); [copy[i],copy[j]]=[copy[j],copy[i]]; }
    return copy;
  };
  const used = new Set(seen);
  return [...shuffle(eligible.filter(q => !used.has(q.id))), ...shuffle(eligible.filter(q => used.has(q.id)))].slice(0,count).map(q => q.id);
}
export function question(state) { return byId.get(state.deck[state.index]); }
export function createGame(deck, names) {
  if (!Array.isArray(deck) || ![5,8,12].includes(deck.length) || new Set(deck).size!==deck.length || !deck.every(id=>byId.has(id))) throw new Error('Invalid game deck.');
  if (!Array.isArray(names) || names.length!==2 || !names.every(n=>typeof n==='string' && n.trim() && n.length<=24) || names[0].trim().toLowerCase()===names[1].trim().toLowerCase()) throw new Error('Use two different team names (up to 24 characters).');
  return {deck:[...deck], names:names.map(n=>n.trim()), scores:[0,0], index:0, regularCount:deck.length-2, phase:'play', control:0, revealed:[], strikes:0, pot:0, attempts:0, award:null};
}
function settle(state, team) {
  state.scores[team] += state.pot;
  state.award = {team, points:state.pot};
  state.phase = 'settled';
}
// The UI and saved-session replay both use this reducer. Invalid or repeated actions do nothing.
export function transition(previous, action) {
  if (!action || typeof action.type!=='string') return previous;
  const s = structuredClone(previous);
  const q = question(s);
  if (action.type==='reveal') {
    if (!['play','steal','bonus'].includes(s.phase) || !Number.isInteger(action.rank) || !q.answers[action.rank] || s.revealed.includes(action.rank)) return previous;
    s.revealed.push(action.rank);
    s.pot += q.answers[action.rank].points;
    if (s.phase==='steal') settle(s,1-s.control);
    else if(s.phase==='bonus') { s.attempts++; if(s.attempts===3) settle(s,s.control); }
    else if(s.revealed.length===q.answers.length) settle(s,s.control);
  } else if (action.type==='miss') {
    if(s.phase==='play') { s.strikes++; if(s.strikes===3) s.phase='steal'; }
    else if(s.phase==='steal') settle(s,s.control);
    else if(s.phase==='bonus') { s.attempts++; if(s.attempts===3) settle(s,s.control); }
    else return previous;
  } else if(action.type==='next') {
    if(s.phase!=='settled') return previous;
    if(s.index===s.deck.length-1) { s.phase='finished'; return s; }
    s.index++; s.revealed=[]; s.strikes=0; s.pot=0; s.attempts=0; s.award=null;
    const bonus=s.index>=s.regularCount;
    s.phase=bonus?'bonus':'play';
    s.control=bonus?s.index-s.regularCount:s.index%2;
  } else return previous;
  return s;
}
export function restoreSession(raw) {
  const saved = JSON.parse(raw);
  if(saved?.version!==1 || !Array.isArray(saved.actions) || saved.actions.length>250) throw new Error('Saved game is not valid.');
  let state = createGame(saved.deck,saved.names);
  for(const action of saved.actions) {
    const next=transition(state,action);
    if(next===state) throw new Error('Saved game contains an invalid action.');
    state=next;
  }
  return {state, record:{version:1,deck:[...state.deck],names:[...state.names],actions:saved.actions}};
}
