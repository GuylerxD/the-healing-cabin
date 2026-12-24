import { setCabin, todayKey } from "../store";

// Daily water in ml: 3 bottles of 750 ml (morning / noon / afternoon) = 2.25 L,
// inside the 2–2.5 L target. Days logged before this stored `water` as 250 ml cups.
export const BOTTLE_ML = 750;
export const WATER_GOAL_ML = BOTTLE_ML * 3;
export const WATER_MIN_ML = 2000; // the coin reward, same threshold as the old 8 cups
export const WATER_REWARD = 2;
export const LATE_HOUR = 20; // big amounts right before bed disturb sleep

// [label, finish this bottle by (hour), name in a sentence]
export const BOTTLES = [
  ["בוקר", 12, "בקבוק הבוקר"],
  ["צהריים", 16, "בקבוק הצהריים"],
  ["אחה״צ", 19, "בקבוק אחר הצהריים"],
];

export const waterMlOf = (day) => day.waterMl ?? (day.water ?? 0) * 250;

// Already rewarded today (old days: 8 cups)
export const waterGoalPaid = (day) => day.waterGoalPaid ?? (day.water ?? 0) >= 8;

// Adds to today's water, paying the goal reward the first time the minimum is reached
export function addWaterMl(amount) {
  setCabin((s) => {
    const k = todayKey();
    const day = s.days[k] ?? {};
    const next = waterMlOf(day) + amount;
    const reward = !waterGoalPaid(day) && next >= WATER_MIN_ML;
    return {
      ...s,
      coins: s.coins + (reward ? WATER_REWARD : 0),
      days: {
        ...s.days,
        [k]: {
          ...day,
          waterMl: next,
          waterLog: [...(day.waterLog ?? []), amount],
          ...(reward ? { waterGoalPaid: true } : {}),
        },
      },
    };
  });
}

// 2250 → "2.25", 1500 → "1.5", 2000 → "2", 0 → "0"
export const liters = (ml) => String(Math.round(ml / 10) / 100);

// Hint for the current time: "late", { behind: bottle name } or null
export function waterTimingHint(ml, hour = new Date().getHours()) {
  if (ml >= WATER_MIN_ML) return null;
  if (hour >= LATE_HOUR) return "late";
  const due = BOTTLES.filter(([, by]) => hour >= by).length;
  return due > 0 && ml < due * BOTTLE_ML ? { behind: BOTTLES[due - 1][2] } : null;
}
