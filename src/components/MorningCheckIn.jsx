import { useState } from "react";
import {
  Pill,
  Flame,
  Bell,
  ChevronRight,
  ChevronLeft,
  Calendar,
  CalendarDays,
  Lightbulb,
  Check,
  Droplet,
  Share2,
  Sunrise,
} from "lucide-react";
import { updateDay, useCabin, dateKeyWithOffset, todayKey } from "../store";
import { triggerInAppPillReminder } from "../lib/pillReminder";
import { morningDoneCount } from "../lib/dayStatus";
import {
  PACK_SIZE,
  PILL_COLOR_HE,
  BLOAT_AREAS,
  pillColor,
  pillNumberFor,
  bloatByPillColor,
  doctorSummaryText,
} from "../lib/pillPack";
import CollapsibleCard from "./CollapsibleCard";

const BLOAT_REWARD = 2;
const PILL_DOT = { pink: "bg-pink-300", yellow: "bg-amber-300" };
const PILL_TEXT = { pink: "text-berry", yellow: "text-honey" };

const fmtAvg = (n) => (n == null ? "-" : n.toFixed(1));

function BloatSummary() {
  const { days = {} } = useCabin();
  const [status, setStatus] = useState("");
  const summary = bloatByPillColor(days, todayKey());
  if (summary.rows.length === 0) return null;

  const share = async () => {
    const text = doctorSummaryText(summary);
    try {
      if (navigator.share) {
        await navigator.share({ title: "סיכום נפיחות וזואלי", text });
        return;
      }
      await navigator.clipboard.writeText(text);
      setStatus("הסיכום הועתק, אפשר להדביק בוואטסאפ או במייל");
    } catch (err) {
      if (err?.name !== "AbortError") setStatus("לא הצלחתי להעתיק, נסי שוב");
    }
  };

  return (
    <div className="space-y-2 border-t border-ink/15 pt-3">
      <p className="text-xs font-bold text-ink">
        ממוצע נפיחות לפי צבע הגלולה (12 שבועות אחרונים)
      </p>
      <div className="grid grid-cols-2 gap-2 text-center text-xs">
        {["pink", "yellow"].map((c) => (
          <div
            key={c}
            className="rounded-xl border border-ink/15 bg-surface p-2.5"
          >
            <span
              className={`flex items-center justify-center gap-1.5 font-bold ${PILL_TEXT[c]}`}
            >
              <span
                className={`h-2.5 w-2.5 rounded-full ${PILL_DOT[c]}`}
                aria-hidden
              />
              {c === "pink" ? "ימים ורודים" : "ימים צהובים"}
            </span>
            <span
              dir="ltr"
              className="mt-1 block tabular-nums text-lg font-extrabold text-ink"
            >
              {fmtAvg(summary[c])}
            </span>
            <span className="text-2xs text-ink-muted">
              {summary[`${c}Count`]} ימים
            </span>
          </div>
        ))}
      </div>
      {summary.edemaDays > 0 && (
        <p className="text-2xs text-berry">
          בצקת גומתית סומנה ב-{summary.edemaDays} ימים
        </p>
      )}
      <button type="button" onClick={share} className="btn btn-light w-full">
        <Share2 className="h-4 w-4" aria-hidden />
        <span>שיתוף סיכום לרופא/ה</span>
      </button>
      {status && <p className="text-2xs text-bluebell">{status}</p>}
    </div>
  );
}

const HEBREW_DAYS = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"];

function getFormattedDayDetails(dayOffset) {
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  const dayName = HEBREW_DAYS[d.getDay()];
  const formatted = d.toLocaleDateString("he-IL", {
    day: "numeric",
    month: "numeric",
  });

  const title =
    dayOffset === 0
      ? `היום, יום ${dayName} ${formatted}`
      : dayOffset === -1
        ? `אתמול, יום ${dayName} ${formatted}`
        : `יום ${dayName}, ${formatted}`;

  return { displayDateTitle: title, dayNameHe: dayName };
}

// One part of the check-in card, with a check mark once it's filled in.
function Section({ icon: Icon, title, hint, done, children }) {
  return (
    <section className="space-y-3 border-t border-ink/15 pt-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 font-display text-sm font-bold text-ink">
          <Icon className="h-4 w-4 text-moss" aria-hidden />
          {title}
        </h3>
        {done ? (
          <Check className="h-4 w-4 shrink-0 text-moss" aria-label="סומן" />
        ) : (
          <span className="text-2xs text-ink-muted">{hint}</span>
        )}
      </div>
      {children}
    </section>
  );
}

