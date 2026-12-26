import { eveningDoneCount, isMorningComplete, isWorkoutDoneToday } from "./dayStatus";
import { padMinutesOf } from "./walkingPad";
import { WATER_MIN_ML, waterMlOf } from "./water";

// Monthly achievements. Pure functions only; the store wraps them in setCabin.
// Each month has four goals, one per area. A goal reached in a full month comes back one
// level higher, a goal left under half way comes back one level lower.
//
// state.monthlyGoals = {
//   plan: { month: "YYYY-MM", short, bonusPaid, goals: [{ id, level, target, from, adapts, paid }] },
//     from: the first day that counts. adapts: false when the goal started late (or was swapped
//     in), so its result does not move the level. short: a first plan in the last days of a
//     month, a warm-up without bonus or history.
//   levels: { [goalId]: level }, lastSeen: { [goalId]: "YYYY-MM" },
//   history: [{ month, done, total }],
// }
// Progress is always computed from `days`. Manual goals are marked in day.goalMarks[goalId].

export const AREAS = [
  { id: "move", label: "תנועה" },
  { id: "nourish", label: "תזונה ושתייה" },
  { id: "care", label: "שגרה וטיפוח" },
  { id: "life", label: "החיים שלי" },
];

export const MONTH_BONUS = 50;
export const goalReward = (level) => 20 + 10 * level;

const yes = (v) => (v ? 1 : 0);
const marked = (id) => (day) => yes(day.goalMarks?.[id]);

// count(day, cabin) = what one day adds. `card` = where the marking happens in the app.
export const GOALS = [
  {
    id: "workout-days",
    area: "move",
    title: "ימי תנועה",
    unit: "ימים",
    desc: "כל יום עם אימון, הליכון או תרגילי ישבן נספר",
    ladder: [6, 10, 14, 18, 22],
    count: (d) => yes(isWorkoutDoneToday(d)),
    card: ["movement", "movement-daily-workout"],
  },
  {
    id: "pad-minutes",
    area: "move",
    title: "דקות על ההליכון",
    unit: "דק׳",
    desc: "כל דקה שסימנת בתוכנית ההליכון נספרת",
    ladder: [60, 120, 200, 300, 400],
    count: (d) => padMinutesOf(d),
    card: ["movement", "movement-pad-plan"],
  },
  {
    id: "glute-days",
    area: "move",
    title: "אימוני ישבן",
    unit: "אימונים",
    desc: "גם האימון העדין נספר",
    ladder: [3, 5, 6, 8, 9],
    count: (d) => yes(d.glute),
    card: ["movement", "movement-pad-glutes"],
  },
  {
    id: "water-days",
    area: "nourish",
    title: "ימים עם מספיק מים",
    unit: "ימים",
    desc: "ימים שבהם שתית לפחות 2 ליטר",
    ladder: [8, 12, 16, 20, 25],
    count: (d) => yes(waterMlOf(d) >= WATER_MIN_ML),
    card: ["nutrition", "nutrition-water"],
  },
  {
    id: "protein-days",
    area: "nourish",
    title: "ימי חלבון",
    unit: "ימים",
    desc: "ימים שבהם הגעת ליעד החלבון",
    ladder: [4, 8, 12, 16, 20],
    count: (d, cabin) => yes((d.protein ?? 0) >= (cabin.proteinGoal ?? 110)),
    card: ["nutrition", "nutrition-protein-bar"],
  },
  {
    id: "calm-evenings",
    area: "nourish",
    title: "ערבים רגועים לקיבה",
    unit: "ערבים",
    desc: "לפחות 2 מתוך 3 הצעדים בשגרת הערב",
    ladder: [6, 10, 14, 18, 22],
    count: (d) => yes(eveningDoneCount(d) >= 2),
    card: ["nutrition", "nutrition-reflux"],
  },
  {
    id: "morning-days",
    area: "care",
    title: "צ׳ק-אין בוקר מלא",
    unit: "בקרים",
    desc: "גלולה, חומציות ונפיחות, שלושתם באותו יום",
    ladder: [8, 13, 17, 20, 24],
    count: (d) => yes(isMorningComplete(d)),
    card: ["tracking", "tracking-morning"],
  },
  {
    id: "selfcare-days",
    area: "care",
    title: "ימי טיפוח",
    unit: "ימים",
    desc: "ימים עם 3 צעדים או יותר ברשימת הטיפוח היומית",
    ladder: [5, 9, 13, 17, 22],
    count: (d) => yes(d.selfCareGood),
    card: ["lifestyle", "lifestyle-selfcare"],
  },
  {
    id: "home-tasks",
    area: "care",
    title: "טיפוח הבית",
    unit: "משימות",
    desc: "כל משימה שסימנת בשגרת הבית נספרת",
    ladder: [5, 9, 13, 17, 21],
    count: (d) => d.homeTaskIds?.length ?? 0,
    card: ["lifestyle", "lifestyle-home-reset"],
  },
  {
    id: "recharge",
    area: "life",
    title: "הטענה אישית",
    unit: "ימים",
    desc: "הטענת השבוע או כל דבר קטן שממלא אותך: ספר טוב, מוזיקה, מקלחת חמה",
    ladder: [3, 5, 7, 9, 12],
    manual: true,
    card: ["lifestyle", "lifestyle-recharge"],
  },
  {
    id: "date-night",
    area: "life",
    title: "דייטים עם גיא",
    unit: "דייטים",
    desc: "מהרולטה או כל דייט אחר, גם בבית",
    ladder: [1, 2, 3, 4],
    manual: true,
    card: ["lifestyle", "lifestyle-date-roulette"],
  },
  {
    id: "loved-ones",
    area: "life",
    title: "זמן עם אנשים שעושים לי טוב",
    unit: "ימים",
    desc: "מפגש או שיחה טובה עם חברה או משפחה",
    ladder: [2, 4, 6, 8],
    manual: true,
  },
  {
    id: "fresh-air",
    area: "life",
    title: "לצאת לאוויר הפתוח",
    unit: "יציאות",
    desc: "ים, טיילת, פארק או סיבוב עם מוצ׳י",
    ladder: [3, 5, 8, 11],
    manual: true,
  },
  {
    id: "hobby",
    area: "life",
    title: "זמן לתחביב",
    unit: "ימים",
    desc: "לפחות 20 דקות של משהו שאת אוהבת, בלי מטרה",
    ladder: [2, 4, 6, 9],
    manual: true,
  },
  {
    id: "screen-free",
    area: "life",
    title: "ערב בלי מסכים",
    unit: "ערבים",
    desc: "שעה לפני השינה בלי טלפון",
    ladder: [2, 4, 7, 10],
    manual: true,
  },
];

