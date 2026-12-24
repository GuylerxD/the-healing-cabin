import { useState } from "react";
import {
  ShieldCheck,
  Check,
  Gift,
  Coins,
  Footprints,
  Soup,
  TriangleAlert,
} from "lucide-react";
import {
  useCabin,
  useToday,
  updateToday,
  isWeekBonusWindow,
  claimSnackBonus,
  sweetWeekKey,
} from "../store";
import {
  SNACKS,
  SNACK_BY_ID,
  SNACK_WEEK_BONUS,
  MONSTER_LIMIT,
  isClash,
  snackWeekStats,
} from "../lib/snackBank";
import CoinAmount from "./CoinAmount";

// Evening quests: [field, label, hint, coins, icon]
const QUESTS = [
  [
    "snackBowl",
    "העברתי לקערית מראש",
    "השקית הגדולה נשארת סגורה במטבח",
    2,
    Soup,
  ],
  [
    "snackWalk",
    "10 דקות הליכה אחרי הנשנוש",
    "מכניס את הסוכר לשרירים ומונע קפיצת אינסולין ואגירת נתרן",
    3,
    Footprints,
  ],
  [
    "sweetTimingQuest",
    "מגן הגלוקוז: אכלתי אחרי ארוחה עם חלבון",
    "חלבון לפני הנשנוש משטח את קפיצת הסוכר ב-PCOS",
    5,
    ShieldCheck,
  ],
];

function Dots({ count, limit }) {
  return (
    <span className="flex justify-center gap-1" aria-hidden>
      {Array.from({ length: Math.max(limit, count) }).map((_, i) => (
        <span
          key={i}
          className={`h-1.5 w-1.5 rounded-full ${
            i >= limit ? "bg-berry" : i < count ? "bg-moss" : "bg-ink/15"
          }`}
        />
      ))}
    </span>
  );
}

