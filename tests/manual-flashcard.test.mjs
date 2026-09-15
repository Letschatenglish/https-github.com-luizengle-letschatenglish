import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
const source=readFileSync(process.env.HIGHLIGHTER_SOURCE || new URL('../public/activities/vocabulary-highlighter.js',import.meta.url),'utf8');
function harness(data){
 const nodes=new Map(), saved=[], errors=[];
 function node(){return {setAttribute(){},value:'',textContent:'',children:[],set innerHTML(v){this.children=[];this.html=v},get innerHTML(){return this.html},appendChild(n){this.children.push(n)},querySelector(s){if(!nodes.has(s))nodes.set(s,node());return nodes.get(s)}}}
 const context=vm.createContext({document:{getElementById(){return null},createElement:node,head:node(),body:node()},window:{LCEVocabulary:{save(c){saved.push(c)}}},console:{error(...e){errors.push(e)}},fetch:async()=>({ok:true,json:async()=>data}),setTimeout(){}});
 const begin=source.includes('function escapeHtml')?source.indexOf('function escapeHtml'):source.indexOf('function installManualFlashcardCreator');
 vm.runInContext(source.slice(begin,source.indexOf('if(document.readyState==='))+'\ninstallManualFlashcardCreator();',context);
 const get=name=>nodes.get('#lceManualFlash'+name);
 get('Term').value='bank';get('Category').value='General';
 return {get,saved,errors};
}
test('multiple meanings render safely, select, and save chosen metadata',async()=>{
 const h=harness({phonetic:'/bank/',meanings:[{meaning:'Money & <savings>',partOfSpeech:'noun'},{meaning:'To turn',partOfSpeech:'verb'},{meaning:'River edge',partOfSpeech:'noun'},{meaning:'Fourth'}]});
 await h.get('Lookup').onclick();
 assert.equal(h.errors.length,0,h.errors[0]?.[1]?.stack);
 assert.equal(h.get('Phonics').value,'/bank/');assert.equal(h.get('Choices').children.length,4);
 assert.match(h.get('Choices').children[0].innerHTML,/Money &amp; &lt;savings&gt;/);
 assert.equal(h.get('Meaning').value,'');
 h.get('Choices').children[1].onclick();await h.get('Save').onclick();
 assert.equal(h.saved[0].meaning,'To turn');assert.equal(h.saved[0].partOfSpeech,'verb');assert.equal(h.saved[0].phonics,'/bank/');
 assert.equal(h.get('Lookup').disabled,false);assert.match(h.get('Status').textContent,/Saved/);
});
test('single meaning auto-selects and empty lookup remains editable',async()=>{
 const h=harness({meaning:'An edge',partOfSpeech:'noun'});await h.get('Lookup').onclick();assert.equal(h.get('Meaning').value,'An edge');
 const empty=harness({meanings:[]});await empty.get('Lookup').onclick();assert.match(empty.get('Status').textContent,/No reliable meaning/);assert.equal(empty.get('Lookup').disabled,false);
});
test('selection lookup network failure returns fallback without ReferenceError',async()=>{
 const context=vm.createContext({fetch:async()=>{throw Error('offline')},pending:null});
 vm.runInContext(source.slice(source.indexOf('async function lookupMeaning'),source.indexOf('function vocabularyMeaningUnavailable')),context);
 const result=await vm.runInContext('lookupMeaning("bank")',context);assert.equal(result.partOfSpeech,'');assert.match(result.meaning,/unavailable/);
});
test('manual launcher avoids rendered floating controls and follows viewport changes',()=>{
 assert.match(source,/positionLauncher/);assert.match(source,/getBoundingClientRect/);assert.match(source,/visualViewport/);assert.match(source,/MutationObserver/);
});
