import { createHash, randomUUID } from 'node:crypto';

const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type':'application/json; charset=utf-8', 'cache-control':'no-store', ...headers } });
const clean = (value, max) => String(value ?? '').trim().replace(/[\u0000-\u001f\u007f]/g, '').slice(0, max);
const projects = new Set(['Complete home interiors','Modular kitchen','Wardrobes','TV unit','Dining area','Other interior work']);

export function validateLead(input) {
  const lead = { name:clean(input.name,100), email:clean(input.email,254).toLowerCase(), phone:clean(input.phone,20), project:clean(input.project,80), message:clean(input.message,1500), source_page:clean(input.source_page,200), website:clean(input.website,200), consent:input.consent === true, idempotency_key:clean(input.idempotency_key,80) };
  const errors = {};
  if (lead.name.length < 2) errors.name = 'Enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(lead.email)) errors.email = 'Enter a valid email address.';
  const phoneDigits = lead.phone.replace(/\D/g, '');
  if (!/^(?:91)?[6-9]\d{9}$/.test(phoneDigits)) errors.phone = 'Enter a valid Indian mobile number.';
  if (!projects.has(lead.project)) errors.project = 'Choose a valid project type.';
  if (!lead.consent) errors.consent = 'Please agree to be contacted about this inquiry.';
  if (!/^[a-zA-Z0-9-]{16,80}$/.test(lead.idempotency_key)) errors.form = 'Refresh the page and try again.';
  return { lead, errors };
}

function allowedOrigin(request) {
  const origin = request.headers.get('origin'); if (!origin) return true;
  const configured = (process.env.ALLOWED_ORIGINS || '').split(',').map(value => value.trim()).filter(Boolean);
  return origin === new URL(request.url).origin || configured.includes(origin);
}

export default {
  async fetch(request) {
    if (request.method !== 'POST') return json({ success:false, error:'method_not_allowed' }, 405, { allow:'POST' });
    if (!allowedOrigin(request)) return json({ success:false, error:'origin_not_allowed' }, 403);
    if (!request.headers.get('content-type')?.includes('application/json')) return json({ success:false, error:'content_type' }, 415);
    if (Number(request.headers.get('content-length') || 0) > 10_000) return json({ success:false, error:'payload_too_large' }, 413);
    let input; try { input = await request.json(); } catch { return json({ success:false, error:'invalid_json' }, 400); }
    const { lead, errors } = validateLead(input);
    if (lead.website) return json({ success:true, reference:randomUUID(), confirmationEmailSent:true });
    if (Object.keys(errors).length) return json({ success:false, error:'validation', fields:errors }, 422);
    const secret = process.env.APPS_SCRIPT_SHARED_SECRET;
    const scriptUrl = process.env.GOOGLE_APPS_SCRIPT_URL;
    if (!secret || !scriptUrl) return json({ success:false, error:'backend_not_configured' }, 503);
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    const ipHash = createHash('sha256').update(`${process.env.IP_HASH_SALT || 'configure-this'}:${ip}`).digest('hex');
    const payload = { ...lead, secret, ip_hash:ipHash, user_agent:clean(request.headers.get('user-agent'),300), submitted_at:new Date().toISOString() };
    let response;
    try { response = await fetch(scriptUrl, { method:'POST', headers:{ 'content-type':'text/plain;charset=utf-8' }, body:JSON.stringify(payload), redirect:'follow' }); }
    catch { return json({ success:false, error:'backend_unavailable' }, 503); }
    if (!response.ok) return json({ success:false, error:'backend_unavailable' }, 503);
    let result; try { result = await response.json(); } catch { return json({ success:false, error:'invalid_backend_response' }, 502); }
    if (result.success !== true || !result.reference) return json({ success:false, error:result.error || 'storage_not_confirmed' }, 502);
    return json({ success:true, reference:String(result.reference), confirmationEmailSent:result.confirmationEmailSent === true, ownerNotificationSent:result.ownerNotificationSent === true }, result.confirmationEmailSent ? 201 : 202);
  }
};
