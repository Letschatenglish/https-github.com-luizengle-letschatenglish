(function(){
"use strict";

function uniqueValidIndexes(value,poolSize){
  if(!Array.isArray(value))return[];
  return[...new Set(value.filter(i=>Number.isInteger(i)&&i>=0&&i<poolSize))];
}

function safeRead(key,poolSize){
  try{
    const value=JSON.parse(localStorage.getItem(key)||"{}");
    return{
      used:uniqueValidIndexes(value.used,poolSize),
      mistakes:uniqueValidIndexes(value.mistakes,poolSize)
    };
  }catch{
    return{used:[],mistakes:[]};
  }
}

function safeWrite(key,state){
  try{localStorage.setItem(key,JSON.stringify(state));}catch{}
}

function shuffledIndexes(indexes,shuffle){
  const eligible=[...new Set(indexes)];
  const eligibleSet=new Set(eligible);
  const shuffled=shuffle([...eligible]);
  const result=[];
  for(const index of Array.isArray(shuffled)?shuffled:[]){
    if(eligibleSet.has(index)&&!result.includes(index))result.push(index);
  }
  for(const index of eligible){
    if(!result.includes(index))result.push(index);
  }
  return result;
}

function create(options){
  const key=String(options.storageKey||"lceQuestionCycleV1");
  const poolSize=Math.max(0,Number(options.poolSize)||0);
  const shuffle=typeof options.shuffle==="function"?options.shuffle:(items=>[...items]);

  function select(size){
    const wanted=Math.min(poolSize,Math.max(0,Number(size)||0));
    const state=safeRead(key,poolSize);
    const all=Array.from({length:poolSize},(_,i)=>i);
    let unseen=all.filter(i=>!state.used.includes(i));

    // A completed bank begins a new cycle. Outstanding mistakes lead that
    // cycle, followed by recycled material only after every item was seen.
    if(!unseen.length){
      state.used=[];
      unseen=[];
    }

    const selected=shuffledIndexes(unseen,shuffle).slice(0,wanted);
    const roomAfterUnseen=wanted-selected.length;

    if(roomAfterUnseen>0){
      const mistakeReview=shuffledIndexes(
        state.mistakes.filter(i=>!selected.includes(i)),
        shuffle
      ).slice(0,roomAfterUnseen);
      selected.push(...mistakeReview);
    }

    if(selected.length<wanted){
      selected.push(...shuffledIndexes(
        all.filter(i=>!selected.includes(i)),
        shuffle
      ).slice(0,wanted-selected.length));
    }

    state.used=[...new Set([...state.used,...selected])];
    safeWrite(key,state);
    return selected;
  }

  function mark(index,correct){
    const state=safeRead(key,poolSize);
    if(correct){
      state.mistakes=state.mistakes.filter(i=>i!==index);
    }else if(!state.mistakes.includes(index)){
      state.mistakes.push(index);
    }
    safeWrite(key,state);
  }

  function progress(){
    const state=safeRead(key,poolSize);
    return{seen:state.used.length,total:poolSize,mistakes:state.mistakes.length};
  }

  return{select,mark,progress};
}

window.LCEQuestionCycle={create};
})();
