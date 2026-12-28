import { configuredHost,sameOrigin,validSession,json,clean } from './suite.mjs';
const fail=(error,status)=>json({success:false,error},status);
export default {async fetch(request){
 if(request.method!=='POST')return fail('method_not_allowed',405);
 if(!configuredHost(request)||!sameOrigin(request)||!validSession(request))return fail('unauthorized',401);
 if(process.env.AI_VISUALIZER_ENABLED!=='true'||!process.env.OPENAI_API_KEY||!process.env.AI_IMAGE_MODEL)return fail('ai_not_configured',503);
 if(!request.headers.get('content-type')?.includes('application/json'))return fail('content_type',415);
 let d;try{const body=await request.text();if(body.length>1550000)return fail('payload_too_large',413);d=JSON.parse(body)}catch{return fail('invalid_json',400)}
 if(!d||d.consent!==true||typeof d.image!=='string'||!/^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(d.image))return fail('validation',422);
 const photo=Buffer.from(d.image.split(',')[1],'base64');if(photo.length>1100000||photo.length<100||photo[0]!==255||photo[1]!==216)return fail('validation',422);
 const form=new FormData();form.set('model',process.env.AI_IMAGE_MODEL);form.set('image',new Blob([photo],{type:'image/jpeg'}),'room.jpg');
 form.set('prompt','Create a photorealistic interior design CONCEPT based on the supplied room photograph. Preserve architectural layout and openings where practical. Do not add people or identifying details. Style and requirements: '+clean(d.brief,800)+'. Concept only, not construction drawings.');
 form.set('n','1');form.set('size','1024x1024');form.set('quality','low');form.set('output_format','jpeg');form.set('output_compression','75');form.set('store','false');
 try{const response=await fetch('https://api.openai.com/v1/images/edits',{method:'POST',headers:{Authorization:'Bearer '+process.env.OPENAI_API_KEY},body:form,signal:AbortSignal.timeout(45000)});if(!response.ok)return fail('generation_unavailable',502);const result=await response.json();const image=result.data?.[0]?.b64_json;if(typeof image!=='string'||image.length>5000000||!(/^[A-Za-z0-9+/=]+$/.test(image)))return fail('generation_unavailable',502);return json({success:true,image:'data:image/jpeg;base64,'+image})}catch{return fail('generation_unavailable',502)}
}};
