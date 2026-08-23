import type { NextRequest } from 'next/server';
import { isAuthorized, unauthorized } from './lib/auth';

export function proxy(request: NextRequest) {
  if (!isAuthorized(request)) return unauthorized();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|og.png).*)'],
};
