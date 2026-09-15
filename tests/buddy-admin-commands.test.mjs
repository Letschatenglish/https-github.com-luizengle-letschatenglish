import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import { parseBuddyAdminCommand as parse, formatBuddyAdminAnalytics as format } from '../lib/buddy-admin-commands.ts';

test('delay commands convert explicit units and speech numbers without applying changes', () => {
 for (const [text, value] of [['Set activity delay to 2 seconds',2000],['Set activity delay to 500 milliseconds',500],['Turn activity delay off',0],['Set activity delay to 0.5 seconds',500],['Buddy, set activity delay to two seconds.',2000],['Set activity delay to five hundred milliseconds',500],['Set activity delay to 10 seconds',10000]]) assert.deepEqual(parse(text),{kind:'preview',key:'activityDelayMs',value});
 for (const text of ['Set activity delay to -1 seconds','Set activity delay to 11 seconds','Set activity delay to 500','Set activity delay to 0.1 milliseconds','Do not set activity delay to 2 seconds','Set activity delay to 2 seconds and confirm']) assert.equal(parse(text).kind,'help',text);
 assert.deepEqual(parse('What is current activity delay?'),{kind:'settings'});
 assert.deepEqual(parse('Set voice relay rounds to 12'),{kind:'preview',key:'voiceRelayRounds',value:12});
 assert.equal(parse('Tell me about your trip'),null);
});
test('analytics select supported metrics and never turn unavailable daily sessions into visitor counts',()=>{
 for(const [q,metric] of [['How many visitors today?','visitorsToday'],['Show visitors for the last seven days','visitorsLast7Days'],['How many devices in total?','totalDevices'],['How many sessions in total?','totalSessions']]) assert.equal(parse(q).metric,metric);
 for(const q of ['How many sessions today?','How many sessions last week?','How many visitors yesterday?','How many visitors over 30 days?']) assert.equal(parse(q).kind,'help');
 assert.match(format('totalSessions',{totalSessions:42}),/42 total recorded sessions/);
 assert.throws(()=>format('visitorsToday',{visitorsToday:null}));
 assert.match(format('visitorsToday',{visitorsToday:0}),/0 known devices/);
});
function loadRoute(name,{admin=true,saved=null}={}){
 const calls=[];const DB={prepare(sql){const call={sql,values:[]};calls.push(call);return {bind(...values){call.values=values;return this;},async first(){return name==='admin-analytics'?{total_devices:4,visitors_today:2,visitors_7_days:3,total_sessions:20}:saved;},async run(){call.written=true;return {};},async all(){return {results:[]};}};}};
 const source=fs.readFileSync(new URL(`../app/api/${name}/route.ts`,import.meta.url),'utf8').replace(/import .* from "cloudflare:workers";/,'').replace(/import .* from "\.\.\/auth\/_lib";/,'');
 const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const context={exports:{},env:{DB},currentUser:async()=>admin?{isAdmin:true}:null,Response,Request,URL,console};vm.runInNewContext(js,context);return {...context.exports,calls};
}
const request=(body,origin='https://example.com')=>new Request('https://example.com/api/admin-command',{method:'POST',headers:{'Content-Type':'application/json',Origin:origin},body:JSON.stringify(body)});
test('server denies non-admin previews, writes, and analytics before accessing data',async()=>{
 for(const action of ['preview','apply']){const r=loadRoute('admin-command',{admin:false});assert.equal((await r.POST(request({action,key:'activityDelayMs',value:2000,confirm:true}))).status,403);assert.equal(r.calls.length,0);}
 const r=loadRoute('admin-analytics',{admin:false});assert.equal((await r.GET(new Request('https://example.com'))).status,403);assert.equal(r.calls.length,0);
});
test('server previews correct setting/default, requires confirm, writes only validated exact values',async()=>{
 const r=loadRoute('admin-command');let response=await r.POST(request({action:'preview',key:'activityDelayMs',value:2000}));assert.equal(response.status,200);const data=await response.json();assert.equal(data.preview.currentValue,650);assert.equal(data.preview.proposedValue,2000);assert.equal(r.calls.filter(c=>c.written).length,0);
 assert.equal((await r.POST(request({action:'apply',key:'activityDelayMs',value:500}))).status,400);
 assert.equal((await r.POST(request({action:'apply',key:'activityDelayMs',value:500,confirm:true}))).status,200);
 assert.deepEqual(r.calls.find(c=>c.written).values,['admin.activityDelayMs','500']);
 for(const value of [null,'500',-1,10001,0.5]) assert.equal((await r.POST(request({action:'preview',key:'activityDelayMs',value}))).status,400);
 assert.equal((await r.POST(request({action:'apply',key:'activityDelayMs',value:0,confirm:true},'https://evil.example'))).status,403);
 assert.equal((await r.POST(request({action:'preview',key:'unknown',value:2}))).status,400);
 assert.equal((await r.POST(request({action:'preview',key:'voiceRelayRounds',value:3}))).status,200);
 assert.equal((await r.POST(request({action:'preview',key:'voiceRelayRounds',value:2}))).status,400);
 const read=await r.GET();assert.equal((await read.json()).settings.activityDelayMs,650);
});
test('analytics exposes cumulative sessions honestly and is never cached',async()=>{
 const r=loadRoute('admin-analytics');const response=await r.GET(new Request('https://example.com'));assert.equal(response.headers.get('Cache-Control'),'no-store');const {analytics}=await response.json();assert.equal(analytics.totalSessions,20);assert.equal(analytics.sessionsToday,null);assert.equal(analytics.visitorsToday,2);assert.match(r.calls[0].sql,/SUM\(sessions\)/);
});