export const GOAL_BY_ID = Object.fromEntries(GOALS.map((g) => [g.id, g]));

const pad2 = (n) => String(n).padStart(2, "0");
const monthOf = (dateKey) => dateKey.slice(0, 7);
const dayOf = (dateKey) => Number(dateKey.slice(8, 10));
const daysInMonth = (month) => {
  const [y, m] = month.split("-").map(Number);
  return new Date(y, m, 0).getDate();
};
const daysBefore = (dateKey, n) => {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(y, m - 1, d - n);
  return `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`;
};
export const daysLeftInMonth = (dateKey) =>
  daysInMonth(monthOf(dateKey)) - dayOf(dateKey) + 1;

function sumDays(def, cabin, from, to) {
  let sum = 0;
  for (const [k, day] of Object.entries(cabin.days ?? {})) {
    if (k >= from && k <= to && day) sum += def.count ? def.count(day, cabin) : marked(def.id)(day);
  }
  return sum;
}

export function goalProgress(cabin, goal) {
  const def = GOAL_BY_ID[goal.id];
  return def ? sumDays(def, cabin, goal.from, `${monthOf(goal.from)}-31`) : 0;
}

// A goal seen before keeps its level. A new one starts just above the last 30 days.
function startLevel(def, cabin, levels, today) {
  const top = def.ladder.length - 1;
  if (levels[def.id] != null) return Math.min(top, Math.max(0, levels[def.id]));
  const recent = sumDays(def, cabin, daysBefore(today, 30), daysBefore(today, 1));
  const next = def.ladder.findIndex((t) => t > recent);
  return next === -1 ? top : next;
}

// The target shrinks with the days that are left.
function makeGoal(def, cabin, levels, from, today, adapts) {
  const level = startLevel(def, cabin, levels, today);
  const share = daysLeftInMonth(today) / daysInMonth(monthOf(today));
  return {
    id: def.id,
    level,
    target: Math.max(1, Math.round(def.ladder[level] * share)),
    from,
    adapts,
    paid: false,
  };
}

