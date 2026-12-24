import { setCabin, todayKey, dateKeyWithOffset } from "../store";
import {
  CAPPED_SPEED,
  GLUTE_WORKOUTS,
  GOAL_BONUS,
  MAX_MAIN_SPEED,
  SEGMENT_REWARD,
  SEGMENTS,
  SPEED_STEP,
  STAGES,
  START_MAIN_SPEED,
} from "../data/walkingPad";

// cabin.walkingPad: { stage, mainSpeed, checkFrom, hasBand, gluteCount, timer }
// day.pad: { [segmentId]: minutes }, day.padGoalPaid, day.glute: "A" | "B" | "gentle"
export const DEFAULT_PAD = {
  stage: 1,
  mainSpeed: START_MAIN_SPEED,
  checkFrom: null, // date key the current week of the weekly check started
  hasBand: false,
  gluteCount: 0, // full glute workouts done, picks A / B
  timer: null, // { segId, start (ms), seconds }: survives closing the app
};

export const padOf = (cabin) => ({ ...DEFAULT_PAD, ...(cabin.walkingPad ?? {}) });

const updatePad = (s, patch) => ({
  ...s,
  walkingPad: { ...DEFAULT_PAD, ...(s.walkingPad ?? {}), ...patch },
});

export const formatSpeed = ([lo, hi]) =>
  lo === hi ? `${lo.toFixed(1)}` : `${lo.toFixed(1)}–${hi.toFixed(1)}`;

/**
 * Today's segments with their minutes, speed and role, adapted to how the body feels.
 * gentle (back pain / SOS): main segment down to 10 min; any limit caps speed at 3 km/h.
 */
export function getTodayPlan(pad, { backPainHigh = false, heavy = false, sos = false } = {}) {
  const stage = STAGES[pad.stage] ?? STAGES[1];
  const gentle = backPainHigh || sos;
  const capped = gentle || heavy;
  const segments = SEGMENTS.map((seg) => {
    const cfg = stage.segments[seg.id];
    let minutes = cfg.minutes;
    let speed = cfg.speed ?? seg.speed;
    if (seg.id === "main" && pad.stage >= 3) speed = [pad.mainSpeed, pad.mainSpeed];
    if (seg.id === "main" && gentle) minutes = Math.min(minutes, 10);
    if (capped && speed[1] > CAPPED_SPEED) speed = [Math.min(speed[0], 2.5), CAPPED_SPEED];
    return { ...seg, ...cfg, minutes, speed };
  });
  const goal =
    segments.filter((s) => s.role === "core").reduce((n, s) => n + s.minutes, 0) +
    stage.choiceMinutes;
  return { stage, segments, goal, gentle, capped };
}

export const padMinutesOf = (day) =>
  Object.values(day?.pad ?? {}).reduce((n, m) => n + m, 0);

export function ensurePadInit() {
  setCabin((s) => (s.walkingPad ? s : updatePad(s, { checkFrom: todayKey() })));
}

export function startPadTimer(segId, minutes) {
  setCabin((s) =>
    updatePad(s, { timer: { segId, start: Date.now(), seconds: minutes * 60 } }),
  );
}

export function stopPadTimer() {
  setCabin((s) => updatePad(s, { timer: null }));
}

// Logs a segment: coins, its minutes on the Journey to the East map, and the daily goal bonus.
export function completeSegment(segId, minutes, goal) {
  setCabin((s) => {
    const k = todayKey();
    const day = s.days[k] ?? {};
    if (day.pad?.[segId] != null) return s;
    const pad = { ...(day.pad ?? {}), [segId]: minutes };
    const bonus = !day.padGoalPaid && padMinutesOf({ pad }) >= goal;
    const timer = s.walkingPad?.timer?.segId === segId ? null : s.walkingPad?.timer;
    return updatePad(
      {
        ...s,
        coins: s.coins + SEGMENT_REWARD + (bonus ? GOAL_BONUS : 0),
        walkingMinutes: (s.walkingMinutes || 0) + minutes,
        days: { ...s.days, [k]: { ...day, pad, ...(bonus ? { padGoalPaid: true } : {}) } },
      },
      { timer: timer ?? null },
    );
  });
}

export function undoSegment(segId, goal) {
  setCabin((s) => {
    const k = todayKey();
    const day = s.days[k] ?? {};
    const minutes = day.pad?.[segId];
    if (minutes == null) return s;
    const pad = { ...day.pad };
    delete pad[segId];
    const lostBonus = day.padGoalPaid && padMinutesOf({ pad }) < goal;
    return {
      ...s,
      coins: Math.max(0, s.coins - SEGMENT_REWARD - (lostBonus ? GOAL_BONUS : 0)),
      walkingMinutes: Math.max(0, (s.walkingMinutes || 0) - minutes),
      days: {
        ...s.days,
        [k]: { ...day, pad, ...(lostBonus ? { padGoalPaid: false } : {}) },
      },
    };
  });
}

