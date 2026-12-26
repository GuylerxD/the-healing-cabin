import { WEEKLY_IDEAS } from "../data/weeklyRecharge";

// "הטענה של השבוע": one idea a week, a different area each time. Pure functions only.
// state.weeklyRecharge = {
//   week: Sunday key, ideaId, seen: [ideaId, oldest first, including the current one],
//   done: false or the "YYYY-MM-DD" it was done,
// }

export const WEEKLY_RECHARGE_REWARD = 10;
const KEEP_WHEN_USED_UP = 9; // remembered when the ideas start over

export const weeklyIdea = (cabin) =>
  WEEKLY_IDEAS.find((i) => i.id === cabin.weeklyRecharge?.ideaId) ?? null;

// An unseen idea from the area that was used longest ago, never the area of the last one.
export function nextIdea(seen, random = Math.random) {
  const areaOf = Object.fromEntries(WEEKLY_IDEAS.map((i) => [i.id, i.area]));
  let known = seen.filter((id) => areaOf[id]);
  const lastArea = areaOf[known.at(-1)];
  const fresh = () =>
    WEEKLY_IDEAS.filter((i) => !known.includes(i.id) && i.area !== lastArea);
  if (!fresh().length) known = known.slice(-KEEP_WHEN_USED_UP);

  const usedAt = (area) => known.findLastIndex((id) => areaOf[id] === area);
  const pool = fresh();
  const oldest = Math.min(...pool.map((i) => usedAt(i.area)));
  const candidates = pool.filter((i) => usedAt(i.area) === oldest);
  const idea = candidates[Math.floor(random() * candidates.length)];
  return { ideaId: idea.id, seen: [...known, idea.id] };
}

// "<" and not "!==": travelling west can move the local date back into the week before
export const needsRechargeRollover = (cabin, week) =>
  !weeklyIdea(cabin) || cabin.weeklyRecharge.week < week;

export function rolloverRecharge(cabin, week) {
  if (!needsRechargeRollover(cabin, week)) return cabin;
  const old = cabin.weeklyRecharge;
  return {
    ...cabin,
    weeklyRecharge: {
      week: old?.week > week ? old.week : week,
      ...nextIdea(old?.seen ?? []),
      // the idea was removed from the list in mid-week: a finished week stays finished
      done: old?.week >= week ? old.done : false,
    },
  };
}

export function swapRecharge(cabin) {
  const wr = cabin.weeklyRecharge;
  if (!wr || wr.done) return cabin;
  return { ...cabin, weeklyRecharge: { ...wr, ...nextIdea(wr.seen) } };
}

// Once a week. Also marks today for the monthly "הטענה אישית" goal.
export function completeRecharge(cabin, today) {
  const wr = cabin.weeklyRecharge;
  if (!wr || wr.done) return cabin;
  const day = cabin.days[today] ?? {};
  return {
    ...cabin,
    coins: cabin.coins + WEEKLY_RECHARGE_REWARD,
    weeklyRecharge: { ...wr, done: today },
    days: {
      ...cabin.days,
      [today]: { ...day, goalMarks: { ...(day.goalMarks ?? {}), recharge: true } },
    },
  };
}
