'use strict';
/* Streak logic (0.2.1, Issue 6) — pure functions, shared by the
   renderer (window.DKStreak via index.html) and node tests
   (module.exports).
 *
 * Rules (labels in the UI match these exactly):
 * - A "learned day" is a local dateKey (YYYY-MM-DD) with >=1 item
 *   marked learned. Frozen days bridge a streak but are not
 *   learned days.
 * - Current streak: consecutive learned/frozen days ending today,
 *   or ending yesterday when today is not learned yet (today
 *   pending never breaks or consumes anything).
 * - Longest streak: the longest such run ever, derived
 *   retroactively from all learned dates (+ frozen bridges).
 * - Freeze: 1 per calendar month, max 1 held, never stacks.
 *   When exactly one day is missed between two learned days and
 *   that missed day's month still has its freeze, the freeze is
 *   auto-consumed to bridge the missed day. The freeze belongs
 *   to the month of the MISSED day (so a miss on Jan 31 uses
 *   January's freeze even if the next learned day is Feb 1, and
 *   February's freeze stays available). Two consecutive missed
 *   days can never be bridged. A freeze is only consumed when a
 *   learned day exists on both sides of the single missed day
 *   (so it actually saves a streak — never for a leading gap,
 *   never while today is merely pending).
 * - evaluate() is deterministic + idempotent: given the same
 *   learned/frozen sets it always returns the same frozen set,
 *   so re-running on every load/render never double-consumes.
 *   Persist only the frozen dates; "freeze used in month M" is
 *   derived from a frozen date inside M, which is also what
 *   makes it replenish at month start with no stacking. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.DKStreak = api;
})(typeof window !== 'undefined' ? window : null, function () {
  const pad = n => String(n).padStart(2, '0');
  const dateKey = (d = new Date()) =>
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const isKey = k => typeof k === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(k);
  // Day arithmetic in UTC on the key itself: immune to DST/local
  // offset because keys are already local calendar dates.
  const toMs = k => Date.UTC(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10));
  const fromMs = ms => {
    const d = new Date(ms);
    return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
  };
  const addDays = (k, n) => fromMs(toMs(k) + n * 86400000);
  const diffDays = (a, b) => Math.round((toMs(b) - toMs(a)) / 86400000);
  const monthKey = k => k.slice(0, 7);

  function runs(daySet) {
    let longest = 0;
    for (const k of daySet) {
      if (daySet.has(addDays(k, -1))) continue; // not a run start
      let n = 0, cur = k;
      while (daySet.has(cur)) { n++; cur = addDays(cur, 1); }
      if (n > longest) longest = n;
    }
    return longest;
  }
  function currentRun(daySet, today) {
    let cur = daySet.has(today) ? today : addDays(today, -1);
    if (!daySet.has(cur)) return 0;
    let n = 0;
    while (daySet.has(cur)) { n++; cur = addDays(cur, -1); }
    return n;
  }

  // learnedDates/frozenDates: arrays or Sets of dateKeys.
  // today: dateKey. Returns the (possibly extended) frozen list
  // plus derived stats. Never mutates its inputs.
  function evaluate(learnedDates, frozenDates, today) {
    const learned = new Set([...(learnedDates || [])].filter(isKey));
    const frozen = new Set([...(frozenDates || [])]
      .filter(k => isKey(k) && !learned.has(k)));
    const newlyFrozen = [];
    const sorted = [...learned].sort();
    for (let i = 1; i < sorted.length; i++) {
      const prev = sorted[i - 1], next = sorted[i];
      if (diffDays(prev, next) !== 2) continue; // only a single missed day
      const missed = addDays(prev, 1);
      if (frozen.has(missed)) continue;
      // One freeze per month of the missed day, incl. ones added
      // earlier in this same pass (chronological: first gap wins).
      let monthUsed = false;
      for (const f of frozen) if (monthKey(f) === monthKey(missed)) { monthUsed = true; break; }
      if (monthUsed) continue;
      frozen.add(missed);
      newlyFrozen.push(missed);
    }
    const all = new Set([...learned, ...frozen]);
    const freezeUsedThisMonth = [...frozen].some(f => monthKey(f) === monthKey(today));
    return {
      frozen: [...frozen].sort(),
      newlyFrozen,
      current: currentRun(all, today),
      longest: runs(all),
      freezeAvailable: !freezeUsedThisMonth,
      freezeUsedThisMonth,
    };
  }

  return { dateKey, isKey, addDays, diffDays, monthKey, evaluate };
});
