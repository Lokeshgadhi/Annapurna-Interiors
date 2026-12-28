import suite from '../../api/suite-ai.mjs';
export async function handler(event){
 const method=event.httpMethod||'GET';const url=event.rawUrl||'https://'+(event.headers?.host||'localhost')+(event.path||'/api/suite-ai');
 const init={method,headers:event.headers||{}};
 if(method!=='GET'&&method!=='HEAD'&&event.body)init.body=event.isBase64Encoded?Buffer.from(event.body,'base64'):event.body;
 const response=await suite.fetch(new Request(url,init));return{statusCode:response.status,headers:Object.fromEntries(response.headers),body:await response.text()};
}
