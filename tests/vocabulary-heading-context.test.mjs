import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../public/activities/vocabulary-highlighter.js',import.meta.url),'utf8');
const context=vm.createContext({});
vm.runInContext(source.slice(source.indexOf('function vocabularyLookupContext'),source.indexOf('async function lookupMeaning')),context);
for(const sentence of ['Workbooks','📚 Workbooks','WORKBOOKS'])test(`standalone heading sends no false context: ${sentence}`,()=>{
 context.sentence=sentence;assert.equal(vm.runInContext('vocabularyLookupContext("Workbooks",sentence)',context),'');
});
test('real sentence context remains available for ambiguous words',()=>{assert.equal(vm.runInContext('vocabularyLookupContext("bank","She sat on the river bank.")',context),'She sat on the river bank.');});
test('heading extraction stops before surrounding main or article content',()=>{
 const selector=source.match(/const contextNode =\s*node.closest\(\s*"([^"]+)" \+\s*"([^"]+)"/);
 assert.ok(selector);const choices=(selector[1]+selector[2]).split(',').map(x=>x.trim());
 assert.ok(choices.includes('h2'));assert.ok(choices.includes('[role=heading]'));assert.ok(choices.includes('p'));
 assert.ok(!choices.includes('main'));assert.ok(!choices.includes('article'));assert.ok(!choices.includes('.content'));
});