// Morning check-in: Zoely pill, acid and bloating in one card, with a date switcher
// for filling in past days.
export default function MorningCheckIn() {
  const { days = {} } = useCabin();
  const [dayOffset, setDayOffset] = useState(0); // 0 = today, -1 = yesterday, etc.
  const activeDateKey = dateKeyWithOffset(dayOffset);
  const activeDayData = days[activeDateKey] ?? {};

  const isToday = dayOffset === 0;
  const { displayDateTitle, dayNameHe } = getFormattedDayDetails(dayOffset);

  const pillNum = pillNumberFor(days, activeDateKey);
  const pillCol = pillNum ? pillColor(pillNum) : null;
  const pillLabel = pillNum
    ? `גלולה ${pillNum}/${PACK_SIZE} · ${PILL_COLOR_HE[pillCol]}`
    : null;
  const areas = activeDayData.bloatAreas ?? [];
  const toggleArea = (a) =>
    updateDay(activeDateKey, {
      bloatAreas: areas.includes(a)
        ? areas.filter((x) => x !== a)
        : [...areas, a],
    });

  const doneCount = morningDoneCount(activeDayData);
  const dayTag = !isToday ? ` (${dayNameHe})` : "";

  return (
    <CollapsibleCard
      id="tracking-morning"
      title={`צ׳ק-אין בוקר${dayTag}`}
      badge={`${doneCount}/3 • ${pillLabel ?? "בחרי מספר גלולה"}${activeDayData.qlaira ? " ✓" : ""}`}
      icon={Sunrise}
    >
      <div className="space-y-4">
        {/* Compact date switcher that fits 360px cleanly */}
        <div className="space-y-1.5 rounded-2xl border border-ink/15 bg-surface p-2.5 text-xs text-ink">
          <div className="flex items-center justify-between gap-1">
            <button
              type="button"
              onClick={() => setDayOffset((prev) => prev - 1)}
              aria-label="יום קודם"
              title="יום קודם"
              className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl border border-ink/15 bg-paper text-ink-soft transition-colors hover:bg-ink/5"
            >
              <ChevronRight className="h-5 w-5" aria-hidden />
            </button>

            <div className="flex min-w-0 flex-1 items-center justify-center gap-1.5 text-center font-bold">
              <Calendar className="h-4 w-4 shrink-0 text-moss" aria-hidden />
              <span
                className={`truncate ${
                  isToday ? "text-ink" : "text-berry"
                }`}
              >
                {displayDateTitle}
              </span>
            </div>

            <button
              type="button"
              disabled={dayOffset >= 0}
              onClick={() => setDayOffset((prev) => Math.min(0, prev + 1))}
              aria-label="יום הבא"
              title="יום הבא"
              className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl border border-ink/15 bg-paper text-ink-soft transition-colors hover:bg-ink/5 disabled:opacity-35"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden />
            </button>
          </div>
          <p className="flex items-center justify-center gap-1.5 text-2xs text-ink-muted">
            <CalendarDays className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span>אפשר לחזור לימים קודמים ולהשלים גלולה, חומציות ונפיחות</span>
          </p>
        </div>

        {!isToday && (
          <div className="flex items-start gap-2 rounded-xl border border-berry/40 bg-berry/10 p-3 text-xs font-semibold text-berry">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <span>
              את נמצאת בעריכת נתוני עבר ({displayDateTitle}). הסימון יעודכן
              רטרואקטיבית לתאריך זה.
            </span>
          </div>
        )}

        {/* 1. Zoely pill */}
        <Section
          icon={Pill}
          title="גלולת זואלי"
          hint="+4 מטבעות"
          done={activeDayData.qlaira}
        >
          <div className="flex items-center justify-between gap-3 rounded-xl border border-ink/15 bg-surface p-3 text-xs">
            {pillNum ? (
              <span
                className={`flex items-center gap-2 font-bold ${PILL_TEXT[pillCol]}`}
              >
                <span
                  className={`h-3 w-3 shrink-0 rounded-full ${PILL_DOT[pillCol]}`}
                  aria-hidden
                />
                <span>
                  {activeDayData.qlaira
                    ? "נלקחה"
                    : isToday
                      ? "היום"
                      : "לא סומנה"}
                  : גלולה{" "}
                  <span dir="ltr" className="tabular-nums">
                    {pillNum}/{PACK_SIZE}
                  </span>{" "}
                  ({PILL_COLOR_HE[pillCol]})
                </span>
              </span>
            ) : (
              <span className="font-semibold text-berry">
                איזו גלולה את לוקחת היום? בחרי את המספר מהחפיסה
              </span>
            )}
            <label className="flex shrink-0 items-center gap-1.5 text-2xs text-ink-muted">
              {pillNum ? "תיקון:" : "מספר:"}
              <select
                aria-label="מספר הגלולה בחפיסה"
                value={activeDayData.pillSet ?? ""}
                onChange={(e) =>
                  updateDay(activeDateKey, {
                    pillSet: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                className="min-h-11 rounded-xl border border-ink/20 bg-paper px-2 py-1 text-xs font-bold text-ink"
              >
                <option value="">{pillNum ?? "-"}</option>
                {Array.from({ length: PACK_SIZE }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            {!activeDayData.qlaira && isToday && (
              <button
                type="button"
                onClick={triggerInAppPillReminder}
                className="btn btn-light"
              >
                <Bell className="h-4 w-4" aria-hidden />
                <span>הקפץ תזכורת</span>
              </button>
            )}
            <button
              type="button"
              aria-pressed={!!activeDayData.qlaira}
              onClick={() =>
                updateDay(
                  activeDateKey,
                  { qlaira: !activeDayData.qlaira },
                  activeDayData.qlaira ? -4 : 4,
                )
              }
              className={activeDayData.qlaira ? "btn btn-light" : "btn"}
            >
              {activeDayData.qlaira ? (
                <>
                  <Check className="h-4 w-4" aria-hidden />
                  <span>נלקחה</span>
                </>
              ) : (
                <>
                  <Pill className="h-4 w-4" aria-hidden />
                  <span>סמני שלקחתי</span>
                </>
              )}
            </button>
          </div>
        </Section>

        {/* 2. Morning acid check */}
        <Section
          icon={Flame}
          title="חומציות בוקר"
          hint="1 = רגוע • 5 = צורב · +2 מטבעות"
          done={!!activeDayData.acid}
        >
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((lvl) => (
              <button
                key={lvl}
                type="button"
                aria-pressed={activeDayData.acid === lvl}
                onClick={() =>
                  updateDay(
                    activeDateKey,
                    { acid: lvl },
                    activeDayData.acid ? 0 : 2,
                  )
                }
                className="choice flex-1"
              >
                <span dir="ltr" className="tabular-nums">
                  {lvl}
                </span>
              </button>
            ))}
          </div>
          {activeDayData.acid >= 4 && (
            <p className="flex items-start gap-2 rounded-xl border border-berry/40 bg-berry/10 p-3 text-xs text-berry">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              <span>
                החומציות גבוהה, מומלץ להתחיל עם מאפין פולנטה רך להרגעת הקיבה.
              </span>
            </p>
          )}
        </Section>

        {/* 3. Morning bloating, compared later against the pill color */}
        <Section
          icon={Droplet}
          title="נפיחות בוקר"
          hint={`1 = בלי • 5 = נפוחה מאוד · לפני אוכל ושתייה · +${BLOAT_REWARD} מטבעות`}
          done={!!activeDayData.bloat}
        >
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((lvl) => (
              <button
                key={lvl}
                type="button"
                aria-pressed={activeDayData.bloat === lvl}
                onClick={() =>
                  updateDay(
                    activeDateKey,
                    { bloat: lvl },
                    activeDayData.bloat ? 0 : BLOAT_REWARD,
                  )
                }
                className="choice flex-1"
              >
                <span dir="ltr" className="tabular-nums">
                  {lvl}
                </span>
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <p className="text-xs text-ink-soft">איפה מרגישים את זה?</p>
            <div className="flex flex-wrap gap-2">
              {BLOAT_AREAS.map((a) => (
                <button
                  key={a}
                  type="button"
                  aria-pressed={areas.includes(a)}
                  onClick={() => toggleArea(a)}
                  className="choice"
                >
                  {a}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs text-ink-soft">
              בדיקת בצקת: לוחצים בעדינות מעל הקרסול 5 שניות. נשאר שקע בעור?
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                [true, "כן, נשאר שקע"],
                [false, "לא נשאר שקע"],
              ].map(([val, label]) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={activeDayData.edema === val}
                  onClick={() =>
                    updateDay(activeDateKey, {
                      edema: activeDayData.edema === val ? undefined : val,
                    })
                  }
                  className="choice"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <BloatSummary />
        </Section>
      </div>
    </CollapsibleCard>
  );
}
