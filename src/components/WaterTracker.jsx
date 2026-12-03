import { CheckCircle2, Undo2, Moon, Lightbulb, Clock } from "lucide-react";
import { useToday, updateToday } from "../store";
import CoinAmount from "./CoinAmount";
import {
  BOTTLE_ML,
  WATER_GOAL_ML,
  WATER_MIN_ML,
  WATER_REWARD,
  BOTTLES,
  waterMlOf,
  waterGoalPaid,
  liters,
  waterTimingHint,
} from "../lib/water";

const ADDS = [
  [250, "כוס", "250 מ״ל"],
  [300, "כוס ליד משקה", "קפה, מונסטר או תה"],
  [BOTTLE_ML, "בקבוק מלא", "750 מ״ל"],
];

export default function WaterTracker() {
  const today = useToday();
  const ml = waterMlOf(today);
  const log = today.waterLog ?? [];
  const paid = waterGoalPaid(today);

  const add = (amount) => {
    const next = ml + amount;
    const reward = !paid && next >= WATER_MIN_ML;
    updateToday(
      {
        waterMl: next,
        waterLog: [...log, amount],
        ...(reward ? { waterGoalPaid: true } : {}),
      },
      reward ? WATER_REWARD : 0,
    );
  };

  const undo = () => {
    if (!log.length) return;
    updateToday({
      waterMl: Math.max(0, ml - log[log.length - 1]),
      waterLog: log.slice(0, -1),
    });
  };

  const hint = waterTimingHint(ml);

  return (
    <div className="space-y-3" dir="rtl">
      {/* 3 bottles */}
      <div className="grid grid-cols-3 gap-2">
        {BOTTLES.map(([label, by], i) => {
          const fill = Math.min(1, Math.max(0, (ml - i * BOTTLE_ML) / BOTTLE_ML));
          return (
            <div key={label} className="flex flex-col items-center gap-1">
              <div className="relative h-20 w-12 overflow-hidden rounded-b-2xl rounded-t-xl border border-sky-400/40 bg-white/5">
                <div
                  className="absolute inset-x-0 bottom-0 bg-sky-400/50 transition-all duration-500"
                  style={{ height: `${fill * 100}%` }}
                />
                <span className="absolute inset-0 flex items-center justify-center text-2xs font-bold text-moon">
                  {Math.round(fill * 100)}%
                </span>
              </div>
              <span className="text-xs font-bold text-moon">{label}</span>
              <span className="text-2xs text-muted">עד {by}:00</span>
            </div>
          );
        })}
      </div>

      <p className="text-center text-xs text-soft">
        <strong className="text-moon">{liters(ml)} ל׳</strong> מתוך {liters(WATER_GOAL_ML)} ל׳
        (יעד 2–2.5 ל׳)
      </p>

      {/* Quick adds */}
      <div className="grid grid-cols-3 gap-2">
        {ADDS.map(([amount, label, hint]) => (
          <button
            key={amount}
            type="button"
            onClick={() => add(amount)}
            className="rounded-2xl bg-white/5 px-1 py-2 text-xs font-bold text-moon transition hover:bg-white/10 active:scale-95"
          >
            + {label}
            <span className="block text-2xs font-normal text-muted">{hint}</span>
          </button>
        ))}
      </div>
      {log.length > 0 && (
        <button
          type="button"
          onClick={undo}
          className="flex items-center gap-1 text-2xs text-muted hover:text-moon"
        >
          <Undo2 className="h-3 w-3" aria-hidden />
          ביטול {log[log.length - 1]} מ״ל אחרון
        </button>
      )}

      {ml >= WATER_MIN_ML ? (
        <p className="flex items-center gap-1.5 text-xs font-semibold text-mint">
          <CheckCircle2 className="h-4 w-4" aria-hidden />
          {ml >= WATER_GOAL_ML
            ? "שלושת הבקבוקים מלאים, כל הכבוד! 🎉"
            : "עברת 2 ליטר! 🎉"}{" "}
          <CoinAmount amount={`+${WATER_REWARD}`} />
        </p>
      ) : hint === "late" ? (
        <p className="flex items-start gap-2 rounded-2xl border border-lilac/30 bg-lilac/10 p-3 text-xs text-lilac">
          <Moon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          כבר ערב: לא כדאי להשלים עכשיו כמות גדולה לפני השינה. מחר מתחילים
          מבקבוק הבוקר.
        </p>
      ) : hint?.behind ? (
        <p className="flex items-start gap-2 rounded-2xl bg-white/5 p-3 text-xs text-soft">
          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" aria-hidden />
          לפי השעה כדאי לסיים עכשיו את {hint.behind}.
        </p>
      ) : null}

      <p className="flex items-start gap-2 text-2xs text-muted">
        <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
        במקום ויטמינצ׳יק או מיץ: סודה קרה עם לימון, נענע או פירות יער קפואים.
        בקבוק עם קשית בהישג יד עוזר לשתות בלי לשים לב.
      </p>
    </div>
  );
}