// Least recently used goal of each area, never the one just played.
function makePlan(cabin, mg, today) {
  const month = monthOf(today);
  // Opened in the first week: the whole month counts. Later: counting starts today.
  const early = dayOf(today) <= 7;
  const from = early ? `${month}-01` : today;
  const last = new Set((mg.plan?.goals ?? []).map((g) => g.id));
  const goals = AREAS.map((area) => {
    const pool = GOALS.filter((g) => g.area === area.id && !last.has(g.id));
    const def = pool.reduce((best, g) =>
      (mg.lastSeen[g.id] ?? "") < (mg.lastSeen[best.id] ?? "") ? g : best,
    );
    return makeGoal(def, cabin, mg.levels, from, today, early);
  });
  return { month, short: daysLeftInMonth(today) < 7, goals, bonusPaid: false };
}

const emptyState = { plan: null, levels: {}, lastSeen: {}, history: [] };
const withDefaults = (mg) => ({ ...emptyState, ...(mg ?? {}) });

export const needsRollover = (cabin, today) => {
  const month = cabin.monthlyGoals?.plan?.month;
  return !month || month < monthOf(today);
};

// New month: pay finished goals that were not collected, adjust levels, pick new goals.
export function rolloverGoals(cabin, today) {
  if (!needsRollover(cabin, today)) return cabin;
  const mg = withDefaults(cabin.monthlyGoals);
  let coins = cabin.coins;
  let next = mg;

  if (mg.plan) {
    const { plan } = mg;
    const levels = { ...mg.levels };
    const lastSeen = { ...mg.lastSeen };
    let done = 0;
    for (const g of plan.goals) {
      const def = GOAL_BY_ID[g.id];
      if (!def) continue;
      lastSeen[g.id] = plan.month;
      const progress = goalProgress(cabin, g);
      const reached = g.paid || progress >= g.target;
      if (reached) done += 1;
      if (reached && !g.paid) coins += goalReward(g.level);
      levels[g.id] = g.level;
      if (g.adapts && reached) {
        levels[g.id] = Math.min(def.ladder.length - 1, g.level + 1);
      } else if (g.adapts && progress < g.target / 2) {
        levels[g.id] = Math.max(0, g.level - 1);
      }
    }
    if (done === plan.goals.length && !plan.bonusPaid && !plan.short) coins += MONTH_BONUS;
    next = {
      ...mg,
      levels,
      lastSeen,
      history: plan.short
        ? mg.history
        : [...mg.history, { month: plan.month, done, total: plan.goals.length }].slice(-24),
    };
  }
  return {
    ...cabin,
    coins,
    monthlyGoals: { ...next, plan: makePlan(cabin, next, today) },
  };
}

// Collect the coins of a finished goal; the fourth one also pays the month bonus.
export function claimGoal(cabin, goalId) {
  const mg = cabin.monthlyGoals;
  const goal = mg?.plan?.goals.find((g) => g.id === goalId);
  if (!goal || goal.paid || goalProgress(cabin, goal) < goal.target) {
    return cabin;
  }
  const goals = mg.plan.goals.map((g) => (g.id === goalId ? { ...g, paid: true } : g));
  const bonus = !mg.plan.bonusPaid && !mg.plan.short && goals.every((g) => g.paid);
  return {
    ...cabin,
    coins: cabin.coins + goalReward(goal.level) + (bonus ? MONTH_BONUS : 0),
    monthlyGoals: {
      ...mg,
      plan: { ...mg.plan, goals, bonusPaid: mg.plan.bonusPaid || bonus },
    },
  };
}

// Replace an unfinished goal with the next one of the same area. The new one starts today.
export function swapGoal(cabin, goalId, today) {
  const mg = cabin.monthlyGoals;
  const goal = mg?.plan?.goals.find((g) => g.id === goalId);
  if (!goal || !GOAL_BY_ID[goalId] || goal.paid || goalProgress(cabin, goal) >= goal.target) {
    return cabin;
  }
  const pool = GOALS.filter((g) => g.area === GOAL_BY_ID[goalId].area);
  const at = pool.findIndex((g) => g.id === goalId);
  const def = pool[(at + 1) % pool.length];
  const fresh = makeGoal(def, cabin, mg.levels ?? {}, today, today, false);
  return {
    ...cabin,
    monthlyGoals: {
      ...mg,
      plan: {
        ...mg.plan,
        goals: mg.plan.goals.map((g) => (g.id === goalId ? fresh : g)),
      },
    },
  };
}

// Mark or unmark a manual goal for one day (once a day).
export function toggleMark(cabin, goalId, today) {
  const day = cabin.days[today] ?? {};
  const goalMarks = { ...(day.goalMarks ?? {}), [goalId]: !day.goalMarks?.[goalId] };
  return { ...cabin, days: { ...cabin.days, [today]: { ...day, goalMarks } } };
}
