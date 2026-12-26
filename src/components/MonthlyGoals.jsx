import { useState } from "react";
import { Check, ChevronLeft, Gift } from "lucide-react";
import {
  AREAS,
  GOAL_BY_ID,
  MONTH_BONUS,
  daysLeftInMonth,
  goalProgress,
  goalReward,
} from "../lib/monthlyGoals";
import {
  claimMonthlyGoal,
  swapMonthlyGoal,
  todayKey,
  toggleGoalMark,
  useCabin,
  useToday,
} from "../store";
import CoinAmount from "./CoinAmount";
import RechargeIdea from "./RechargeIdea";

const HEBREW_MONTHS = [
  "ינואר",
  "פברואר",
  "מרץ",
  "אפריל",
  "מאי",
  "יוני",
  "יולי",
  "אוגוסט",
  "ספטמבר",
  "אוקטובר",
  "נובמבר",
  "דצמבר",
];

const hebrewMonthName = (ym) => {
  const m = Number(ym?.slice(5, 7));
  return HEBREW_MONTHS[m - 1] ?? ym ?? "";
};

const AREA_LABEL = Object.fromEntries(AREAS.map((a) => [a.id, a.label]));

export default function MonthlyGoals({ onNavigate }) {
  const cabin = useCabin();
  const today = useToday();
  const [confirmSwapId, setConfirmSwapId] = useState(null);

  const mg = cabin.monthlyGoals;
  const plan = mg?.plan;
  if (!plan) return null;

  const daysLeft = daysLeftInMonth(todayKey());
  const doneCount = plan.goals.filter(
    (g) => g.paid || goalProgress(cabin, g) >= g.target,
  ).length;
  const totalCount = plan.goals.length;
  const recentHistory = [...(mg.history ?? [])].reverse().slice(0, 6);

  const handleSwapClick = (goalId) => {
    if (confirmSwapId === goalId) {
      swapMonthlyGoal(goalId);
      setConfirmSwapId(null);
    } else {
      setConfirmSwapId(goalId);
    }
  };

  return (
    <section className="space-y-4 text-right" dir="rtl">
      {/* Header */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <h3 className="font-display text-base text-ink">
              {hebrewMonthName(plan.month)}
            </h3>
            <span className="text-xs text-ink-muted">
              {daysLeft === 1 ? (
                "יום אחרון לחודש"
              ) : (
                <>
                  נשארו{" "}
                  <span dir="ltr" className="tabular-nums">
                    {daysLeft}
                  </span>{" "}
                  ימים
                </>
              )}
            </span>
          </div>

          <span className="shrink-0 rounded-full border border-line bg-surface px-2.5 py-0.5 text-xs font-semibold text-ink-soft">
            <span dir="ltr" className="tabular-nums">
              {doneCount}/{totalCount}
            </span>
          </span>
        </div>

        <p className="text-2xs leading-relaxed text-ink-muted">
          היעדים מתחדשים ב-1 לכל חודש והרמות מתאימות את עצמן לקצב שלך.
        </p>

        {plan.short ? (
          <p className="rounded-xl border border-line bg-soft/60 px-3 py-2 text-2xs text-ink-soft">
            חימום קצר לימים האחרונים של החודש, כדי להיכנס לעניינים בנחת.
          </p>
        ) : (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-line bg-soft/60 px-3 py-2 text-2xs text-ink-soft">
            <span>
              {plan.bonusPaid
                ? "בונוס השלמת כל היעדים החודש נאסף"
                : "השלמת כל היעדים החודש מזכה בבונוס"}
            </span>
            {!plan.bonusPaid && (
              <span className="font-bold text-honey">
                <CoinAmount amount={`+${MONTH_BONUS}`} />
              </span>
            )}
          </div>
        )}
      </div>

      {/* Goals list */}
      <div className="divide-y divide-line">
        {plan.goals.map((goal) => {
          const def = GOAL_BY_ID[goal.id];
          if (!def) return null;

          const progress = goalProgress(cabin, goal);
          const collected = !!goal.paid;
          const ready = !collected && progress >= goal.target;
          const running = !collected && !ready;
          const pct = Math.min(
            100,
            Math.round((progress / Math.max(1, goal.target)) * 100),
          );
          const reward = goalReward(goal.level);
          const markedToday = !!today.goalMarks?.[goal.id];
          const isConfirmingSwap = confirmSwapId === goal.id;

          return (
            <div
              key={goal.id}
              className={`space-y-2.5 py-3.5 first:pt-0 last:pb-0 ${
                ready ? "border-r-4 border-r-moss pr-3" : ""
              }`}
            >
              {/* Meta row: area + level + reward */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-2xs">
                <div className="flex items-center gap-1.5">
                  <span className="rounded-full bg-soft px-2 py-0.5 font-semibold text-moss">
                    {AREA_LABEL[def.area] ?? def.area}
                  </span>
                  <span className="text-ink-muted">
                    רמה{" "}
                    <span dir="ltr" className="tabular-nums">
                      {goal.level + 1}
                    </span>
                  </span>
                </div>

                {!ready && !collected && (
                  <span className="font-semibold text-honey">
                    <CoinAmount amount={`+${reward}`} />
                  </span>
                )}
              </div>

              {/* Title & desc */}
              <div className="space-y-0.5">
                <h4 className="font-display text-sm text-ink">{def.title}</h4>
                <p className="text-2xs leading-relaxed text-ink-muted">
                  {def.desc}
                </p>
              </div>

              {/* Progress bar */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-2xs text-ink-soft">
                  <span>
                    <strong dir="ltr" className="tabular-nums text-ink">
                      {progress}/{goal.target}
                    </strong>{" "}
                    {def.unit}
                  </span>
                </div>
                <div
                  className="h-2 overflow-hidden rounded-full"
                  role="progressbar"
                  aria-valuenow={Math.min(progress, goal.target)}
                  aria-valuemin={0}
                  aria-valuemax={goal.target}
                  aria-label={def.title}
                >
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      collected ? "bg-bluebell" : "bg-moss"
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              {/* Recharge idea picker inside the recharge goal */}
              {goal.id === "recharge" && !collected && <RechargeIdea />}

              {/* Action row */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  {collected && (
                    <span className="inline-flex min-h-11 items-center gap-1 text-xs font-bold text-bluebell">
                      <Check className="h-4 w-4 shrink-0" aria-hidden />
                      <span>הושג</span>
                    </span>
                  )}

                  {ready && (
                    <button
                      type="button"
                      onClick={() => claimMonthlyGoal(goal.id)}
                      className="btn px-3 text-xs"
                    >
                      <Gift className="h-3.5 w-3.5 shrink-0" aria-hidden />
                      <span>
                        אספי <CoinAmount amount={`+${reward}`} />
                      </span>
                    </button>
                  )}

                  {!collected && def.manual && (
                    <button
                      type="button"
                      aria-pressed={markedToday}
                      onClick={() => toggleGoalMark(goal.id)}
                      className="choice px-3 text-xs"
                    >
                      {markedToday && (
                        <Check className="h-3.5 w-3.5 shrink-0" aria-hidden />
                      )}
                      <span>עשיתי היום</span>
                    </button>
                  )}

                  {running && def.card && onNavigate && (
                    <button
                      type="button"
                      onClick={() => onNavigate(def.card[0], def.card[1])}
                      className="inline-flex min-h-11 items-center gap-1 px-1 text-xs font-semibold text-moss hover:underline"
                    >
                      <span>למעבר לסימון</span>
                      <ChevronLeft className="h-3.5 w-3.5 shrink-0" aria-hidden />
                    </button>
                  )}
                </div>

                {running && (
                  <button
                    type="button"
                    onClick={() => handleSwapClick(goal.id)}
                    className={`inline-flex min-h-11 items-center px-1 text-2xs font-semibold transition-colors ${
                      isConfirmingSwap
                        ? "text-berry"
                        : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    {isConfirmingSwap
                      ? "להחליף? ההתקדמות תתחיל מהיום"
                      : "החלפה"}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Past months */}
      {recentHistory.length > 0 && (
        <div className="space-y-1.5 border-t border-line pt-3">
          <span className="block text-2xs font-semibold text-ink-muted">
            חודשים קודמים
          </span>
          <div className="flex flex-wrap gap-1.5">
            {recentHistory.map((h) => (
              <span
                key={h.month}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-2xs text-ink-soft"
              >
                <span>{hebrewMonthName(h.month)}</span>
                <span dir="ltr" className="tabular-nums font-bold text-ink">
                  {h.done}/{h.total}
                </span>
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
