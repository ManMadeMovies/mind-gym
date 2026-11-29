// Difficulty engine shared by every exercise.
//
// Rules (per exercise, after each session):
//  - EXCEL  (accuracy >= 90% and fast enough): +1 "excel" mark.
//            Two excel sessions in a row = level up by ONE step.
//            During the first 3 sessions (calibration) one near-perfect
//            session (>= 97%) is enough, so you don't start too easy for weeks.
//  - HOLD   (75-90%): stay on this level. This is the sweet spot for learning.
//  - TOUGH  (65-75%): stay, but two tough sessions in a row = back off one level.
//  - STRUGGLE (< 65%): back off one level right away.
// Levels only ever move one step at a time.
const Adaptive = (() => {
  const EXCEL = 0.9, HOLD = 0.75, STRUGGLE = 0.65;

  function judge(result) {
    const a = result.acc;
    if (a >= EXCEL && result.speedOk !== false) return 'excel';
    if (a >= HOLD) return 'hold';
    if (a >= STRUGGLE) return 'tough';
    return 'struggle';
  }

  function update(def, result) {
    const s = Store.ex(def.id);
    const from = s.level;
    const verdict = judge(result);
    const calibrating = s.history.length < 3;
    let to = from;

    if (verdict === 'excel') {
      s.struggle = 0;
      s.excel += 1;
      if (s.excel >= 2 || (calibrating && result.acc >= 0.97)) { to = from + 1; s.excel = 0; }
    } else if (verdict === 'hold') {
      s.excel = 0; s.struggle = 0;
    } else if (verdict === 'tough') {
      s.excel = 0; s.struggle += 1;
      if (s.struggle >= 2) { to = from - 1; s.struggle = 0; }
    } else {
      s.excel = 0; s.struggle = 0; to = from - 1;
    }
    to = Math.max(1, Math.min(def.maxLevel, to));
    s.level = to;
    s.best = Math.max(s.best || 1, to);

    const rec = { ...result, id: def.id, level: from, newLevel: to, verdict, t: Date.now() };
    delete rec.detail;
    s.history.push(rec);
    if (s.history.length > 400) s.history.splice(0, s.history.length - 400);

    let message;
    if (to > from) message = `Level up! ${from} → ${to}`;
    else if (to < from) message = `Backing off to level ${to} so it stays learnable.`;
    else if (verdict === 'excel') message = `Excellent. One more like that and you level up.`;
    else if (verdict === 'hold') message = `Good, right in the learning zone. Staying on level ${to}.`;
    else if (verdict === 'tough') message = `That was tough. Staying on level ${to}${s.struggle ? ' (another tough one and it eases off)' : ''}.`;
    else message = `Staying on level ${to}.`;
    return { from, to, verdict, message, record: rec };
  }

  return { update, judge, EXCEL, HOLD, STRUGGLE };
})();
