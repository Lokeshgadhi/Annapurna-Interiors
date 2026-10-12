import leadApi from '../../api/leads.mjs';

function toRequest(event) {
  const host = event.headers?.host || event.headers?.Host || 'localhost';
  const protocol = event.headers?.['x-forwarded-proto'] || 'https';
  const url = event.rawUrl || `${protocol}://${host}${event.path || '/api/leads'}`;
  const method = event.httpMethod || 'GET';
  const init = { method, headers: event.headers || {} };

  if (method !== 'GET' && method !== 'HEAD' && event.body) {
    init.body = event.isBase64Encoded
      ? Buffer.from(event.body, 'base64')
      : event.body;
  }

  return new Request(url, init);
}

export async function handler(event) {
  const response = await leadApi.fetch(toRequest(event));
  const headers = {};
  response.headers.forEach((value, key) => {
    headers[key] = value;
  });

  return {
    statusCode: response.status,
    headers,
    body: await response.text()
  };
}
