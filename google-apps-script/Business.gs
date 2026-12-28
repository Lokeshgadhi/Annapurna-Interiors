/* Owner-only business storage. Separate web-app secret, never sent to browsers. */
const SUITE_RECORDS_SHEET = 'Business Records';
const SUITE_MODULES = ['customers','quotes','projects','payments','expenses','materials','reviews','portfolio'];
function suiteSheet(){
 const id=PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
 if(!id)throw new Error('SPREADSHEET_ID is not configured');
 const book=SpreadsheetApp.openById(id);
 let sh=book.getSheetByName(SUITE_RECORDS_SHEET);
 if(!sh){sh=book.insertSheet(SUITE_RECORDS_SHEET);sh.appendRow(['Module','ID','Record JSON','Updated at','Portal key hash']);sh.setFrozenRows(1);}
 return sh;
}
function suiteRows(sh){
 if(sh.getLastRow()<2)return [];
 return sh.getRange(2,1,sh.getLastRow()-1,5).getValues().map((row,index)=>{
  let record;try{record=JSON.parse(row[2])}catch(_){record={}}
  return {row:index+2,module:row[0],id:row[1],record:record,updated:String(row[3]),keyHash:String(row[4]||'')};
 });
}
function suiteLeadRows(){
 const sh=getLeadSheet(),last=sh.getLastRow();if(last<2)return [];
 const start=Math.max(2,last-499);
 return sh.getRange(start,1,last-start+1,13).getDisplayValues().reverse().map(r=>({reference:r[1],submitted:r[2],name:r[3],email:r[4],phone:r[5],project:r[6],message:r[7],source:r[8],status:r[11]}));
}
function suiteDispatch(data){
 const expected=PropertiesService.getScriptProperties().getProperty('SUITE_SHARED_SECRET');
 if(!expected||expected.length<32||data.secret!==expected)return output({success:false,error:'unauthorized'});
 const lock=LockService.getScriptLock();
 try{
 lock.waitLock(10000);
 const sh=suiteSheet(),rows=suiteRows(sh);
 if(data.action==='suite_list'){
  const records={};SUITE_MODULES.forEach(m=>{records[m]=rows.filter(r=>r.module===m).slice(-500).reverse().map(r=>({id:r.id,updated:r.updated,...r.record,trackingEnabled:!!r.keyHash}))});
  return output({success:true,leads:suiteLeadRows(),records});
 }
 if(data.action==='suite_public'){
  const pick=(record,keys)=>Object.fromEntries(keys.map(key=>[key,record[key]]));
  const reviews=rows.filter(r=>r.module==='reviews'&&r.record.approved===true).slice(-100).map(r=>pick(r.record,['name','quote','project','location','rating','approved']));
  const projects=rows.filter(r=>r.module==='portfolio'&&r.record.approved===true).slice(-100).map(r=>pick(r.record,['title','category','location','scope','image','description','materials','duration','approved']));
  return output({success:true,reviews,projects});
 }
 if(data.action==='suite_portal'){
  if(!/^[a-f0-9]{64}$/.test(data.keyHash||''))return output({success:false,error:'invalid_key'});
  const r=rows.find(x=>x.module==='projects'&&x.keyHash===data.keyHash);
  if(!r)return output({success:false,error:'invalid_key'});
  const project={};['title','status','progress','nextMilestone','update','targetDate','amount','paid'].forEach(k=>project[k]=r.record[k]);
  return output({success:true,project});
 }
 if(data.action==='suite_upsert'){
  if(SUITE_MODULES.indexOf(data.module)<0||!/^[a-f0-9-]{36}$/i.test(data.id||'')||!data.record||typeof data.record!=='object'||Array.isArray(data.record))return output({success:false,error:'validation'});
  const json=JSON.stringify(data.record);if(json.length>12000)return output({success:false,error:'validation'});
  const existing=rows.find(r=>r.id===data.id&&r.module===data.module);
  if(existing) sh.getRange(existing.row,3,1,2).setValues([[json,new Date()]]);
  else sh.appendRow([data.module,data.id,json,new Date(),'']);
  SpreadsheetApp.flush();return output({success:true,id:data.id});
 }
 if(data.action==='suite_project_key'){
  if(data.keyHash!==''&&!/^[a-f0-9]{64}$/.test(data.keyHash||''))return output({success:false,error:'validation'});
  const r=rows.find(x=>x.module==='projects'&&x.id===data.id);if(!r)return output({success:false,error:'not_found'});
  sh.getRange(r.row,5).setValue(data.keyHash);SpreadsheetApp.flush();return output({success:true});
 }
 if(data.action==='suite_lead_status'){
  if(['New','Contacted','Qualified','Quoted','Won','Lost'].indexOf(data.status)<0)return output({success:false,error:'validation'});
  const lead=getLeadSheet();if(lead.getLastRow()<2)return output({success:false,error:'not_found'});
  const refs=lead.getRange(2,2,lead.getLastRow()-1,1).getDisplayValues().flat();const i=refs.indexOf(data.reference);
  if(i<0)return output({success:false,error:'not_found'});
  lead.getRange(i+2,12).setValue(data.status);SpreadsheetApp.flush();return output({success:true});
 }
 return output({success:false,error:'validation'});
 }catch(error){console.error(error);return output({success:false,error:'server_error'})}finally{try{lock.releaseLock()}catch(_){}}
}
