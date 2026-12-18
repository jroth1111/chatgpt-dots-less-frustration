// Offline model of the ledger's "Claiming a slot" rules. No I/O, no launcher.
// It checks the rules themselves: never too many workers or two writers on one
// destination (safety), and ready work is always reachable (liveness).
import assert from 'node:assert/strict';
import { test } from 'node:test';

const CAP = 2;
// In one set two jobs share a destination. In the other none do, so only the
// count, not a write hold, keeps the third worker from starting too early.
const SHARED = [{ id: 'a', dest: 'D' }, { id: 'b', dest: 'D' }, { id: 'c', dest: 'E' }];
const SEPARATE = [{ id: 'a', dest: 'D' }, { id: 'b', dest: 'E' }, { id: 'c', dest: 'F' }];

const initial = () => ({
  claims: {},   // job -> launching | admitted | missing (once unseen)
  holds: {},    // dest -> job whose write has not been read back
  running: [],  // workers really running, which a pass can only see by roster
  wrote: [],    // jobs whose write really landed
  done: [],     // jobs whose output has been read back
  batch: null,  // claims one pass has written and not yet had an answer for
});
const copy = s => structuredClone(s);
const key = s => JSON.stringify([
  Object.entries(s.claims).sort(), Object.entries(s.holds).sort(),
  [...s.running].sort(), [...s.wrote].sort(), [...s.done].sort(), s.batch]);
const without = (list, x) => list.filter(y => y !== x);

const subsets = list => list.reduce((all, x) => [...all, ...all.map(a => [...a, x])], [[]]);

// Admission rules under test. Both see only what the Dot can see.
// Every claim takes a slot, and so does a worker the roster shows running
// without one, such as a worker released for a missed proof that couldn't be stopped.
const ledgerCount = s => new Set([...Object.keys(s.claims), ...s.running]).size < CAP;
// The same rule when that roster can't be read: only the claims are counted.
const claimsOnly = s => Object.keys(s.claims).length < CAP;
// The previous rule: any claim of unknown outcome makes the total unknown.
const fullCensus = s => ledgerCount(s) &&
  !Object.values(s.claims).some(c => c === 'launching' || c === 'missing');

// Every step a pass, a worker or a fault can take from a state.
function steps(s, { fits, jobs = SHARED, settle = true, holdWrites = true, faults = true, checkBatch = true }) {
  const out = [];
  const add = (name, change) => { const n = copy(s); change(n); out.push([name, n]); };
  const idle = s.batch === null;
  // One guarded write claims any number of steps, up to the free slots, and
  // never two for the same destination.
  const open = jobs.filter(({ id, dest }) => idle && !s.claims[id] && !s.done.includes(id) &&
    !s.running.includes(id) && !(holdWrites && s.holds[dest]));
  for (const batch of subsets(open).filter(b => b.length)) {
    if (checkBatch && new Set(batch.map(j => j.dest)).size < batch.length) continue;
    const n = copy(s);
    const ok = batch.every(({ id, dest }) => {
      if (!fits(n)) return false;
      n.claims[id] = 'launching';
      n.holds[dest] = id;
      return true;
    });
    n.batch = batch.map(j => j.id);
    if (ok) out.push(['claim ' + n.batch.join('+'), n]);
  }
  // The pass ends partway: whatever it hasn't launched stays "launching".
  if (!idle && faults) add('interrupted', n => { n.batch = null; });
  for (const { id, dest } of jobs) {
    const claim = s.claims[id];
    if (s.batch?.includes(id)) {
      const answered = n => { n.batch = without(n.batch, id); if (!n.batch.length) n.batch = null; };
      // Cancelled before the call, or refused: nothing started, so undo it.
      add('undo ' + id, n => { delete n.claims[id]; delete n.holds[dest]; answered(n); });
      add('launched ' + id, n => { n.claims[id] = 'admitted'; n.running.push(id); answered(n); });
      if (faults) {
        add('answer lost, started ' + id, n => { n.running.push(id); answered(n); });
        add('answer lost, not started ' + id, n => { answered(n); });
      }
    }
    if (s.running.includes(id)) {
      add('finish ' + id, n => { n.running = without(n.running, id); n.wrote.push(id); });
      if (faults) add('die ' + id, n => { n.running = without(n.running, id); });
      // Marked blocked for a missed proof while still listed: release the slot, keep the hold.
      if (faults && claim === 'admitted' && idle) {
        add('blocked ' + id, n => { delete n.claims[id]; });
        add('stopped ' + id, n => { delete n.claims[id]; n.running = without(n.running, id); });
      }
    }
    // Settle by the roster of the conversation that launched it.
    if (settle && idle && claim) {
      if (s.running.includes(id)) { if (claim !== 'admitted') add('found ' + id, n => { n.claims[id] = 'admitted'; }); }
      else if (claim !== 'missing') add('unseen ' + id, n => { n.claims[id] = 'missing'; });
      else add('close ' + id, n => { delete n.claims[id]; });
    }
    // Reading the destination ends the hold, and the job if its write landed.
    if (idle && !claim && s.holds[dest] === id && !s.running.includes(id))
      add('read ' + dest, n => { delete n.holds[dest]; if (n.wrote.includes(id)) n.done.push(id); });
  }
  return out;
}

