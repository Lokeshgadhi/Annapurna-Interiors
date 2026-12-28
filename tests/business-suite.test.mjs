import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import suite,{digest,sanitizeRecord,validSession,publicProject} from '../api/suite.mjs';
import ai from '../api/suite-ai.mjs';
const require=createRequire(import.meta.url);
const {estimate}=require('../suite-math.js');
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const make=(action,other={},cookie='',origin='https://annapurnainterior.in',url='https://annapurnainterior.in/api/suite')=>new Request(url,{method:'POST',headers:{'content-type':'application/json',origin,...(cookie?{cookie}:{})},body:JSON.stringify({action,...other})});
test('itemized estimate uses multiplicative area, editable rates, discount and tax',()=>{
 const r=estimate([{label:'Panel',width:10,height:8,qty:1,rate:900},{label:'Box',width:4,height:7,qty:2,rate:1800}],1000,10);
 assert.equal(r.items[0].area,80);assert.equal(r.items[1].area,56);assert.equal(r.subtotal,172800);assert.equal(r.tax,17180);assert.equal(r.total,188980);assert.equal(r.valid,true);
 assert.equal(estimate([{width:10,height:8,qty:1,rate:''}],0,0).valid,false);assert.equal(estimate([{width:-1,height:8,qty:1,rate:900}],0,0).valid,false);assert.equal(estimate([{width:1,height:1,qty:1,rate:10}],11,0).valid,false);
});
test('sanitizer requires real records and constrains publishing/amounts',()=>{
 assert.equal(sanitizeRecord('projects',{title:'Test',status:'Design',amount:100,paid:200}),null);
 assert.equal(sanitizeRecord('projects',{title:'Test',status:'Other'}),null);
 assert.equal(sanitizeRecord('reviews',{name:'Test',quote:'Feedback',rating:8,approved:true}),null);
 const r=sanitizeRecord('reviews',{name:'Owner approved',quote:'Real feedback',rating:'4',approved:true,phone:'private',keyHash:'private'});
 assert.equal(r.rating,4);assert.equal(r.approved,true);assert.ok(!('phone' in r));assert.ok(!('keyHash' in r));
 assert.equal(sanitizeRecord('portfolio',{title:'T',scope:'Scope',location:'Area',approved:true,image:'https://evil.example/a.png'}),null);
 assert.equal(sanitizeRecord('portfolio',{title:'T',scope:'Scope',location:'Area',approved:true,image:''}),null);
});
test('portal projection excludes staff/customer identifiers and internal data',()=>{
 const result=publicProject({title:'A',customer:'Private',email:'private',phone:'private',keyHash:'secret',status:'Design',progress:42,amount:100,paid:25,update:'Review',internalNotes:'secret'});
 assert.deepEqual(Object.keys(result).sort(),['amount','nextMilestone','paid','progress','status','targetDate','title','update'].sort());
 assert.equal(result.progress,42);assert.equal(result.paid,25);
});
test('suite rejects preview, cross-origin, unauthorized and unconfigured staff access; sessions authenticate storage',async()=>{
 const envKeys=['ADMIN_KEY_SHA256','SUITE_SESSION_SECRET','SUITE_SHARED_SECRET','SUITE_APPS_SCRIPT_URL','SUITE_HOSTS','SUITE_PUBLIC_CONTENT','AI_VISUALIZER_ENABLED','OPENAI_API_KEY','AI_IMAGE_MODEL'];const previous=Object.fromEntries(envKeys.map(k=>[k,process.env[k]]));const original=globalThis.fetch;
 try{
   for(const k of envKeys)delete process.env[k];
   assert.equal((await suite.fetch(make('login',{key:'a'.repeat(64)}))).status,503);
   assert.equal((await suite.fetch(make('list'))).status,401);
   assert.equal((await suite.fetch(make('list',{},'','https://attacker.example'))).status,403);
   assert.equal((await suite.fetch(make('login',{key:'a'.repeat(64)},'','https://deploy-preview-3--annapurna-interior.netlify.app','https://deploy-preview-3--annapurna-interior.netlify.app/api/suite'))).status,403);
   const key='a'.repeat(64);process.env.ADMIN_KEY_SHA256=digest(key);process.env.SUITE_SESSION_SECRET='b'.repeat(96);process.env.SUITE_SHARED_SECRET='c'.repeat(64);process.env.SUITE_APPS_SCRIPT_URL='https://script.google.com/macros/s/mock/exec';
   assert.equal((await suite.fetch(make('login',{key:'d'.repeat(64)}))).status,401);
   const login=await suite.fetch(make('login',{key}));assert.equal(login.status,200);const set=login.headers.get('set-cookie');assert.match(set,/HttpOnly; Secure; SameSite=Strict/);const cookie=set.split(';')[0];assert.equal(validSession(make('session',{},cookie)),true);
   assert.equal((await suite.fetch(make('list',{},cookie+'x'))).status,401);
   let calls=[];globalThis.fetch=async(url,options)=>{const req=JSON.parse(options.body);calls.push(req);assert.equal(req.secret,process.env.SUITE_SHARED_SECRET);
     if(req.action==='suite_list')return Response.json({success:true,leads:[],records:{}});
     if(req.action==='suite_portal')return Response.json({success:true,project:{title:'Kitchen',progress:35,customer:'private',keyHash:'private',amount:500,paid:100}});
     if(req.action==='suite_project_key')return Response.json({success:true});
     if(req.action==='suite_upsert')return Response.json({success:true,id:req.id});
     if(req.action==='suite_public')return Response.json({success:true,reviews:[{approved:true,name:'Approved',quote:'Actual feedback',phone:'private',rating:4},{approved:false,name:'Unapproved',quote:'Never public'}],projects:[]});
     throw Error('unexpected action');
   };
   assert.equal((await suite.fetch(make('list',{},cookie))).status,200);assert.equal((await suite.fetch(make('upsert',{module:'reviews',record:{name:'A',quote:'B',approved:false}},cookie))).status,200);
   const portal=await suite.fetch(make('portal',{key:'e'.repeat(64)}));assert.equal(portal.status,200);const body=await portal.json();assert.equal(body.project.title,'Kitchen');assert.ok(!JSON.stringify(body).includes('private'));assert.equal(calls.find(c=>c.action==='suite_portal').keyHash,digest('e'.repeat(64)));
   const rotated=await suite.fetch(make('project_key',{id:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'},cookie));const newKey=(await rotated.json()).key;assert.match(newKey,/^[a-f0-9]{64}$/);assert.equal(calls.find(c=>c.action==='suite_project_key').keyHash,digest(newKey));
   process.env.SUITE_PUBLIC_CONTENT='true';const pub=await suite.fetch(make('public_content'));const projection=await pub.json();assert.equal(projection.reviews.length,1);assert.ok(!('phone' in projection.reviews[0]));assert.equal(projection.reviews[0].name,'Approved');
   assert.equal((await ai.fetch(make('generate',{},cookie))).status,503);
   assert.equal((await ai.fetch(make('generate'))).status,401);
   const logout=await suite.fetch(make('logout',{},cookie));assert.match(logout.headers.get('set-cookie'),/Max-Age=0/);
 }finally{globalThis.fetch=original;for(const [k,v] of Object.entries(previous)){if(v===undefined)delete process.env[k];else process.env[k]=v;}}
});
test('private routes exclude indexing, analytics, real data and default credentials',()=>{
 const sitemap=read('sitemap.xml');
 for(const page of ['admin','customer-portal']){const html=read(page+'.html');assert.match(html,/content="noindex, nofollow"/);assert.doesNotMatch(html,/suite-analytics\.js|gtag\/js|gmail\.com|G-N0H3NL65C2/);assert.ok(!sitemap.includes('annapurnainterior.in/'+page+'</loc>'));assert.match(html,/type="password"/)}
 assert.match(read('site-runtime.js'),/includes\('noindex'\)/);assert.match(read('netlify.toml'),/X-Robots-Tag = "noindex, nofollow"/);
});
test('public tools are linked, book requests use existing leads and photos are local',()=>{
 const home=read('index.html');for(const slug of ['project-portfolio','quote-builder','materials-catalogue','book-consultation','design-visualizer','customer-portal'])assert.ok(home.includes('href="/'+slug+'"'));
 assert.match(read('suite-public.js'),/fetch\('\/api\/leads'/);assert.match(read('book-consultation.html'),/not automatically confirmed|team will confirm availability/);
 assert.match(read('design-visualizer.html'),/photo remains in this browser/);assert.match(read('suite-public.js'),/URL\.createObjectURL\(file\)/);
});
