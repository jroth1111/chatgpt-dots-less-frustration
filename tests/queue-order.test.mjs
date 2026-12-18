// Offline model of how free slots are balanced between projects. No I/O.
// It checks the sharing rule in step 5 of the Dot instructions.
import assert from 'node:assert/strict';
import { test } from 'node:test';

const CAP = 6;
const running = (slots, name) => slots.filter(s => s.project === name).length;
const usable = queue => queue.filter(p => p.ready > 0 || p.step);

// Rule under test. A project marked "first" takes every slot it can use, then one
// marked "next" takes one. Then comes a project with no live worker, the one that
// has waited longest since its last worker ended, or since it was added. After
// that, the project with the most ready work per live worker. Queue order settles
// what is still tied.
const waitingSince = p => p.ended ?? p.added ?? 0;
// A project whose steps can't count until the user acts (no credit) uses a slot
// only when no project with creditable work can.
function balanced(queue, slots) {
  const any = usable(queue);
  const credit = any.filter(p => !p.noCredit);
  const open = credit.length ? credit : any;
  const marked = open.find(p => p.mark === 'first') ?? open.find(p => p.mark === 'next');
  if (marked) return marked;
  const none = open.filter(p => running(slots, p.name) === 0);
  if (none.length) return none.sort((a, b) => waitingSince(a) - waitingSince(b))[0];
  return open.sort((a, b) => b.ready / running(slots, b.name) - a.ready / running(slots, a.name))[0];
}
// Two earlier rules, kept as controls.
const fewestThenRank = (queue, slots) =>
  usable(queue).sort((a, b) => running(slots, a.name) - running(slots, b.name))[0];
const listedOnly = queue => queue.find(p => p.ready > 0);

function run(choose, queue, rounds, slots = []) {
  const served = {};
  for (let i = 0; i < rounds; i++) {
    if (slots.length === CAP) { // the oldest worker finishes
      const done = slots.shift().project;
      queue.find(p => p.name === done).ended = i;
    }
    const p = choose(queue, slots);
    if (!p) break;
    if (p.ready > 0) p.ready--; else p.step = false;
    if (p.mark === 'next') delete p.mark; // good for one slot
    served[p.name] = (served[p.name] ?? 0) + 1;
    slots.push({ project: p.name });
  }
  return { served, slots };
}

const mixed = () => [
  { name: 'blue', ready: 0, step: true },
  { name: 'green', ready: 0, step: false }, // waits on the user
  { name: 'red', ready: 1000 },
  { name: 'gold', ready: 2 },
];
const many = () => Array.from({ length: 9 }, (_, i) => ({ name: 'p' + (i + 1), ready: 1000 }));

test('every project with a step it could take gets a slot, and none sits idle', () => {
  const { served, slots } = run(balanced, mixed(), 60);
  assert.equal(served.blue, 1);
  assert.equal(served.gold, 2);
  assert.equal(served.green, undefined);
  assert.equal(slots.length, CAP);
});

test('a project with none running comes before a second slot for any other', () => {
  assert.equal(balanced(mixed(), [{ project: 'red' }, { project: 'red' }]).name, 'blue');
});

test('with more projects than slots, every one is served equally often', () => {
  const { served } = run(balanced, many(), 90);
  assert.deepEqual(Object.values(served), Array(9).fill(10));
});

test('extra slots follow the load', () => {
  const queue = [{ name: 'small', ready: 3 }, { name: 'large', ready: 300 }];
  const { slots } = run(balanced, queue, CAP);
  assert.equal(running(slots, 'small'), 1);
  assert.equal(running(slots, 'large'), CAP - 1);
});

test('the last project with work takes every slot, then gives them back', () => {
  const queue = [{ name: 'blue', ready: 0, step: false }, { name: 'red', ready: 1000 }];
  const { slots } = run(balanced, queue, 20);
  assert.equal(running(slots, 'red'), CAP);
  queue[0].ready = 1000; // Blue has work again; nothing is stopped
  run(balanced, queue, 1, slots);
  assert.equal(running(slots, 'blue'), 1);
  run(balanced, queue, 5, slots);
  assert.equal(running(slots, 'blue'), CAP / 2);
});

test('moving a project up gets it the next slot, once', () => {
  const queue = [{ name: 'blue', ready: 5 }, { name: 'green', ready: 20 }];
  const slots = ['blue', 'green', 'green', 'x', 'y'].map(project => ({ project }));
  assert.equal(balanced(queue, slots).name, 'green'); // order alone doesn't decide it
  queue[0].mark = 'next';
  const next = run(balanced, queue, 1, slots);
  assert.deepEqual(next.served, { blue: 1 });
  assert.equal(balanced(queue, slots.slice(1)).name, 'green');
});

test('a project marked first takes every slot it can use', () => {
  const queue = [{ name: 'red', ready: 9 }, { name: 'blue', ready: 4, mark: 'first' }];
  assert.deepEqual(run(balanced, queue, CAP).served, { blue: 4, red: 2 });
});

test('a stream of new projects never holds back one that is already waiting', () => {
  const serve = sinceAdded => {
    const queue = [{ name: 'waiting', ready: 1, ended: 0 }];
    const slots = Array.from({ length: CAP }, (_, i) => ({ project: 'old' + i }));
    let served = 0;
    for (let t = 1; t <= 100; t++) {
      slots.shift();
      queue.push({ name: 'new' + t, ready: 1, added: sinceAdded ? t : -1 });
      const p = balanced(queue, slots);
      p.ready--;
      slots.push({ project: p.name });
      if (p.name === 'waiting') served = t;
    }
    return served;
  };
  assert.equal(serve(true), 1);
  assert.equal(serve(false), 0); // control: never-served first starves it
});

test('control: breaking ties by rank starves everything below the sixth project', () => {
  const { served } = run(fewestThenRank, many(), 90);
  assert.deepEqual(Object.keys(served).sort(), ['p1', 'p2', 'p3', 'p4', 'p5', 'p6']);
});

test('control: counting only listed items lets one project take every slot', () => {
  const { served } = run(listedOnly, mixed(), 60);
  assert.deepEqual(served, { red: 60 });
});

// A step counts as blocked only with a recorded try, so writing "blocked" on one
// that nobody has tried can't take its project out of the running.
const canUse = steps => steps.some(s => ['ready', 'to review'].includes(s.state) || (s.state === 'blocked' && !s.tried));
test('an untried blocker is a ready step; a tried one, or one that waits, is not', () => {
  assert.equal(canUse([{ state: 'blocked', why: 'needs a checkout' }]), true);
  assert.equal(canUse([{ state: 'blocked', tried: 'A-7: HTTP 403 at 14:02' }, { state: 'after' }, { state: 'user' }]), false);
  assert.equal(canUse([{ state: 'user' }, { state: 'to review' }]), true);
});

test('work that cannot be credited yields slots to work that can, but never leaves one idle', () => {
  const queue = () => [
    { name: 'teal', ready: 50, noCredit: true },
    { name: 'indigo', ready: 50, noCredit: true },
    { name: 'amber', ready: 4 },
  ];
  assert.deepEqual(run(balanced, queue(), CAP).served, { amber: 4, teal: 1, indigo: 1 });
  const { slots } = run(balanced, queue(), 30);
  assert.equal(slots.length, CAP);
  const fresh = queue();
  fresh[2].ready = 1000;
  assert.deepEqual(run(balanced, fresh, CAP).served, { amber: CAP });
});
