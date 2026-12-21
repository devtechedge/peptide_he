import test from 'node:test';
import assert from 'node:assert/strict';
import { computeAuditHash, createAuditEntry, verifyAuditChain } from './audit';

function entry(id: string, prevHash: string, summary = `Event ${id}`) {
  return createAuditEntry({
    id,
    timestamp: '2026-12-20T04:00:00.000Z',
    actor: 'Test Actor',
    actorRole: 'compliance_reviewer',
    action: 'TEST_ACTION',
    entityType: 'system',
    entityId: 'kallisto-core',
    summary,
    prevHash,
  });
}

test('audit entries hash deterministically over every signed field', () => {
  const first = entry('aud-0001', 'GENESIS');
  const second = entry('aud-0001', 'GENESIS');
  assert.equal(first.hash, second.hash);
  assert.equal(first.hash.length, 64);

  const { hash, ...rest } = first;
  assert.equal(computeAuditHash(rest), hash);
  assert.notEqual(computeAuditHash({ ...rest, summary: 'Altered' }), hash);
});

test('a linked audit chain verifies and rejects a tampered summary', () => {
  const a = entry('aud-0001', 'GENESIS');
  const b = entry('aud-0002', a.hash);
  const c = entry('aud-0003', b.hash);

  assert.deepEqual(verifyAuditChain([a, b, c]), { valid: true, brokenAtIndex: null });

  const tampered = { ...b, summary: 'Rewritten history' };
  assert.deepEqual(verifyAuditChain([a, tampered, c]), { valid: false, brokenAtIndex: 1 });
});

test('a broken prevHash link is detected at the first bad index', () => {
  const a = entry('aud-0001', 'GENESIS');
  const b = entry('aud-0002', 'NOT-THE-PREVIOUS-HASH');
  assert.deepEqual(verifyAuditChain([a, b]), { valid: false, brokenAtIndex: 1 });
});
