import crypto from 'crypto';
import type { EphemeralCategory, EphemeralEntrySummary } from '../src/types/store.ts';

interface InternalEphemeralEntry {
  id: string;
  category: EphemeralCategory;
  label: string;
  payload: string;
  created_at: number;
  expires_at: number;
}

const TTL_MS = 60_000;
const ramStore = new Map<string, InternalEphemeralEntry>();
let totalShreddedCount = 0;

function sweepExpired(): number {
  const now = Date.now();
  let removed = 0;
  for (const [id, entry] of ramStore.entries()) {
    if (entry.expires_at <= now) {
      // Overwrite payload reference before deletion (volatile RAM hygiene)
      entry.payload = '';
      ramStore.delete(id);
      totalShreddedCount += 1;
      removed += 1;
    }
  }
  return removed;
}

// Strict 1-second sweep guarantees TTL=60s deletion in volatile RAM only (never touches disk).
const sweepTimer = setInterval(sweepExpired, 1000);
if (typeof sweepTimer.unref === 'function') {
  sweepTimer.unref();
}

export function putEphemeral(
  category: EphemeralCategory,
  label: string,
  payload: string,
  ttlMs: number = TTL_MS
): EphemeralEntrySummary {
  sweepExpired();
  const now = Date.now();
  const id = `ram_${crypto.randomBytes(6).toString('hex')}`;
  const entry: InternalEphemeralEntry = {
    id,
    category,
    label: label.slice(0, 120),
    payload,
    created_at: now,
    expires_at: now + ttlMs,
  };
  ramStore.set(id, entry);
  return {
    id: entry.id,
    category: entry.category,
    label: entry.label,
    created_at: entry.created_at,
    expires_at: entry.expires_at,
    remaining_sec: Math.max(0, Math.ceil((entry.expires_at - now) / 1000)),
  };
}

export function readEphemeralPayload(id: string): string | null {
  sweepExpired();
  const entry = ramStore.get(id);
  if (!entry) return null;
  return entry.payload;
}

export function shredEphemeralById(id: string): boolean {
  const entry = ramStore.get(id);
  if (!entry) return false;
  entry.payload = '';
  ramStore.delete(id);
  totalShreddedCount += 1;
  return true;
}

export function shredAllEphemeral(): number {
  let count = 0;
  for (const [id, entry] of ramStore.entries()) {
    entry.payload = '';
    ramStore.delete(id);
    totalShreddedCount += 1;
    count += 1;
  }
  return count;
}

export function listEphemeralSummaries(): {
  entries: EphemeralEntrySummary[];
  shredded_count: number;
} {
  sweepExpired();
  const now = Date.now();
  const entries = Array.from(ramStore.values())
    .sort((a, b) => b.created_at - a.created_at)
    .map((entry) => ({
      id: entry.id,
      category: entry.category,
      label: entry.label,
      created_at: entry.created_at,
      expires_at: entry.expires_at,
      remaining_sec: Math.max(0, Math.ceil((entry.expires_at - now) / 1000)),
    }));
  return { entries, shredded_count: totalShreddedCount };
}
