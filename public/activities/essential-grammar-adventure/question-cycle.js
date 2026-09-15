(function(){
'use strict';
// One identity-based ledger for all missions, including cumulative review.
function create({bank,storageKey,shuffle=items=>items.slice()}){
  const byId=new Map(bank.map(q=>[q.id,q]));
  const clean=value=>[...new Set(Array.isArray(value)?value.filter(id=>byId.has(id)):[])];
  function read(){
    const raw=localStorage.getItem(storageKey);
    let saved;try{saved=JSON.parse(raw||'{}');}catch{throw Error('Saved question history could not be read. Please keep this page open and try again.');}
    if(!saved||typeof saved!=='object')throw Error('Saved question history is unavailable.');
    return{version:1,cycle:Number.isInteger(saved.cycle)?saved.cycle:1,seen:clean(saved.seen),completed:clean(saved.completed),mistakes:clean(saved.mistakes)};
  }
  function write(state){localStorage.setItem(storageKey,JSON.stringify(state));}
  function order(items){const allowed=new Set(items);const result=[...new Set(shuffle(items.slice()))].filter(id=>allowed.has(id));return [...result,...items.filter(id=>!result.includes(id))];}
  function select(size,missionId){
    const state=read();
    // Only answered questions finish a cycle. Never backfill from old material.
    if(state.completed.length===bank.length){state.cycle++;state.seen=[];state.completed=[];state.mistakes=[];write(state);}
    const available=bank.filter(q=>!state.seen.includes(q.id));
    const preferred=available.filter(q=>missionId==='final-review'||q.missionId===missionId).map(q=>q.id);
    const other=available.filter(q=>!preferred.includes(q.id)).map(q=>q.id);
    return [...order(preferred),...order(other)].slice(0,Math.max(0,Math.floor(size))).map(id=>({...byId.get(id),cycle:state.cycle}));
  }
  function present(id,cycle){
    const state=read();
    if(state.cycle!==cycle||!byId.has(id)||state.seen.includes(id))return false;
    state.seen.push(id);write(state);return true;
  }
  function mark(id,correct){
    const state=read();if(!state.seen.includes(id))return;
    if(!state.completed.includes(id))state.completed.push(id);
    state.mistakes=state.mistakes.filter(value=>value!==id);if(!correct)state.mistakes.push(id);
    write(state);
  }
  function pending(){const state=read();return state.seen.filter(id=>!state.completed.includes(id)).map(id=>({...byId.get(id),cycle:state.cycle}));}
  function progress(){const state=read();return{seen:state.seen.length,completed:state.completed.length,total:bank.length,cycle:state.cycle};}
  return{select,present,mark,pending,progress};
}
window.LCEGrammarCycle={create};
})();
