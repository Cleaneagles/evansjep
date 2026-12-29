// Server-side decision journal. The adapter has only read and create operations.
import { createHash } from "node:crypto";
import { approvalView, decide, initialEnquiries, operations, seats, type Decision, type Enquiry, type Seat } from "./commercial-approvals.ts";

import type { commercialJournalConfig } from "./commercial-access.ts";
export type JournalConfig = NonNullable<ReturnType<typeof commercialJournalConfig>>;
export type JournalRow = { id: string; stream: string; sequence: number; payload: string };
export type JournalStore = {
  read(stream: string): Promise<JournalRow[]>;
  append(row: JournalRow): Promise<boolean>;
};
type JournalEvent = {
  protocol: 1; binding: string; prior: string | null;
  actor: string | null; seat: Seat | null; operation: Decision["operation"] | null;
  at: number; snapshot: Enquiry;
};
const maxRows = 64;
const maxBytes = 65536;
const hash = (value: string) => createHash("sha256").update(value).digest("hex");
const encode = (value: unknown) => JSON.stringify(value);
const streamId = (config: JournalConfig, id: string) => hash(encode(["ej-commercial-v1", config.dataset, id]));
const bindingId = (config: JournalConfig) => hash(encode([
  "ej-organization-bindings-v1", config.organizations,
  [...config.assignments].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0),
]));
const rowId = (stream: string, sequence: number) => hash(encode([stream, sequence])).slice(0, 36);
function fail(): never { throw new Error("Commercial journal integrity failure"); }

function eventRow(config: JournalConfig, event: JournalEvent): JournalRow {
  const stream = streamId(config, event.snapshot.id);
  const sequence = event.snapshot.version;
  const payload = encode(event);
  if (Buffer.byteLength(payload) > maxBytes) fail();
  return { id: rowId(stream, sequence), stream, sequence, payload };
}
function genesis(config: JournalConfig, item: Enquiry): JournalRow {
  return eventRow(config, {
    protocol: 1, binding: bindingId(config), prior: null,
    actor: null, seat: null, operation: null, at: 0, snapshot: item,
  });
}
function restore(config: JournalConfig, item: Enquiry, rows: JournalRow[]) {
  const stream = streamId(config, item.id);
  const first = genesis(config, item);
  if (!rows.length || rows.length > maxRows || rows[0].id !== first.id || rows[0].stream !== stream ||
      rows[0].sequence !== 1 || rows[0].payload !== first.payload) fail();
  let record = item;
  let previous = rows[0];
  for (const row of rows.slice(1)) {
    if (row.stream !== stream || row.sequence !== previous.sequence + 1 ||
        row.id !== rowId(stream, row.sequence) || Buffer.byteLength(row.payload) > maxBytes) fail();
    const event = JSON.parse(row.payload) as JournalEvent;
    if (event?.protocol !== 1 || event.binding !== bindingId(config) ||
        event.prior !== hash(previous.payload) || !event.actor || !event.seat || !event.operation ||
        config.assignments.get(event.actor) !== event.seat ||
        !Object.hasOwn(seats, event.seat) || !Object.hasOwn(operations, event.operation) ||
        !Number.isSafeInteger(event.at) || event.at < (record.events.at(-1)?.at ?? 0)) fail();
    const result = decide([record], event.seat, { id: record.id, operation: event.operation, version: record.version }, event.at);
    if (!result.ok) return fail();
    const expected = eventRow(config, {
      protocol: 1, binding: bindingId(config), prior: hash(previous.payload),
      actor: event.actor, seat: event.seat, operation: event.operation, at: event.at,
      snapshot: result.records[0],
    });
    if (expected.payload !== row.payload) fail();
    record = result.records[0];
    previous = row;
  }
  return { record, previous };
}
function allowedFixtures(seat: Seat) {
  return initialEnquiries().filter((item) => seat === "operator" || seat === "founder" || item.owner === seat);
}
function valid(input: unknown): input is Decision {
  if (!input || typeof input !== "object" || Array.isArray(input)) return false;
  const d = input as Record<string, unknown>;
  return Object.keys(d).length === 3 && ["id", "version", "operation"].every(key => Object.hasOwn(d, key)) &&
    typeof d.id === "string" && typeof d.operation === "string" && Object.hasOwn(operations, d.operation) &&
    Number.isSafeInteger(d.version) && Number(d.version) > 0;
}

// Explicit acceptance seeding only. A request must never create missing genesis rows.
export async function seedCommercialJournal(store: JournalStore, config: JournalConfig) {
  for (const item of initialEnquiries()) {
    const stream = streamId(config, item.id);
    const rows = await store.read(stream);
    if (rows.length === 0) await store.append(genesis(config, item));
    restore(config, item, await store.read(stream));
  }
}
export async function readCommercialJournal(store: JournalStore, config: JournalConfig, actor: string, now: number) {
  const seat = config.assignments.get(actor);
  if (!seat) return null;
  const records = await Promise.all(allowedFixtures(seat).map(async (item) =>
    restore(config, item, await store.read(streamId(config, item.id))).record));
  return { seat, enquiries: approvalView(records, seat, now) };
}
export async function writeCommercialJournal(store: JournalStore, config: JournalConfig, actor: string, input: unknown,
  clock = Date.now, recheck?: () => Promise<boolean>) {
  const seat = config.assignments.get(actor);
  if (!seat) return { ok: false, status: 403 } as const;
  if (!valid(input)) return { ok: false, status: 400 } as const;
  const fixture = allowedFixtures(seat).find(item => item.id === input.id);
  if (!fixture) return { ok: false, status: 403 } as const;
  const { record, previous } = restore(config, fixture, await store.read(streamId(config, fixture.id)));
  // Refresh the authenticated identity after I/O, immediately before making the decision.
  if (recheck && !(await recheck())) return { ok: false, status: 403 } as const;
  const now = clock();
  if (now < (record.events.at(-1)?.at ?? 0)) fail();
  const result = decide([record], seat, input, now);
  if (!result.ok) return result;
  if (result.records[0].version > maxRows) return { ok: false, status: 409 } as const;
  // The deterministic row ID reserves one and only one event for the next version.
  const inserted = await store.append(eventRow(config, {
    protocol: 1, binding: bindingId(config), prior: hash(previous.payload),
    actor, seat, operation: input.operation, at: now, snapshot: result.records[0],
  }));
  return inserted ? { ok: true } as const : { ok: false, status: 409 } as const;
}

// Compare against an independently retained checkpoint before issuing its successor.
// Private review tooling only. No snapshot data or account identifiers leave the journal.
export async function checkpointCommercialJournal(store: Pick<JournalStore, "read">, config: JournalConfig, prior?: unknown) {
  const fixtures = initialEnquiries();
  if (prior !== undefined && (!Array.isArray(prior) || prior.length !== fixtures.length)) fail();
  const result = [];
  for (const [index, item] of fixtures.entries()) {
    const stream = streamId(config, item.id);
    const rows = await store.read(stream);
    const { previous } = restore(config, item, rows);
    if (Array.isArray(prior)) {
      const old = prior[index];
      if (old?.stream !== stream || !Number.isSafeInteger(old.sequence) ||
          old.sequence < 1 || old.sequence > rows.length || old.digest !== hash(rows[old.sequence - 1].payload)) fail();
    }
    result.push({ stream, sequence: previous.sequence, digest: hash(previous.payload) });
  }
  return result;
}
