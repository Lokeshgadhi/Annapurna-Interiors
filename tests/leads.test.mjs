import test from 'node:test';
import assert from 'node:assert/strict';
import handler, { validateLead } from '../api/leads.mjs';
import { handler as netlifyHandler } from '../netlify/functions/leads.mjs';
const valid = { name:'Test User', email:'test@example.com', phone:'+91 9000000000', project:'Modular kitchen', message:'Testing', source_page:'/', website:'', consent:true, idempotency_key:'12345678-1234-1234-1234-123456789012' };
test('validates required fields', () => assert.deepEqual(Object.keys(validateLead({}).errors).sort(), ['consent','email','form','name','phone','project']));
test('accepts valid lead', () => assert.deepEqual(validateLead(valid).errors, {}));
test('rejects a non-Indian or malformed phone number', () => assert.equal(validateLead({ ...valid, phone:'+1 555 123 4567' }).errors.phone, 'Enter a valid Indian mobile number.'));
test('returns verified Apps Script success', async () => {
  process.env.APPS_SCRIPT_SHARED_SECRET='test-secret'; process.env.GOOGLE_APPS_SCRIPT_URL='https://script.google.com/macros/s/test-deployment/exec'; process.env.IP_HASH_SALT='test-salt'; const original=globalThis.fetch;
  globalThis.fetch=async()=>new Response(JSON.stringify({success:true,reference:'sheet-ref',confirmationEmailSent:true,ownerNotificationSent:true}),{status:200,headers:{'content-type':'application/json'}});
  try { const response=await handler.fetch(new Request('https://example.com/api/leads',{method:'POST',headers:{'content-type':'application/json',origin:'https://example.com'},body:JSON.stringify(valid)})); const body=await response.json(); assert.equal(response.status,201); assert.equal(body.reference,'sheet-ref'); } finally { globalThis.fetch=original; }
});
test('rejects invalid submission before storage', async () => { const response=await handler.fetch(new Request('https://example.com/api/leads',{method:'POST',headers:{'content-type':'application/json',origin:'https://example.com'},body:'{}'})); assert.equal(response.status,422); });
test('Netlify wrapper preserves the lead API response', async () => {
  const response = await netlifyHandler({
    httpMethod:'POST',
    rawUrl:'https://example.com/api/leads',
    headers:{ 'content-type':'application/json', origin:'https://example.com' },
    body:'{}',
    isBase64Encoded:false
  });
  assert.equal(response.statusCode, 422);
  assert.equal(JSON.parse(response.body).error, 'validation');
});
