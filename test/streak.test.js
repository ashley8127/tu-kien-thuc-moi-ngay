'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const S = require('../src/streak.js');

test('retroactive longest from seeded history, current pending today', () => {
  const learned = ['2026-11-01','2026-11-02','2026-11-03','2026-11-04','2026-11-05',
    '2026-12-20','2026-12-21','2026-12-22'];
  const r = S.evaluate(learned, [], '2026-12-23');
  assert.equal(r.longest, 5);
  assert.equal(r.current, 3); // today pending, run ends yesterday
});

test('freeze bridges a single missed day and counts in streak', () => {
  const r = S.evaluate(['2026-12-20','2026-12-22'], [], '2026-12-22');
  assert.deepEqual(r.newlyFrozen, ['2026-12-21']);
  assert.equal(r.current, 3);
  assert.equal(r.longest, 3);
  assert.equal(r.freezeAvailable, false);
  // idempotent: re-evaluate with persisted frozen consumes nothing new
  const r2 = S.evaluate(['2026-12-20','2026-12-22'], r.frozen, '2026-12-22');
  assert.deepEqual(r2.newlyFrozen, []);
  assert.equal(r2.current, 3);
});

test('double miss breaks streak, freeze not consumed', () => {
  const r = S.evaluate(['2026-12-20','2026-12-23'], [], '2026-12-23');
  assert.deepEqual(r.newlyFrozen, []);
  assert.equal(r.current, 1);
  assert.equal(r.freezeAvailable, true);
});

test('one freeze per month, replenishes next month, no stacking', () => {
  // Two single gaps in December: only the first is bridged.
  const dec = S.evaluate(
    ['2026-12-01','2026-12-03','2026-12-10','2026-12-12'], [], '2026-12-12');
  assert.deepEqual(dec.newlyFrozen, ['2026-12-02']);
  // January gap gets January's freeze; unused months never stack
  // (freezeAvailable is a boolean, and Feb still only bridges one).
  const jan = S.evaluate(
    ['2026-12-01','2026-12-03','2027-01-05','2027-01-07','2027-01-20','2027-01-22'],
    dec.frozen, '2027-01-22');
  assert.deepEqual(jan.newlyFrozen, ['2027-01-06']);
  assert.equal(jan.freezeAvailable, false);
  const feb = S.evaluate(['2027-01-22'], jan.frozen, '2027-02-01');
  assert.equal(feb.freezeAvailable, true);
});

test('month boundary: freeze belongs to month of missed day', () => {
  // Missed Jan 31, learned Feb 1: uses January freeze, Feb stays free.
  const r = S.evaluate(['2027-01-30','2027-02-01'], [], '2027-02-01');
  assert.deepEqual(r.newlyFrozen, ['2027-01-31']);
  assert.equal(r.current, 3);
  assert.equal(r.freezeAvailable, true); // February freeze untouched
  // And a February miss can still be bridged afterwards.
  const r2 = S.evaluate(['2027-01-30','2027-02-01','2027-02-03'], r.frozen, '2027-02-03');
  assert.deepEqual(r2.newlyFrozen, ['2027-02-02']);
});

test('no consume when no learned day before the gap / streak 0', () => {
  const r = S.evaluate(['2026-12-22'], [], '2026-12-22');
  assert.deepEqual(r.newlyFrozen, []);
  assert.equal(r.current, 1);
  const empty = S.evaluate([], [], '2026-12-22');
  assert.equal(empty.current, 0);
  assert.equal(empty.longest, 0);
  assert.equal(empty.freezeAvailable, true);
});

test('today pending never consumes freeze prematurely', () => {
  // Learned Mon, missed Tue (=yesterday), today Wed not learned yet:
  // gap not final (no learned day after it) -> no freeze consumed.
  const r = S.evaluate(['2026-12-21'], [], '2026-12-23');
  assert.deepEqual(r.newlyFrozen, []);
  assert.equal(r.current, 0); // yesterday missed, today pending
  assert.equal(r.freezeAvailable, true);
  // Learning today makes the gap final and bridges it.
  const r2 = S.evaluate(['2026-12-21','2026-12-23'], [], '2026-12-23');
  assert.deepEqual(r2.newlyFrozen, ['2026-12-22']);
  assert.equal(r2.current, 3);
});

test('un-marking today keeps frozen bridge, streak pending', () => {
  const before = S.evaluate(['2026-12-20','2026-12-22'], [], '2026-12-22');
  assert.equal(before.current, 3);
  // Un-mark today's only item: learned today removed, frozen kept.
  const after = S.evaluate(['2026-12-20'], before.frozen, '2026-12-22');
  assert.equal(after.current, 2); // frozen yesterday + learned day before
  assert.deepEqual(after.newlyFrozen, []);
  assert.equal(after.freezeAvailable, false); // freeze stays spent
});

test('reset clears freeze and longest', () => {
  const r = S.evaluate([], [], '2026-12-22');
  assert.deepEqual(r.frozen, []);
  assert.equal(r.longest, 0);
  assert.equal(r.freezeAvailable, true);
});
