// Zoely pack position: 24 active pink pills, then 4 yellow ones.
// The number is derived, never stored per day: the user sets "today is pill N" once
// (day.pillSet), and every day marked as taken after that advances the count by one.
// A day she didn't mark doesn't advance it, so a forgotten mark is fixed by setting
// the number again on that day.
export const PACK_SIZE = 28;
export const ACTIVE_PILLS = 24;

export const pillColor = (num) => (num <= ACTIVE_PILLS ? "pink" : "yellow");
export const PILL_COLOR_HE = { pink: "ורודה", yellow: "צהובה" };

// The pill number for `dateKey` (taken that day, or the one to take), or null until
// a number was set on or before that date.
export function pillNumberFor(days, dateKey) {
  let anchor = null;
  for (const [k, d] of Object.entries(days)) {
    if (d?.pillSet && k <= dateKey && (!anchor || k > anchor)) anchor = k;
  }
  if (!anchor) return null;
  let taken = 0;
  for (const [k, d] of Object.entries(days)) {
    if (d?.qlaira && k >= anchor && k < dateKey) taken++;
  }
  return ((days[anchor].pillSet - 1 + taken) % PACK_SIZE) + 1;
}

export const BLOAT_AREAS = ["בטן", "רגליים", "קרסוליים", "ידיים", "פנים"];

const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);

// Morning bloating split by pill color over the last `daysBack` days.
export function bloatByPillColor(days, todayKey, daysBack = 84) {
  const since = shiftKey(todayKey, -daysBack);
  const rows = Object.keys(days)
    .filter((k) => k > since && k <= todayKey && days[k].bloat != null)
    .sort()
    .map((k) => {
      const num = pillNumberFor(days, k);
      return { date: k, num, color: num ? pillColor(num) : null, ...days[k] };
    });
  const by = (c) => rows.filter((r) => r.color === c).map((r) => r.bloat);
  return {
    rows,
    pink: avg(by("pink")),
    yellow: avg(by("yellow")),
    pinkCount: by("pink").length,
    yellowCount: by("yellow").length,
    edemaDays: rows.filter((r) => r.edema).length,
  };
}

function shiftKey(key, deltaDays) {
  const d = new Date(`${key}T12:00:00`);
  d.setDate(d.getDate() + deltaDays);
  return d.toLocaleDateString("en-CA");
}

const fmt = (n) => (n == null ? "—" : n.toFixed(1));
const heDate = (key) =>
  new Date(`${key}T12:00:00`).toLocaleDateString("he-IL", {
    day: "numeric",
    month: "numeric",
  });

// Plain-text summary to share with the doctor.
export function doctorSummaryText(summary) {
  const lines = [
    "סיכום נפיחות בוקר לפי חפיסת זואלי",
    `(24 גלולות ורודות פעילות, 4 צהובות)`,
    "",
    `ממוצע נפיחות (1–5) בימי גלולה ורודה: ${fmt(summary.pink)} (${summary.pinkCount} ימים)`,
    `ממוצע נפיחות (1–5) בימי גלולה צהובה: ${fmt(summary.yellow)} (${summary.yellowCount} ימים)`,
    `ימים עם בצקת גומתית (שקע אחרי לחיצה בקרסול): ${summary.edemaDays}`,
    "",
    "פירוט יומי:",
  ];
  for (const r of summary.rows) {
    const pill = r.num ? `גלולה ${r.num} ${PILL_COLOR_HE[r.color]}` : "גלולה —";
    const areas = r.bloatAreas?.length ? ` · ${r.bloatAreas.join(", ")}` : "";
    const edema = r.edema ? " · בצקת גומתית" : "";
    lines.push(`${heDate(r.date)} · ${pill} · נפיחות ${r.bloat}${areas}${edema}`);
  }
  return lines.join("\n");
}
