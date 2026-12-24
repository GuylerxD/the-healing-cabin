import {
  Beef,
  Flame,
  Trophy,
  Droplets,
  Sparkles,
  Undo2,
  Check,
  Zap,
  Lightbulb,
  BookOpen,
} from "lucide-react";
import { updateToday, useCabin, useToday, sweetWeekKey } from "../store";
import { SNACK_BY_ID, MONSTER_LIMIT, snackWeekStats } from "../lib/snackBank";
import CollapsibleCard from "../components/CollapsibleCard";
import SnackBank from "../components/SnackBank";
import MonsterTracker from "../components/MonsterTracker";
import WaterTracker from "../components/WaterTracker";
import SaltGuide from "../components/SaltGuide";
import { WATER_GOAL_ML, waterMlOf, liters } from "../lib/water";
import CoinAmount from "../components/CoinAmount";

const PROTEIN_ADDS = [
  { label: "🐟 דג", grams: 25 },
  { label: "🥚 2 ביצים", grams: 12 },
  { label: "🧈 טופו", grams: 15 },
  { label: "🥣 יוגורט / קוטג'", grams: 15 },
];

// Evening routine: [field, label, hint, coins]
const EVENING = [
  [
    "earlyDinner",
    "סיימתי ארוחת ערב 3 שעות לפני השינה",
    "שומר מצרבת וריפלוקס",
    4,
  ],
  [
    "calfRaises",
    "פמפום שוקיים: 2–3 דקות הרמת עקבים מול המחשב",
    "מפעיל את שריר הסולאוס ומזרים את הלימפה",
    2,
  ],
  [
    "legsUp",
    "רגליים מורמות 5–15 דקות לפני השינה",
    "על כרית או על הקיר, מעל גובה הלב, עם נשיפות ארוכות",
    3,
  ],
];

