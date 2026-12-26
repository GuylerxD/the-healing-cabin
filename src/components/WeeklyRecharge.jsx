import { Check, RefreshCw } from "lucide-react";
import { RECHARGE_AREAS } from "../data/weeklyRecharge";
import { WEEKLY_RECHARGE_REWARD, weeklyIdea } from "../lib/weeklyRecharge";
import {
  completeWeeklyRecharge,
  swapWeeklyRecharge,
  useCabin,
} from "../store";
import CoinAmount from "./CoinAmount";

const AREA_LABEL = Object.fromEntries(
  RECHARGE_AREAS.map((a) => [a.id, a.label]),
);

export default function WeeklyRecharge() {
  const cabin = useCabin();
  const idea = weeklyIdea(cabin);
  if (!idea) return null;

  const done = !!cabin.weeklyRecharge?.done;
  const areaLabel = AREA_LABEL[idea.area] ?? idea.area;

  return (
    <div className="space-y-4 text-right" dir="rtl">
      {/* Top row: area chip, active minutes, quiet swap button */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-soft px-2.5 py-0.5 text-2xs font-semibold text-moss">
            {areaLabel}
          </span>
          <span className="text-2xs text-ink-muted">
            <span dir="ltr" className="tabular-nums">
              {idea.minutes}
            </span>{" "}
            דק׳
          </span>
        </div>

        {!done && (
          <button
            type="button"
            onClick={swapWeeklyRecharge}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-2xl px-2.5 text-xs font-semibold text-ink-muted transition-colors hover:text-ink"
          >
            <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span>רעיון אחר</span>
          </button>
        )}
      </div>

      {/* When done, the card badge reads "בוצע השבוע", so show the idea title quietly here */}
      <div className="space-y-1">
        {done && (
          <p className="text-sm font-semibold text-ink">{idea.title}</p>
        )}
        <p className="text-xs leading-relaxed text-ink-soft">{idea.intro}</p>
      </div>

      {/* What is needed */}
      {idea.needs?.length > 0 && (
        <div className="space-y-1.5">
          <h3 className="text-xs font-bold text-ink">מה צריך</h3>
          <ul className="space-y-1 pr-4 text-xs leading-relaxed text-ink-soft list-disc">
            {idea.needs.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Numbered steps */}
      <div className="space-y-2">
        <h3 className="text-xs font-bold text-ink">צעדים</h3>
        <ol className="space-y-2">
          {idea.steps.map((step, idx) => (
            <li key={idx} className="flex items-start gap-2.5 text-xs leading-relaxed text-ink">
              <span
                dir="ltr"
                className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-soft text-2xs font-bold text-moss tabular-nums"
              >
                {idx + 1}
              </span>
              <span className="min-w-0 flex-1">{step}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* Practical tips */}
      {idea.tips?.length > 0 && (
        <div className="space-y-1.5 rounded-2xl border border-line bg-soft/60 p-3">
          <h3 className="text-xs font-bold text-ink">טיפים קטנים</h3>
          <ul className="space-y-1 pr-4 text-2xs leading-relaxed text-ink-soft list-disc">
            {idea.tips.map((tip, idx) => (
              <li key={idx}>{tip}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Bottom completion button */}
      {done ? (
        <div className="flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl border border-line bg-soft px-4 py-2 text-sm font-semibold text-bluebell">
          <Check className="h-4 w-4 shrink-0" aria-hidden />
          <span>בוצע השבוע</span>
        </div>
      ) : (
        <button
          type="button"
          onClick={completeWeeklyRecharge}
          className="btn w-full"
        >
          <Check className="h-4 w-4 shrink-0" aria-hidden />
          <span>
            עשיתי (<CoinAmount amount={`+${WEEKLY_RECHARGE_REWARD}`} />)
          </span>
        </button>
      )}
    </div>
  );
}