function explore(options) {
  const { jobs = SHARED } = options;
  const destinations = s => s.running.map(id => jobs.find(j => j.id === id).dest);
  const states = new Map([[key(initial()), initial()]]);
  const next = new Map();
  for (const [k, s] of states) {
    if (new Set(s.wrote).size !== s.wrote.length) { next.set(k, []); continue; } // already unsafe
    const moves = steps(s, options).map(([name, n]) => [name, key(n), n]);
    next.set(k, moves);
    for (const [, nk, n] of moves) if (!states.has(nk)) states.set(nk, n);
  }
  // Walk back from the finished states to find everything that can finish.
  const before = new Map();
  for (const [k, moves] of next) for (const [, nk] of moves) before.set(nk, [...(before.get(nk) ?? []), k]);
  const finishing = new Set([...states].filter(([, s]) => s.done.length === jobs.length).map(([k]) => k));
  for (const k of finishing) for (const b of before.get(k) ?? []) finishing.add(b);
  const all = [...states.values()];
  return {
    size: all.length,
    stuck: [...states].filter(([k]) => !finishing.has(k)).map(([, s]) => s),
    overCap: all.filter(s => s.running.length > CAP),
    twoWriters: all.filter(s => new Set(destinations(s)).size < s.running.length),
    repeated: all.filter(s => new Set(s.wrote).size !== s.wrote.length),
  };
}

for (const [name, jobs] of Object.entries({ SHARED, SEPARATE })) {
  test(`the ledger rules are safe and can always finish, whatever answers are lost: ${name}`, () => {
    const r = explore({ fits: ledgerCount, jobs });
    assert.ok(r.size > 100);
    assert.deepEqual(r.overCap, []);
    assert.deepEqual(r.twoWriters, []);
    assert.deepEqual(r.repeated, []);
    assert.deepEqual(r.stuck, []);
  });
}

test('control: an unreadable roster can run over the cap, but never two writers on a destination', () => {
  const r = explore({ fits: claimsOnly, jobs: SEPARATE });
  assert.ok(r.overCap.length > 0);
  assert.ok(r.overCap.every(s => Object.keys(s.claims).length <= CAP));
  assert.deepEqual(r.twoWriters, []);
  assert.deepEqual(explore({ fits: claimsOnly, jobs: SHARED }).overCap, []); // why one set isn't enough
});

test('control: without a way to settle unknown claims, slots leak until nothing runs', () => {
  const r = explore({ fits: ledgerCount, settle: false });
  assert.ok(r.stuck.length > 0);
});

test('control: requiring a complete census stops unrelated work while one claim is unknown', () => {
  const unknown = { ...initial(), claims: { a: 'launching' }, holds: { D: 'a' } };
  const canClaim = fits => steps(unknown, { fits, settle: false }).some(([n]) => n === 'claim c');
  assert.equal(canClaim(fullCensus), false);
  assert.equal(canClaim(ledgerCount), true);
});

test('control: closing a claim without keeping its write hold allows two writers', () => {
  const r = explore({ fits: ledgerCount, holdWrites: false });
  assert.ok(r.twoWriters.length > 0 || r.repeated.length > 0);
});

test('one write fills every free slot, and an interrupted batch still finishes', () => {
  const names = steps(initial(), { fits: ledgerCount, jobs: SEPARATE }).map(([n]) => n);
  assert.ok(names.includes('claim a+b'));
  assert.ok(!names.includes('claim a+b+c')); // the cap is two
  assert.ok(!steps(initial(), { fits: ledgerCount }).some(([n]) => n === 'claim a+b')); // same destination
});

test('control: a batch that skips the destination check allows two writers', () => {
  const r = explore({ fits: ledgerCount, checkBatch: false });
  assert.ok(r.twoWriters.length > 0 || r.repeated.length > 0);
});