export default function Nutrition() {
  const { proteinGoal = 110, calorieGoal = 1650, days = {} } = useCabin();
  const today = useToday();
  const week = snackWeekStats(days, sweetWeekKey());
  const tonight = SNACK_BY_ID[today.snack];

  const protein = today.protein ?? 0;
  const calories = today.calories ?? 0;
  const waterMl = waterMlOf(today);
  const eveningDone = EVENING.filter(([field]) => today[field]).length;

  const proteinPct = Math.min(100, Math.round((protein / proteinGoal) * 100));
  const caloriePct = Math.min(100, Math.round((calories / calorieGoal) * 100));


  // Quick protein adds are logged per day so the last one can be undone.
  const quickProtein = today.quickProtein ?? [];
  const handleQuickProtein = (grams) =>
    updateToday({
      protein: protein + grams,
      quickProtein: [...quickProtein, grams],
    });
  const handleUndoQuickProtein = () => {
    if (!quickProtein.length) return;
    const last = quickProtein[quickProtein.length - 1];
    updateToday({
      protein: Math.max(0, protein - last),
      quickProtein: quickProtein.slice(0, -1),
    });
  };

  return (
    <div className="space-y-1 text-right" dir="rtl">
      {/* 1. Nutrition Dashboard: Calories & Protein Progress Bars */}
      <CollapsibleCard
        id="nutrition-protein-bar"
        title="דשבורד תזונה יומי ומדדים"
        badge={`${calories} קק״ל • ${protein}ג׳ חלבון`}
        icon={Flame}
      >
        <div className="space-y-4">
          {/* Calories Progress Bar (Goal: 1600 - 1700 kcal) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-berry flex items-center gap-1.5">
                <Flame className="h-4 w-4" />
                <span>מד קלוריות יומי</span>
              </span>
              <span className="text-ink-soft">
                <span dir="ltr" className="tabular-nums">
                  <strong>{calories}</strong> / {calorieGoal}
                </span>{" "}
                קק״ל (יעד{" "}
                <span dir="ltr" className="tabular-nums">
                  1600-1700
                </span>
                )
              </span>
            </div>
            <div
              className="h-3 overflow-hidden rounded-full bg-ink/10"
              role="progressbar"
              aria-valuenow={caloriePct}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  caloriePct >= 100
                    ? "bg-berry"
                    : "bg-moss"
                }`}
                style={{ width: `${caloriePct}%` }}
              />
            </div>
          </div>

          {/* Protein Progress Bar (Goal: 100g - 120g) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-bluebell flex items-center gap-1.5">
                <Beef className="h-4 w-4" />
                <span>מד חלבון יומי</span>
              </span>
              <span className="text-ink-soft">
                <span dir="ltr" className="tabular-nums">
                  <strong>{protein}</strong> / {proteinGoal}
                </span>{" "}
                גרם (יעד{" "}
                <span dir="ltr" className="tabular-nums">
                  100-120
                </span>
                ג׳)
              </span>
            </div>
            <div
              className="h-3 overflow-hidden rounded-full bg-ink/10"
              role="progressbar"
              aria-valuenow={proteinPct}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-bluebell transition-all duration-300"
                style={{ width: `${proteinPct}%` }}
              />
            </div>
            <p className="text-2xs text-ink-muted pt-0.5">
              {proteinPct >= 100
                ? "הגעת ליעד החלבון הגבוה! 🎉 שומר על מסת שריר וממתן אינסולין ב-PCOS"
                : "חלבון ושומן בריא בכל ארוחה מאטים ספיגת סוכר ומאזנים את התיאבון"}
            </p>
          </div>

          {/* Quick protein buttons */}
          <div className="border-t border-ink/15 pt-2.5">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-2xs text-ink-muted">
                הוספה מהירה של חלבון:
              </span>
              {quickProtein.length > 0 && (
                <button
                  type="button"
                  onClick={handleUndoQuickProtein}
                  className="inline-flex min-h-11 items-center gap-1 text-2xs text-ink-muted hover:text-ink"
                >
                  <Undo2 className="h-3 w-3" />
                  <span>
                    ביטול +{quickProtein[quickProtein.length - 1]}ג׳ אחרון
                  </span>
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {PROTEIN_ADDS.map(({ label, grams }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => handleQuickProtein(grams)}
                  className="btn btn-light flex-col gap-0.5 py-2 text-xs"
                >
                  {label}
                  <span className="block font-sans text-2xs font-normal text-ink-muted">
                    +{grams}ג׳
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </CollapsibleCard>

      {/* 2. שתייה היום: 3 בקבוקי מים + מונסטר */}
      <CollapsibleCard
        id="nutrition-water"
        title="שתייה היום: מים ומונסטר"
        badge={`${liters(waterMl)} / ${liters(WATER_GOAL_ML)} ליטר • מונסטר ${week.monster}/${MONSTER_LIMIT} השבוע`}
        icon={Droplets}
      >
        <WaterTracker />
        <div className="space-y-3 border-t border-ink/15 pt-3">
          <p className="flex items-center gap-2 text-sm font-bold text-ink">
            <Zap className="h-4 w-4 text-moss" aria-hidden />
            משקאות אנרגיה: מונסטר
          </p>
          <MonsterTracker />
        </div>
      </CollapsibleCard>

      {/* 3. קופת הנשנושים השבועית (id kept from the old sweet bank so collapse state stays) */}
      <CollapsibleCard
        id="nutrition-sweet-bank"
        title="קופת הנשנושים השבועית"
        badge={
          tonight
            ? `הערב: ${tonight.emoji} ${tonight.label} • ${week.logged} ערבים השבוע`
            : `מה מנשנשים הערב? • ${week.logged} ערבים השבוע`
        }
        icon={Sparkles}
      >
        <SnackBank />
      </CollapsibleCard>
      {/* 4. שגרת ערב: מצרבות, נוזלים ושינה */}
      <CollapsibleCard
        id="nutrition-reflux"
        title="שגרת ערב: מצרבות, נוזלים ושינה"
        badge={`${eveningDone}/${EVENING.length} הושלמו`}
        icon={Trophy}
      >
        <div className="space-y-2">
          {EVENING.map(([field, label, hint, coins]) => {
            const done = !!today[field];
            return (
              <button
                key={field}
                type="button"
                aria-pressed={done}
                onClick={() => updateToday({ [field]: !done }, done ? -coins : coins)}
                className="choice flex w-full items-center justify-between gap-3 px-4 py-3 text-right"
              >
                <span>
                  {label}
                  <span
                    className={`block text-2xs font-normal ${
                      done ? "text-surface" : "text-ink-muted"
                    }`}
                  >
                    {hint} • <CoinAmount amount={`+${coins}`} />
                  </span>
                </span>
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border ${
                    done ? "border-surface bg-surface text-moss" : "border-ink/25 bg-paper"
                  }`}
                  aria-hidden
                >
                  {done && <Check className="h-4 w-4" />}
                </span>
              </button>
            );
          })}
          <p className="flex items-start gap-2 pt-1 text-2xs text-ink-muted">
            <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
            אימון כוח או הליכה נמרצת: לסיים 2–3 שעות לפני השינה. בשעות המאוחרות
            רק תנועה עדינה ומתיחות.
          </p>
        </div>
      </CollapsibleCard>

      {/* 5. מדריכים: מלחים ונשנושים (קריאה בלבד) */}
      <CollapsibleCard
        id="nutrition-salt-guide"
        title="מדריכים: מלחים, נוזלים ונשנושים"
        badge="אשלגן ונתרן ל-PCOS • כללי הנשנושים והכמויות"
        icon={BookOpen}
      >
        <SaltGuide />
      </CollapsibleCard>
    </div>
  );
}