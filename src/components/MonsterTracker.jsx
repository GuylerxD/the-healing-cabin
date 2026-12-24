import { TriangleAlert, Moon, Lightbulb } from "lucide-react";
import { useCabin, useToday, updateToday, sweetWeekKey } from "../store";
import {
  MONSTER_LIMIT,
  SNACK_BY_ID,
  isClash,
  snackWeekStats,
} from "../lib/snackBank";

const SIZES = [
  [1, "פחית שלמה", "500 מ״ל"],
  [0.5, "חצי פחית", "250 מ״ל לכוס עם קרח"],
];
const LATE_HOUR = 14; // caffeine after early afternoon hurts sleep and cortisol

// Weekly Monster count (a half can counts 0.5), part of the snack-bank weekly bonus.
export default function MonsterTracker() {
  const { days = {} } = useCabin();
  const today = useToday();
  const { monster } = snackWeekStats(days, sweetWeekKey());
  const late =
    today.monster && today.monsterAt && new Date(today.monsterAt).getHours() >= LATE_HOUR;

  const set = (size) =>
    updateToday(
      today.monster === size
        ? { monster: undefined, monsterAt: undefined }
        : { monster: size, monsterAt: Date.now() },
    );

  return (
    <div className="space-y-3 text-right" dir="rtl">
      <div className="flex items-center justify-between">
        <span className="text-xs text-ink-soft">השבוע (עד {MONSTER_LIMIT} פחיות):</span>
        <span className="flex gap-1.5" aria-label={`${monster} מתוך ${MONSTER_LIMIT} פחיות השבוע`}>
          {Array.from({ length: Math.max(MONSTER_LIMIT, Math.ceil(monster)) }).map(
            (_, i) => {
              const fill = Math.min(1, Math.max(0, monster - i));
              return (
                <span
                  key={i}
                  className={`relative h-7 w-4 overflow-hidden rounded-md border ${
                    i >= MONSTER_LIMIT ? "border-berry" : "border-ink/20"
                  } bg-ink/5`}
                >
                  <span
                    className={`absolute inset-x-0 bottom-0 ${
                      i >= MONSTER_LIMIT ? "bg-berry" : "bg-lime-400/70"
                    }`}
                    style={{ height: `${fill * 100}%` }}
                  />
                </span>
              );
            },
          )}
        </span>
      </div>

      <div className="space-y-1.5">
        <p className="text-xs text-ink-soft">היום:</p>
        <div className="grid grid-cols-2 gap-2">
          {SIZES.map(([size, label, hint]) => (
            <button
              key={size}
              type="button"
              aria-pressed={today.monster === size}
              onClick={() => set(size)}
              className={`rounded-2xl py-2.5 text-xs font-bold transition active:scale-95 ${
                today.monster === size
                  ? "bg-moss text-paper shadow-lg shadow-moss/30"
                  : "bg-ink/5 text-ink-soft hover:bg-ink/10"
              }`}
            >
              {label}
              <span className="block text-2xs font-normal opacity-80">{hint}</span>
            </button>
          ))}
        </div>
      </div>

      {monster > MONSTER_LIMIT && (
        <p className="flex items-start gap-2 rounded-2xl border border-berry/40 bg-berry/10 p-3 text-xs text-berry">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          עברת השבוע את {MONSTER_LIMIT} הפחיות. בפעם הבאה אפשר לנסות סודה קרה עם
          לימון ונענע.
        </p>
      )}

      {late && (
        <p className="flex items-start gap-2 rounded-2xl border border-moss/30 bg-moss/10 p-3 text-xs text-moss">
          <Moon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          קפאין אחרי הצהריים פוגע בשינה ומעלה קורטיזול. בפעם הבאה עדיף לשתות עד
          השעה {LATE_HOUR}:00.
        </p>
      )}

      {isClash(today) && (
        <p className="flex items-start gap-2 rounded-2xl border border-berry/40 bg-berry/10 p-3 text-xs text-berry">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          הערב סומן גם {SNACK_BY_ID[today.snack].label}. בערבי מונסטר עדיף במבה
          קלאסית, דובונים או נשנוש ביתי.
        </p>
      )}

      <p className="flex items-start gap-2 text-2xs text-ink-muted">
        <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
        חצי פחית לכוס עם קרח, ואת השאר למחר או לחלוק עם גיא. כוס מים גדולה ליד
        כל פחית.
      </p>
    </div>
  );
}