// ---------- Weekly check: progress only after a week without pain ----------
const keyToDay = (key) => Math.floor(Date.parse(key) / 86_400_000);

export const weekCheckDue = (pad, today = todayKey()) =>
  pad.checkFrom != null && keyToDay(today) - keyToDay(pad.checkFrom) >= 7;

// good: stage up, or in stage 3 the main segment speeds up. Not good: same stage, new week.
export function answerWeekCheck(good) {
  setCabin((s) => {
    const pad = padOf(s);
    const patch = { checkFrom: todayKey() };
    if (good && pad.stage < 3) patch.stage = pad.stage + 1;
    else if (good)
      patch.mainSpeed = Math.min(
        MAX_MAIN_SPEED,
        Math.round((pad.mainSpeed + SPEED_STEP) * 10) / 10,
      );
    return updatePad(s, patch);
  });
}

export function setPadStage(stage) {
  setCabin((s) => updatePad(s, { stage, checkFrom: todayKey() }));
}

export function setHasBand(hasBand) {
  setCabin((s) => updatePad(s, { hasBand }));
}

// ---------- Glute add-on ----------
export const nextGluteVariant = (pad) => (pad.gluteCount % 2 === 0 ? "A" : "B");

// Sunday-based week, like the rest of the app
export function weekDateKeys(now = new Date()) {
  const sunday = new Date(now);
  sunday.setDate(now.getDate() - now.getDay());
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(sunday);
    d.setDate(sunday.getDate() + i);
    return d.toLocaleDateString("en-CA");
  });
}

// 2–3 times a week with a rest day in between
export function gluteStatus(days) {
  const today = days[todayKey()]?.glute ?? null;
  const yesterday = days[dateKeyWithOffset(-1)]?.glute;
  const weekCount = weekDateKeys().filter((k) => {
    const g = days[k]?.glute;
    return g && g !== "gentle";
  }).length;
  const restDay = Boolean(yesterday && yesterday !== "gentle");
  return {
    doneToday: today,
    weekCount,
    restDay,
    recommended: !today && !restDay && weekCount < 3,
  };
}

export function completeGlute(variant, reward) {
  setCabin((s) => {
    const k = todayKey();
    const day = s.days[k] ?? {};
    if (day.glute) return s;
    const pad = padOf(s);
    return updatePad(
      {
        ...s,
        coins: s.coins + reward,
        days: { ...s.days, [k]: { ...day, glute: variant } },
      },
      { gluteCount: pad.gluteCount + (variant === "gentle" ? 0 : 1) },
    );
  });
}

export function undoGlute(reward) {
  setCabin((s) => {
    const k = todayKey();
    const day = s.days[k] ?? {};
    if (!day.glute) return s;
    const pad = padOf(s);
    const rest = { ...day };
    delete rest.glute;
    return updatePad(
      {
        ...s,
        coins: Math.max(0, s.coins - reward),
        days: { ...s.days, [k]: rest },
      },
      { gluteCount: Math.max(0, pad.gluteCount - (day.glute === "gentle" ? 0 : 1)) },
    );
  });
}

// Exercise values for the stage, with the band version swapped in when there is one
export function gluteExercises(variant, stage, hasBand) {
  const i = stage >= 2 ? 1 : 0;
  return GLUTE_WORKOUTS[variant].exercises.map((ex) => {
    const e = hasBand && ex.band ? { ...ex, ...ex.band } : ex;
    return {
      id: ex.id,
      name: e.name,
      how: e.how,
      sets: e.sets[i],
      reps: e.reps[i],
      hold: e.hold ? e.hold[i] : null,
      perSide: Boolean(e.perSide),
      rest: e.rest,
      youtubeQuery: e.youtubeQuery,
    };
  });
}

// Rough minutes: reps × ~3 s (or the hold), both sides, plus rests, warm-up and cool-down
export function gluteMinutes(exercises) {
  const secs = exercises.reduce((n, e) => {
    const perRep = e.hold ? e.hold + 1.5 : 3;
    const work = e.reps * perRep * (e.perSide ? 2 : 1);
    return n + e.sets * work + (e.sets - 1) * e.rest + 20;
  }, 0);
  return Math.round(secs / 60) + 5;
}
