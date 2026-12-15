// A DEMO JWT: header.payload.signature, each part base64url. Signed, not encrypted.

const base64url = (text: string) =>
  btoa(text).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

export const DEMO_JWT = [
  base64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' })),
  base64url(JSON.stringify({ sub: 'sasuke', name: 'Sasuke', role: 'genin' })),
  'c2lnbmVkLWJ5LXRoZS1zZXJ2ZXI',
].join('.');

/** Reads the middle part. Anyone with the token can do this: no key needed. */
export function payloadOf(token: string): Record<string, unknown> {
  const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
  return JSON.parse(atob(part)) as Record<string, unknown>;
}

/** Rewrites the payload and keeps the old signature, like an attacker would. */
export function withPayload(token: string, payload: Record<string, unknown>): string {
  const [header, , signature] = token.split('.');
  return [header, base64url(JSON.stringify(payload)), signature].join('.');
}
