// Finite, offline model of the admission contract. No I/O or worker launcher.
import assert from 'node:assert/strict';
import { test } from 'node:test';

function* interleavings(a, b, prefix = '') {
  if (!a && !b) yield prefix;
  if (a) yield* interleavings(a - 1, b, prefix + 'A');
  if (b) yield* interleavings(a, b - 1, prefix + 'B');
}

// The negative control changes only which revision the write compares.
// With a shared fence one write is enough to decide which pass may launch. With
// a guard on each row, both passes claim the last slot and both launch.
function race(order, shared) {
  const claims = new Map();
  const attempts = { A: { step: 0 }, B: { step: 0 } };
  const calls = new Set();
  let fence = 0;
  let peak = 0;
  const total = () => 5 + claims.size;
  const version = name => shared ? fence : claims.get(name);
  for (const name of order) {
    const actor = attempts[name];
    if (actor.stopped) continue;
    switch (actor.step++) {
      case 0: // Read room and guard together.
        actor.observed = version(name);
        actor.stopped = total() >= 6;
        break;
      case 1: // Compare and claim in one write; conflicting passes must reconcile.
        if (actor.observed !== version(name)) {
          actor.stopped = true;
          break;
        }
        claims.set(name, 'launching');
        fence++;
        peak = Math.max(peak, total());
        break;
      case 2: // Only the pass whose write landed may launch.
        assert.equal(claims.get(name), 'launching');
        assert.equal(calls.has(name), false);
        calls.add(name);
        break;
    }
  }
  return { peak, admissions: calls.size };
}

test('all last-slot races preserve room and progress with one guarded write', () => {
  const orders = [...interleavings(3, 3)];
  assert.equal(orders.length, 20);
  for (const order of orders) {
    assert.deepEqual(race(order, true), { peak: 6, admissions: 1 }, order);
  }
  const unsafe = orders.map(order => race(order, false));
  assert.ok(unsafe.some(r => r.peak === 7 && r.admissions === 2));
});

test('returning to the same count does not restore stale write authority', () => {
  const original = { occupied: 5, pending: 0, fence: 1 };
  const reserved = { ...original, pending: 1, fence: original.fence + 1 };
  const released = { ...reserved, pending: 0, fence: reserved.fence + 1 };
  const key = ({ occupied, pending, fence }) => JSON.stringify([occupied, pending, fence]);
  assert.notEqual(key(original), key(released));
  const countOnly = ({ occupied, pending }) => JSON.stringify([occupied, pending]);
  assert.equal(countOnly(original), countOnly(released));
});

// How the ledger counts room. The gate's claims are the count; limits that
// apply to a project or model count only the claims they match.
const CAP = 6;
const HOUR = 60;
// A refusal that names one project, model or tool limits only that. One with no
// claims left still allows a single try in each pass.
function room(claims, { candidate = {}, limits = [], seen = null, now = 0 } = {}) {
  const current = seen && now - seen.at < HOUR ? Math.max(1, seen.claims) : CAP;
  const cap = seen?.match ? CAP : Math.min(CAP, current);
  const matches = (match, x) => Object.entries(match).every(([k, v]) => x[k] === v);
  const applicable = [...limits, ...(seen?.match ? [{ match: seen.match, limit: current }] : [])]
    .filter(l => matches(l.match, candidate));
  return Math.max(0, Math.min(cap - claims.length,
    ...applicable.map(l => l.limit - claims.filter(c => matches(l.match, c)).length)));
}
const claims = (n, props = {}) => Array.from({ length: n }, () => ({ state: 'admitted', ...props }));

test('a claim with an unknown outcome takes its own slot and stops nothing else', () => {
  assert.equal(room([...claims(1), ...claims(2, { state: 'launching' })]), 3);
  assert.equal(room(claims(6, { state: 'launching' })), 0);
});

test('no published limit means use the cap', () => {
  assert.equal(room([]), CAP);
  assert.equal(room(claims(2), { candidate: { project: 'blue' } }), 4);
});

test('a limit counts and constrains only the claims and work it applies to', () => {
  const limits = [{ match: { project: 'blue' }, limit: 2 }];
  assert.equal(room(claims(5, { project: 'red' }), { candidate: { project: 'blue' }, limits }), 1);
  const full = claims(2, { project: 'blue' });
  assert.equal(room(full, { candidate: { project: 'blue' }, limits }), 0);
  assert.equal(room(full, { candidate: { project: 'red' }, limits }), 4);
  const zero = [{ match: { model: 'm' }, limit: 0 }];
  assert.equal(room([], { candidate: { model: 'm' }, limits: zero }), 0);
  assert.equal(room([], { candidate: { model: 'n' }, limits: zero }), 6);
});

test('a capacity refusal caps launches at the claims left, for one hour', () => {
  const seen = { claims: 4, at: 0 };
  assert.equal(room(claims(4), { seen, now: 1 }), 0);
  assert.equal(room(claims(3), { seen, now: 10 }), 1);
  assert.equal(room(claims(4), { seen, now: 60 }), 2);
});

test('a refusal for one project leaves the others their slots', () => {
  const seen = { claims: 2, at: 0, match: { project: 'blue' } };
  const busy = claims(2, { project: 'blue' });
  assert.equal(room(busy, { candidate: { project: 'blue' }, seen, now: 1 }), 0);
  assert.equal(room(busy, { candidate: { project: 'green' }, seen, now: 1 }), 4);
});

test('a refusal with no claims left does not stop all launches for an hour', () => {
  assert.equal(room([], { seen: { claims: 0, at: 0 }, now: 1 }), 1);
});
