import { timingSafeEqual } from 'node:crypto';

function equal(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function isAuthorized(request: Request) {
  const expectedUser = process.env.CRM_USERNAME;
  const expectedPassword = process.env.CRM_PASSWORD;
  if (!expectedUser || !expectedPassword) return false;

  const header = request.headers.get('authorization');
  if (!header?.startsWith('Basic ')) return false;

  try {
    const decoded = Buffer.from(header.slice(6), 'base64').toString('utf8');
    const separator = decoded.indexOf(':');
    if (separator < 0) return false;
    return equal(decoded.slice(0, separator), expectedUser) &&
      equal(decoded.slice(separator + 1), expectedPassword);
  } catch {
    return false;
  }
}

export function unauthorized() {
  return new Response('Autenticación requerida', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="FerroControl", charset="UTF-8"' },
  });
}
