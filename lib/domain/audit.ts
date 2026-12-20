import crypto from 'node:crypto';
import type { AuditLogEntry, UserRole } from './types';

export function computeAuditHash(
  entry: Omit<AuditLogEntry, 'hash'>
): string {
  const payload = JSON.stringify({
    id: entry.id,
    timestamp: entry.timestamp,
    actor: entry.actor,
    actorRole: entry.actorRole,
    action: entry.action,
    entityType: entry.entityType,
    entityId: entry.entityId,
    summary: entry.summary,
    prevHash: entry.prevHash,
  });
  return crypto.createHash('sha256').update(payload).digest('hex');
}

export function createAuditEntry(params: {
  id: string;
  actor: string;
  actorRole: UserRole;
  action: string;
  entityType: AuditLogEntry['entityType'];
  entityId: string;
  summary: string;
  prevHash: string;
  timestamp?: string;
}): AuditLogEntry {
  const base: Omit<AuditLogEntry, 'hash'> = {
    id: params.id,
    timestamp: params.timestamp ?? new Date().toISOString(),
    actor: params.actor,
    actorRole: params.actorRole,
    action: params.action,
    entityType: params.entityType,
    entityId: params.entityId,
    summary: params.summary,
    prevHash: params.prevHash,
  };
  return {
    ...base,
    hash: computeAuditHash(base),
  };
}

export function verifyAuditChain(entries: AuditLogEntry[]): {
  valid: boolean;
  brokenAtIndex: number | null;
} {
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    const expectedPrev = i === 0 ? 'GENESIS' : entries[i - 1].hash;
    if (entry.prevHash !== expectedPrev) {
      return { valid: false, brokenAtIndex: i };
    }
    const { hash, ...rest } = entry;
    if (computeAuditHash(rest) !== hash) {
      return { valid: false, brokenAtIndex: i };
    }
  }
  return { valid: true, brokenAtIndex: null };
}
