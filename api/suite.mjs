import { createHash,createHmac,randomBytes,randomUUID,timingSafeEqual } from 'node:crypto';
const HOSTS=()=>new Set((process.env.SUITE_HOSTS||'annapurnainterior.in,www.annapurnainterior.in').split(',').map(x=>x.trim()).filter(Boolean));
const hex64=/^[a-f\d]{64}$/i, uuid=/^[a-f\d]{8}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{12}$/i, cookieName='annapurna_staff';
export const digest=s=>createHash('sha256').update(s).digest('hex');
const equal=(a,b)=>{if(typeof a!=='string'||typeof b!=='string')return false;const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y)};
export const json=(body,status=200,headers={})=>new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store, private','x-content-type-options':'nosniff','x-robots-tag':'noindex, nofollow',...headers}});
const problem=(error,status=400)=>json({success:false,error},status);
export const clean=(v,max=300)=>String(v??'').trim().replace(/[\u0000-\u001f\u007f]/g,' ').slice(0,max);
const keyConfigured=()=>hex64.test(process.env.ADMIN_KEY_SHA256||'')&&(process.env.SUITE_SESSION_SECRET||'').length>=64;
export function configuredHost(request){
  try {return HOSTS().has(new URL(request.url).hostname.toLowerCase());} catch{return false}
}
export function sameOrigin(request){
  try{const origin=request.headers.get('origin');return !origin||origin===new URL(request.url).origin}catch{return false}
}
const signature=payload=>createHmac('sha256',process.env.SUITE_SESSION_SECRET).update(payload).digest('base64url');
export function validSession(request,now=Date.now()){
  if(!keyConfigured())return false;
  const cookie=request.headers.get('cookie')?.split(';').map(s=>s.trim()).find(s=>s.startsWith(cookieName+'='))?.slice(cookieName.length+1);
  if(!cookie||cookie.length>400)return false;
  const [payload,mac,extra]=cookie.split('.');if(!payload||!mac||extra||!equal(signature(payload),mac))return false;
  try{const data=JSON.parse(Buffer.from(payload,'base64url').toString('utf8'));return data.staff===true&&Number.isFinite(data.expires)&&data.expires>now&&data.expires<=now+8*3600000}catch{return false}
}
const sessionCookie=()=>{const p=Buffer.from(JSON.stringify({staff:true,expires:Date.now()+8*3600000,nonce:randomBytes(16).toString('hex')})).toString('base64url');return cookieName+'='+p+'.'+signature(p)+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=28800'};
const clearCookie=cookieName+'=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0';
const statuses={
 quotes:['Draft','Sent','Accepted','Declined'],
 projects:['Planning','Design','Production','Installation','Handover','On hold'],
 payments:['Received','Pending'],
 materials:['To confirm','Approved','Ordered','Delivered']
};
export const modules=['customers','quotes','projects','payments','expenses','materials','reviews','portfolio'];
const fields={
 customers:{name:['text',100,true],phone:['text',30],email:['text',254],locality:['text',100],notes:['text',1000]},
 quotes:{title:['text',120,true],customer:['text',100],amount:['number'],status:['choice'],notes:['text',1500]},
 projects:{title:['text',120,true],customer:['text',100],status:['choice'],progress:['number',100],amount:['number'],paid:['number'],nextMilestone:['text',140],update:['text',1000],targetDate:['date']},
 payments:{title:['text',120,true],project:['text',120],amount:['number'],date:['date'],status:['choice'],notes:['text',1000]},
 expenses:{title:['text',120,true],category:['text',100],amount:['number'],date:['date'],notes:['text',1000]},
 materials:{title:['text',120,true],category:['text',100],brand:['text',100],rate:['number'],unit:['text',40],status:['choice'],notes:['text',1000]},
 reviews:{name:['text',100,true],project:['text',100],location:['text',100],quote:['text',1500,true],rating:['rating'],approved:['boolean']},
 portfolio:{title:['text',120,true],category:['text',100],location:['text',100,true],scope:['text',300,true],image:['asset'],description:['text',1500],materials:['text',500],duration:['text',100],approved:['boolean']}
};
const assetPath=/^\/(?:images|kitchen|wardrobe|tv-unit|dining-area)\/[a-z0-9_-]+\.(?:webp|jpe?g|png)$/i;
export function sanitizeRecord(module,input){
  if(!fields[module]||!input||typeof input!=='object'||Array.isArray(input))return null;
  const out={};
  for(const [name,[type,max,required]] of Object.entries(fields[module])){
    const value=input[name];
    if(type==='boolean'){out[name]=value===true;continue}
    if(type==='text'){if(value!==undefined&&typeof value!=='string')return null;out[name]=clean(value,max);if(required&&!out[name])return null}
    if(type==='asset'){if(value&&typeof value!=='string')return null;out[name]=clean(value,180);if(out[name]&&!assetPath.test(out[name]))return null}
    if(type==='number'||type==='rating'){if(value===''||value===null||value===undefined){out[name]=type==='rating'?null:0;continue}if(typeof value!=='number'&&typeof value!=='string')return null;const n=Number(value);if(!Number.isFinite(n)||n<0||n>(max||1000000000)|| (type==='rating'&&(!Number.isInteger(n)||n<1||n>5)))return null;out[name]=Math.round(n*100)/100;}
    if(type==='date'){out[name]=clean(value,10);if(out[name]&&(!/^\d{4}-\d{2}-\d{2}$/.test(out[name])||!Number.isFinite(Date.parse(out[name]))))return null}
    if(type==='choice'){out[name]=clean(value,40);if(!statuses[module]?.includes(out[name]))return null;}
  }
  if(module==='projects'&&out.paid>out.amount)return null;
  if(module==='portfolio'&&out.approved&&!out.image)return null;
  return out;
}
export const suiteConfigured=()=> (process.env.SUITE_SHARED_SECRET||'').length>=32&&!!process.env.SUITE_APPS_SCRIPT_URL;
async function callScript(action,params={}){
  if(!suiteConfigured())return {success:false,error:'storage_not_configured'};
  let url;try{url=new URL(process.env.SUITE_APPS_SCRIPT_URL);if(url.protocol!=='https:'||url.hostname!=='script.google.com')return{success:false,error:'storage_not_configured'}}catch{return{success:false,error:'storage_not_configured'}}
  try{const res=await fetch(url,{method:'POST',headers:{'content-type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'suite_'+action,secret:process.env.SUITE_SHARED_SECRET,...params}),redirect:'follow',signal:AbortSignal.timeout(18000)});if(!res.ok)return{success:false,error:'storage_unavailable'};const data=await res.json();return data&&typeof data==='object'?data:{success:false,error:'storage_unavailable'}}catch{return{success:false,error:'storage_unavailable'}}
}
const resultResponse=r=>r.success===true?json(r):problem(['not_found','invalid_key'].includes(r.error)?r.error:r.error==='validation'?'validation':'storage_unavailable',r.error==='not_found'||r.error==='invalid_key'?404:r.error==='validation'?422:503);
export function publicProject(data){
  if(!data||typeof data!=='object')return null;
  return {title:clean(data.title,120),status:clean(data.status,40),progress:Math.min(100,Math.max(0,Number(data.progress)||0)),nextMilestone:clean(data.nextMilestone,140),update:clean(data.update,1000),targetDate:clean(data.targetDate,10),amount:Math.max(0,Number(data.amount)||0),paid:Math.max(0,Number(data.paid)||0)};
}
function publicContent(data){
  const allowed=(module,arr)=>Array.isArray(arr)?arr.filter(x=>x?.approved===true).slice(0,100).map(x=>sanitizeRecord(module,x)).filter(x=>x&&x.approved):[];
  return {projects:allowed('portfolio',data.projects).filter(p=>p.image),reviews:allowed('reviews',data.reviews)};
}
let publicCache;
export default {async fetch(request){
  if(request.method!=='POST')return problem('method_not_allowed',405);
  if(!configuredHost(request))return problem('private_features_disabled_on_preview',403);
  if(!sameOrigin(request))return problem('origin_not_allowed',403);
  if(!request.headers.get('content-type')?.includes('application/json'))return problem('content_type',415);
  let input;try {const body=await request.text();if(body.length>32000)return problem('payload_too_large',413);input=JSON.parse(body)}catch{return problem('invalid_json',400)}
  if(!input||typeof input!=='object'||Array.isArray(input))return problem('invalid_json',400);
  const action=input.action;
  if(action==='public_content'){
    if(process.env.SUITE_PUBLIC_CONTENT!=='true'||!suiteConfigured())return json({success:true,projects:[],reviews:[]});
    if(publicCache?.expires>Date.now())return json({success:true,...publicCache.data});
    const r=await callScript('public');if(!r.success)return resultResponse(r);const data=publicContent(r);publicCache={data,expires:Date.now()+120000};return json({success:true,...data});
  }
  if(action==='portal'){
    if(typeof input.key!=='string'||!hex64.test(input.key))return problem('invalid_key',404);
    if(!suiteConfigured())return problem('storage_not_configured',503);
    const r=await callScript('portal',{keyHash:digest(input.key.toLowerCase())});return r.success===true&&r.project?json({success:true,project:publicProject(r.project)}):resultResponse(r);
  }
  if(action==='login'){
    if(!keyConfigured()||!suiteConfigured())return problem('admin_setup_required',503);
    if(typeof input.key!=='string'||!hex64.test(input.key)||!equal(digest(input.key.toLowerCase()),process.env.ADMIN_KEY_SHA256.toLowerCase()))return problem('invalid_key',401);
    return json({success:true},200,{'set-cookie':sessionCookie()});
  }
  if(action==='logout')return json({success:true},200,{'set-cookie':clearCookie});
  if(!validSession(request))return problem('unauthorized',401);
  if(action==='session')return json({success:true,aiEnabled:process.env.AI_VISUALIZER_ENABLED==='true'&&!!process.env.OPENAI_API_KEY&&!!process.env.AI_IMAGE_MODEL});
  if(action==='list')return resultResponse(await callScript('list'));
  if(action==='lead_status'){
    if(!uuid.test(input.reference||'')||!['New','Contacted','Qualified','Quoted','Won','Lost'].includes(input.status))return problem('validation',422);
    return resultResponse(await callScript('lead_status',{reference:input.reference,status:input.status}));
  }
  if(action==='upsert'){
    if(!modules.includes(input.module))return problem('validation',422);const record=sanitizeRecord(input.module,input.record);if(!record)return problem('validation',422);
    const id=input.id||randomUUID();if(typeof id!=='string'||!uuid.test(id))return problem('validation',422);
    const r=await callScript('upsert',{module:input.module,id,record});if(r.success)publicCache=null;return resultResponse(r);
  }
  if(action==='project_key'){
    if(!uuid.test(input.id||''))return problem('validation',422);
    const key=randomBytes(32).toString('hex');const r=await callScript('project_key',{id:input.id,keyHash:digest(key)});
    return r.success===true?json({success:true,key}):resultResponse(r);
  }
  if(action==='revoke_key'){
    if(!uuid.test(input.id||''))return problem('validation',422);
    return resultResponse(await callScript('project_key',{id:input.id,keyHash:''}));
  }
  return problem('unknown_action',400);
}};
