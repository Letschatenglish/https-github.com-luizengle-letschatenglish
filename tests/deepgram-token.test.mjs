import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import vm from 'node:vm';
import test from 'node:test';
const source=readFileSync(new URL('../app/api/deepgram-token/route.ts',import.meta.url),'utf8').replace('import { env } from "cloudflare:workers";','').replace('export async function POST','async function POST');
async function call(key,upstream,origin='https://example.com'){
 const calls=[],logs=[];
 const ctx=vm.createContext({env:{DEEPGRAM_API_KEY:key},Response,Request,URL,AbortSignal,console:{error:(...args)=>logs.push(args)},fetch:async(url,options)=>{calls.push({url,options});return upstream();}});
 vm.runInContext(stripTypeScriptTypes(source),ctx);
 const response=await ctx.POST(new Request('https://example.com/api/deepgram-token',{method:'POST',headers:{origin}}));
 return {response,calls,logs,body:await response.text()};
}
test('grant uses server API key and returns only temporary JWT with no caching',async()=>{
 const r=await call(' "Token test-key" ',()=>Response.json({access_token:'aaa.bbb.ccc'}));
 assert.equal(r.response.status,200);assert.equal(r.body,'aaa.bbb.ccc');assert.equal(r.response.headers.get('cache-control'),'no-store');
 assert.equal(r.calls[0].options.headers.Authorization,'Token test-key');assert.equal(JSON.parse(r.calls[0].options.body).ttl_seconds,60);
});
test('missing, Bearer and temporary credentials fail before provider call',async()=>{
 for(const key of [undefined,'','Bearer secret','aaa.bbb.ccc','bad\nkey']){const r=await call(key,()=>{throw Error('must not call');});assert.equal(r.response.status,503);assert.equal(r.calls.length,0);}
});
test('provider rejection has safe configuration error and no secret response logs',async()=>{
 for(const status of [401,403]){const r=await call('test-key',()=>new Response('PRIVATE PROVIDER DETAILS',{status}));assert.equal(r.response.status,503);assert.match(r.body,/configuration/);assert.ok(!JSON.stringify(r.logs).includes('PRIVATE'));}
});
test('malformed, empty, missing tokens and network failures are not returned as credentials',async()=>{
 for(const upstream of [()=>Response.json({access_token:''}),()=>Response.json({access_token:'raw-api-key'}),()=>Response.json({secret:'PRIVATE'}),()=>new Response('not json'),()=>{throw Error('PRIVATE');}]){const r=await call('test-key',upstream);assert.equal(r.response.status,502);assert.ok(!JSON.stringify(r.logs).includes('PRIVATE'));}
});
test('cross-origin requests cannot mint tokens',async()=>{
 const r=await call('test-key',()=>Response.json({}), 'https://example.com.attacker.test');assert.equal(r.response.status,403);assert.equal(r.calls.length,0);
});
