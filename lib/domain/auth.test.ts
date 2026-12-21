import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSessionCookieHeader,
  hashPasscode,
  signSessionToken,
  verifyCsrfOrigin,
  verifyPasscode,
  verifySessionToken,
  verifyTimingSafeString,
} from './auth';

const PAYLOAD = {
  sub: 'user_test',
  role: 'platform_admin' as const,
  actorLabel: 'Test Administrator',
  institutionId: null,
};

test('a signed session token round-trips its payload', () => {
  const token = signSessionToken(PAYLOAD);
  const parsed = verifySessionToken(token);
  assert.ok(parsed);
  assert.equal(parsed.sub, PAYLOAD.sub);
  assert.equal(parsed.role, PAYLOAD.role);
  assert.equal(parsed.institutionId, null);
  assert.ok(parsed.exp > Math.floor(Date.now() / 1000));
});

test('tampered payloads, tampered signatures, and expired tokens are rejected', () => {
  const token = signSessionToken(PAYLOAD);
  const [body, sig] = token.split('.');

  const forgedBody = Buffer.from(
    JSON.stringify({ ...PAYLOAD, role: 'platform_admin', sub: 'attacker' }),
    'utf8'
  ).toString('base64url');
  assert.equal(verifySessionToken(`${forgedBody}.${sig}`), null);
  assert.equal(verifySessionToken(`${body}.${sig.slice(0, -2)}00`), null);
  assert.equal(verifySessionToken('not-a-token'), null);
  assert.equal(verifySessionToken(null), null);

  const expired = signSessionToken(PAYLOAD, -10);
  assert.equal(verifySessionToken(expired), null);
});

test('passcodes verify only against their own scrypt hash', () => {
  const stored = hashPasscode('correct horse battery staple');
  assert.equal(verifyPasscode('correct horse battery staple', stored), true);
  assert.equal(verifyPasscode('wrong passcode', stored), false);
  assert.equal(verifyPasscode('anything', 'malformed'), false);
  assert.equal(verifyTimingSafeString('abc', 'abc'), true);
  assert.equal(verifyTimingSafeString('abc', 'abd'), false);
  assert.equal(verifyTimingSafeString('abc', 'abcd'), false);
});

test('CSRF origin checks allow same-origin, header-marked, and safe requests', () => {
  const post = (headers: Record<string, string>) =>
    new Request('https://kallisto.example/api/procurement/rfq', {
      method: 'POST',
      headers,
    });

  assert.equal(verifyCsrfOrigin(post({ origin: 'https://kallisto.example', host: 'kallisto.example' })), true);
  assert.equal(verifyCsrfOrigin(post({ origin: 'https://evil.example', host: 'kallisto.example' })), false);
  assert.equal(verifyCsrfOrigin(post({ 'x-requested-with': 'KallistoMolecular' })), true);
  assert.equal(verifyCsrfOrigin(post({})), false);

  const get = new Request('https://kallisto.example/api/compounds');
  assert.equal(verifyCsrfOrigin(get), true);
});

test('session cookies are HttpOnly, Secure, and scoped to the site', () => {
  const header = buildSessionCookieHeader('token.value', 60);
  assert.match(header, /^kallisto_session=token\.value;/);
  assert.match(header, /HttpOnly/);
  assert.match(header, /Secure/);
  assert.match(header, /SameSite=None/);
  assert.match(header, /Max-Age=60/);
});
