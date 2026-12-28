const SHEET_NAME = 'Website Leads';
const OWNER_EMAIL = 'lokeshgadhi4@gmail.com';

function doPost(event) {
  const lock = LockService.getScriptLock();
  try {
    const data = JSON.parse(event.postData.contents || '{}');
    if (typeof data.action === 'string' && data.action.indexOf('suite_') === 0) return suiteDispatch(data);
    const expectedSecret = PropertiesService.getScriptProperties().getProperty('SHARED_SECRET');
    if (!expectedSecret || data.secret !== expectedSecret) return output({ success:false, error:'unauthorized' });
    if (!data.idempotency_key || !data.email || !data.name || !data.phone || !data.project || data.consent !== true) return output({ success:false, error:'validation' });
    lock.waitLock(10000);
    const sheet = getLeadSheet();
    const existing = sheet.getRange(2, 1, Math.max(sheet.getLastRow() - 1, 1), 1).getDisplayValues().flat().indexOf(data.idempotency_key);
    if (existing >= 0) return output({ success:true, reference:data.idempotency_key, confirmationEmailSent:true, ownerNotificationSent:true, duplicate:true });
    if (recentLeadCount(sheet, data.ip_hash) >= 5) return output({ success:false, error:'rate_limited' });
    const reference = Utilities.getUuid();
    sheet.appendRow([data.idempotency_key, reference, new Date(), sheetSafe(data.name,100), sheetSafe(data.email,254), sheetSafe(data.phone,20), sheetSafe(data.project,80), sheetSafe(data.message,1500), sheetSafe(data.source_page,200), safe(data.ip_hash,64), sheetSafe(data.user_agent,300), 'New', 'Pending']);
    SpreadsheetApp.flush();
    let customerSent = false; let ownerSent = false;
    try { MailApp.sendEmail({ to:data.email, name:'Annapurna Interiors', replyTo:OWNER_EMAIL, subject:'We received your Annapurna Interiors inquiry', htmlBody:customerEmail(data.name, data.project, reference), body:`Thank you, ${data.name}. We received your ${data.project} inquiry. Reference: ${reference}. Annapurna Interiors, Hyderabad, +91 9059072432.` }); customerSent = true; } catch (error) { console.error(error); }
    try { MailApp.sendEmail({ to:OWNER_EMAIL, name:'Annapurna Interiors Website', replyTo:data.email, subject:`New website lead: ${safe(data.project,80)}`, htmlBody:ownerEmail(data, reference), body:`New lead: ${data.name}, ${data.email}, ${data.phone}, ${data.project}. Reference: ${reference}.` }); ownerSent = true; } catch (error) { console.error(error); }
    sheet.getRange(sheet.getLastRow(), 13).setValue(customerSent && ownerSent ? 'Sent' : 'Partial');
    return output({ success:true, reference, confirmationEmailSent:customerSent, ownerNotificationSent:ownerSent });
  } catch (error) { console.error(error); return output({ success:false, error:'server_error' }); }
  finally { try { lock.releaseLock(); } catch (_) {} }
}

function getLeadSheet() {
  const spreadsheetId = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  if (!spreadsheetId) throw new Error('SPREADSHEET_ID is not configured');
  const book = SpreadsheetApp.openById(spreadsheetId);
  let sheet = book.getSheetByName(SHEET_NAME);
  if (!sheet) { sheet = book.insertSheet(SHEET_NAME); sheet.appendRow(['Idempotency Key','Reference','Submitted At','Name','Email','Phone','Project','Message','Source Page','IP Hash','User Agent','Status','Email Status']); sheet.setFrozenRows(1); }
  return sheet;
}

function recentLeadCount(sheet, ipHash) {
  if (!ipHash || sheet.getLastRow() < 2) return 0;
  const earliest = Date.now() - 15 * 60 * 1000;
  return sheet.getRange(2, 1, sheet.getLastRow() - 1, 13).getValues().filter(row => row[9] === ipHash && new Date(row[2]).getTime() >= earliest).length;
}
function safe(value, max) { return String(value || '').trim().replace(/[\u0000-\u001f\u007f]/g,'').slice(0,max); }
function sheetSafe(value, max) { const cleaned = safe(value,max); return /^[=+\-@]/.test(cleaned) ? "'" + cleaned : cleaned; }
function esc(value) { return safe(value,2000).replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character])); }
function customerEmail(name, project, reference) { return `<div style="font-family:Arial,sans-serif;line-height:1.6;color:#222"><h1 style="color:#9a7517">Thank you, ${esc(name)}</h1><p>We received your inquiry about <strong>${esc(project)}</strong>.</p><p>Our team will review your requirements and contact you using the details provided.</p><p>Reference: <strong>${esc(reference)}</strong></p><p>Annapurna Interiors<br>Hyderabad<br>+91 9059072432</p></div>`; }
function ownerEmail(data, reference) { return `<div style="font-family:Arial,sans-serif;line-height:1.6"><h1>New website inquiry</h1><p><strong>Name:</strong> ${esc(data.name)}</p><p><strong>Email:</strong> ${esc(data.email)}</p><p><strong>Phone:</strong> ${esc(data.phone)}</p><p><strong>Project:</strong> ${esc(data.project)}</p><p><strong>Message:</strong> ${esc(data.message || 'Not provided')}</p><p><strong>Source:</strong> ${esc(data.source_page || 'Website')}</p><p><strong>Reference:</strong> ${esc(reference)}</p></div>`; }
function output(value) { return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON); }
