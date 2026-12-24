/* Encouraging lines for the plan: which one fits a day. Pure & testable; the wording, in both languages, is in js/ui/i18n.js (cheer_*). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else { root.BI = root.BI || {}; root.BI.cheer = factory(); }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  /** How many lines there are of each kind that takes turns. */
  var COUNT = { d: 12, done: 3, review: 2, rest: 2, x: 3, own: 3 };
  /** The line that stands between two stages of the schedule, by the milestone before it (js/core/plan.js MILESTONES). Between two subjects of a plan without CTFL: cheer_t_own0-2. */
  var BETWEEN = { diag: 'cheer_t_diag', w1: 'cheer_t_w1', w2: 'cheer_t_w2', w3: 'cheer_t_w3', w4: 'cheer_t_w4', w5: 'cheer_t_w5', exam: 'cheer_t_exam', bridge: 'cheer_t_bridge' };

  /**
   * day = plan.dayPlan(date). o = { no: days since the start (0 on day one), again: the plan was arranged again, so its day one is not the learner's first, ticked and parts: how much of the day is done, stage: the stage
   * that begins today (plan.stageStart), away: days since the last ticked day when there is one, ends: the subject whose hours end today,
   * open: the ticks say that the main work (or, after the last day, the plan) is not done, examDone }. A line never says something is
   * finished when the learner's own ticks say it is not.
   */
  function line(day, o) {
    o = o || {};
    var turn = function (kind) { return { key: 'cheer_' + kind + ((o.no || 0) % COUNT[kind]) }; };
    if (day.kind === 'before') return { key: 'cheer_before' };
    if (day.kind === 'done') return { key: o.open ? 'cheer_endOpen' : 'cheer_end' };
    if (day.kind === 'rest') return turn('rest');
    if (o.parts && o.ticked >= o.parts) return turn('done');
    if (o.ticked) return { key: 'cheer_half', vars: { n: o.ticked, m: o.parts } };
    if (o.away > 3) return { key: 'cheer_back' };
    if (day.kind === 'review') return turn('review');
    if (!o.no) return o.again ? turn('d') : { key: 'cheer_first' };
    if (o.stage && ((day.behind && day.behind.length) || (o.stage === 'own' && o.open))) return { key: 'cheer_late' };
    if (o.stage === 'bridge') return { key: o.examDone ? 'cheer_s_bridge' : 'cheer_s_courses' };
    if (/^(ctfl[2-5]|exam|iti|own)$/.test(o.stage || '')) return { key: 'cheer_s_' + o.stage };
    if (o.ends) return { key: 'cheer_topic', topic: o.ends };
    return turn(day.phase === 'exam' ? 'x' : 'd');
  }
  /** After an exam: the line and the drawing for its score. 65% is the pass mark of the real CTFL exam, 75% the score this app asks for before booking it. */
  function result(pct) {
    if (typeof pct !== 'number') return null;
    return pct >= 75 ? { key: 'cheer_r_high', art: 'done' } : { key: pct >= 65 ? 'cheer_r_mid' : 'cheer_r_low', art: 'review' };
  }
  return { COUNT: COUNT, BETWEEN: BETWEEN, line: line, result: result };
});