export default function SnackBank() {
  const { days = {}, snackBonusClaimedWeek } = useCabin();
  const today = useToday();
  const [claimed, setClaimed] = useState(0);
  const wk = sweetWeekKey();
  const stats = snackWeekStats(days, wk);
  const chosen = SNACK_BY_ID[today.snack];
  const canClaim =
    isWeekBonusWindow() && snackBonusClaimedWeek !== wk && stats.onPlan;

  const choose = (id) =>
    updateToday({ snack: today.snack === id ? undefined : id });

  const claim = () => {
    const bonus = claimSnackBonus();
    if (bonus > 0) {
      setClaimed(bonus);
      setTimeout(() => setClaimed(0), 5000);
    }
  };

  return (
    <div className="space-y-4 text-right" dir="rtl">
      {/* Tonight's snack + weekly counts */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-ink">מה מנשנשים הערב?</span>
          <span className="text-ink-muted">השבוע: {stats.logged} ערבים מתועדים</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {SNACKS.map((s) => {
            const count = stats.counts[s.id];
            const selected = today.snack === s.id;
            const over = s.limit != null && count > s.limit;
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={selected}
                onClick={() => choose(s.id)}
                className={`space-y-1 rounded-2xl border px-2 py-2.5 text-center transition active:scale-95 ${
                  s.id === "none" ? "col-span-2" : ""
                } ${
                  selected
                    ? "border-moss bg-moss/25 text-ink ring-2 ring-moss shadow-lg shadow-moss/20"
                    : "border-ink/10 bg-ink/5 text-ink-soft hover:bg-ink/10"
                }`}
              >
                <span className="block text-xs font-bold">
                  {s.emoji} {s.label}
                </span>
                {s.limit != null ? (
                  <>
                    <span
                      className={`block text-2xs ${over ? "font-bold text-berry" : "text-ink-muted"}`}
                    >
                      {count}/{s.limit} השבוע
                    </span>
                    <Dots count={count} limit={s.limit} />
                  </>
                ) : (
                  <span className="block text-2xs text-ink-muted">
                    {count} ערבים השבוע
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {chosen?.portion && (
        <p className="rounded-2xl bg-ink/5 p-3 text-xs text-ink-soft">
          <strong className="text-ink">הכמות הערב: </strong>
          {chosen.portion}
        </p>
      )}

      {chosen && chosen.limit != null && stats.counts[chosen.id] > chosen.limit && (
        <p className="flex items-start gap-2 rounded-2xl border border-berry/40 bg-berry/10 p-3 text-xs text-berry">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          עברת השבוע את המכסה של {chosen.label}. אפשר לבחור הערב סוג אחר מהתוכנית.
        </p>
      )}

      {isClash(today) && (
        <p className="flex items-start gap-2 rounded-2xl border border-berry/40 bg-berry/10 p-3 text-xs text-berry">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          היום כבר היה מונסטר. בערבי מונסטר עדיף במבה קלאסית, דובונים או נשנוש
          ביתי, ולא {chosen.label}.
        </p>
      )}

      {/* Evening quests, once a snack was logged */}
      {chosen && chosen.id !== "none" && (
        <div className="space-y-2">
          {QUESTS.map(([field, label, hint, coins, Icon]) => {
            const done = !!today[field];
            return (
              <button
                key={field}
                type="button"
                aria-pressed={done}
                onClick={() =>
                  updateToday({ [field]: !done }, done ? -coins : coins)
                }
                className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-3 py-2.5 text-right transition ${
                  done
                    ? "border-bluebell/50 bg-bluebell/15 text-bluebell"
                    : "border-ink/10 bg-ink/5 text-ink hover:bg-ink/[0.08]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0 text-moss" aria-hidden />
                  <span>
                    <span className="block text-xs font-bold">
                      {label} · <CoinAmount amount={`+${coins}`} />
                    </span>
                    <span className="block text-2xs text-ink-soft">{hint}</span>
                  </span>
                </span>
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border ${
                    done ? "border-bluebell bg-bluebell text-paper" : "border-ink/20 bg-ink/5"
                  }`}
                  aria-hidden
                >
                  {done && <Check className="h-4 w-4" />}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Weekly bonus */}
      <div className="space-y-2 rounded-2xl border border-ink/10 bg-ink/5 p-3 text-2xs">
        <p className="flex items-center gap-1.5 font-bold text-ink">
          <Gift className="h-3.5 w-3.5 text-moss" aria-hidden />
          בונוס שבוע בתוכנית: <CoinAmount amount={`+${SNACK_WEEK_BONUS}`} /> במוצ״ש
        </p>
        <ul className="space-y-0.5 text-ink-soft">
          <li>{stats.over.length === 0 ? "✓" : "✗"} כל סוג בתוך המכסה שלו</li>
          <li>
            {stats.monster <= MONSTER_LIMIT ? "✓" : "✗"} עד {MONSTER_LIMIT} פחיות
            מונסטר (השבוע: {stats.monster})
          </li>
          <li>{stats.clashDays === 0 ? "✓" : "✗"} בלי מונסטר וחטיף מלוח באותו ערב</li>
          <li>
            {stats.logged >= 3 ? "✓" : "…"} לפחות 3 ערבים מתועדים (גם ״ערב בלי
            נשנוש״ נחשב)
          </li>
        </ul>
        {canClaim && (
          <button
            type="button"
            onClick={claim}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-bluebell/40 bg-bluebell/15 px-3 py-1.5 text-xs font-bold text-bluebell transition hover:bg-bluebell/25 active:scale-95"
          >
            <Gift className="h-3.5 w-3.5" aria-hidden />
            איסוף <CoinAmount amount={`+${SNACK_WEEK_BONUS}`} />
          </button>
        )}
        {!canClaim && snackBonusClaimedWeek !== wk && (
          <p className="text-ink-muted">
            אם שכחת לאסוף במוצ״ש, הבונוס יתווסף אוטומטית בתחילת השבוע הבא.
          </p>
        )}
        {claimed > 0 && (
          <p className="flex items-center gap-1.5 font-bold text-bluebell">
            <Coins className="h-4 w-4" aria-hidden />
            הבונוס נאסף לחדר של מוצ׳י וצ׳ארלי! 🎉
          </p>
        )}
      </div>

      <p className="text-2xs text-ink-muted">
        הכללים והכמויות המלאים נמצאים בכרטיס ״מדריכים״ בתחתית הטאב.
      </p>
    </div>
  );
}
