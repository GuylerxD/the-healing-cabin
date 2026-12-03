// Weekly snack plan (week starts Sunday). Counts are derived from the days log
// (day.snack = category id, day.monster = 1 | 0.5), so nothing needs resetting.

export const SNACKS = [
  {
    id: "bamba",
    label: "במבה / דובונים",
    emoji: "🥜",
    limit: 3,
    portion: "במבה קלאסית 25 ג׳ (או חצי שקית 60 ג׳) · דובונים 40 ג׳",
    monsterOk: true,
  },
  {
    id: "home",
    label: "נשנוש ביתי",
    emoji: "🫘",
    limit: 2,
    portion: "חומוס קלוי באייר פרייר · פופקורן ביתי · צ׳יפס חלומי וזוקיני עם צזיקי",
    monsterOk: true,
  },
  {
    id: "mid",
    label: "ערב ביניים",
    emoji: "🌽",
    limit: 2,
    portion:
      "צ׳יטוס בוטנים 30 ג׳ · חצי צ׳יטוס כאפה (55 ג׳) · חצי שקית Tayo (פחות מ-400 מ״ג נתרן ל-100 ג׳)",
    monsterOk: false,
  },
  {
    id: "weekend",
    label: "פינוק סופ״ש",
    emoji: "🍿",
    limit: 1,
    portion: "חצי שקית פופקו במבה (80 ג׳) בקערית אישית",
    monsterOk: false,
  },
  {
    id: "none",
    label: "ערב בלי נשנוש",
    emoji: "🌙",
    limit: null,
    portion: "",
    monsterOk: true,
  },
];

export const SNACK_BY_ID = Object.fromEntries(SNACKS.map((s) => [s.id, s]));

export const MONSTER_LIMIT = 3; // cans per week; a half can counts 0.5
export const SNACK_WEEK_BONUS = 20;
const MIN_LOGGED_EVENINGS = 3; // an empty week doesn't earn the bonus

// Monster together with a salty / sugary snack on the same evening.
export const isClash = (day) =>
  !!day?.monster && !!day.snack && !SNACK_BY_ID[day.snack]?.monsterOk;

export function weekDayKeys(weekKey) {
  const keys = [];
  const d = new Date(`${weekKey}T12:00:00`);
  for (let i = 0; i < 7; i++) {
    keys.push(d.toLocaleDateString("en-CA"));
    d.setDate(d.getDate() + 1);
  }
  return keys;
}

export function snackWeekStats(days, weekKey) {
  const counts = Object.fromEntries(SNACKS.map((s) => [s.id, 0]));
  let monster = 0;
  let clashDays = 0;
  let logged = 0;
  for (const k of weekDayKeys(weekKey)) {
    const d = days[k];
    if (!d) continue;
    if (d.snack && d.snack in counts) {
      counts[d.snack]++;
      logged++;
    }
    monster += d.monster || 0;
    if (isClash(d)) clashDays++;
  }
  const over = SNACKS.filter((s) => s.limit != null && counts[s.id] > s.limit);
  const onPlan =
    logged >= MIN_LOGGED_EVENINGS &&
    over.length === 0 &&
    monster <= MONSTER_LIMIT &&
    clashDays === 0;
  return { counts, monster, clashDays, logged, over, onPlan };
}

export const snackWeekBonus = (days, weekKey) =>
  snackWeekStats(days, weekKey).onPlan ? SNACK_WEEK_BONUS : 0;
