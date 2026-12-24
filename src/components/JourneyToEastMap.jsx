import { useMemo, useState } from "react";
import {
  Compass,
  Footprints,
  MapPin,
  Sparkles,
  Navigation,
  Check,
} from "lucide-react";
import { useCabin, setCabin, todayKey } from "../store";
import {
  KM_PER_MINUTE,
  stepsToKm,
  totalLoggedSteps,
  JOURNEY_WAYPOINTS,
  TOTAL_JOURNEY_KM,
  getCurrentWaypoint,
} from "../lib/pedometer";

const STEP_LOG_REWARD = 4; // coins, once per day
const MAX_DAILY_STEPS = 100000;

export default function JourneyToEastMap() {
  const { walkingMinutes = 65, days = {} } = useCabin();
  const todaySteps = days[todayKey()]?.steps ?? null;
  const allSteps = useMemo(() => totalLoggedSteps(days), [days]);

  const totalKm = useMemo(
    () =>
      Number(
        (walkingMinutes * KM_PER_MINUTE + stepsToKm(allSteps)).toFixed(1),
      ),
    [walkingMinutes, allSteps],
  );

  const [stepsInput, setStepsInput] = useState("");
  const [savedFlash, setSavedFlash] = useState(false);

  // Mi Fitness shows the day's running total, so this replaces today's count
  // instead of adding to it — updating it later in the day is safe.
  const saveTodaySteps = (e) => {
    e.preventDefault();
    const n = Math.round(Number(stepsInput));
    if (!Number.isFinite(n) || n < 0 || n > MAX_DAILY_STEPS) return;
    setCabin((s) => {
      const k = todayKey();
      const day = s.days[k] ?? {};
      const firstLog = day.steps == null && n > 0;
      return {
        ...s,
        coins: s.coins + (firstLog ? STEP_LOG_REWARD : 0),
        days: { ...s.days, [k]: { ...day, steps: n } },
      };
    });
    setStepsInput("");
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 2000);
  };
  const progressPct = Math.min(
    100,
    Math.round((totalKm / TOTAL_JOURNEY_KM) * 100),
  );
  const { current, next } = useMemo(
    () => getCurrentWaypoint(totalKm),
    [totalKm],
  );

  const addWalkMinutes = (mins) => {
    setCabin((s) => ({
      ...s,
      walkingMinutes: (s.walkingMinutes || 0) + mins,
      coins: s.coins + 4,
    }));
  };

  return (
    <section className="glass space-y-3 p-4 text-right" dir="rtl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-bluebell/20 text-bluebell">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-bold text-ink text-base">
              המסע למזרח: בדרך לקוריאה ויפן
            </h3>
            <p className="text-xs text-ink-muted">
              צעדים מהטלפון ודקות הליכה הופכים לקילומטרים במסע
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-bluebell/15 px-3 py-1 text-xs font-bold text-bluebell">
          <Footprints className="h-3.5 w-3.5" />
          <span>{totalKm} ק״מ</span>
        </div>
      </div>

      {/* Progress & Current Position Info */}
      <div className="rounded-2xl bg-ink/5 p-4 space-y-2 border border-ink/10 text-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-ink font-semibold">
            <MapPin className="h-4 w-4 text-berry" />
            <span>
              מיקום נוכחי: {current.emoji} {current.name}
            </span>
          </div>
          {next ? (
            <span className="text-ink-muted">
              עוד {(next.km - totalKm).toFixed(1)} ק״מ ל-{next.name}
            </span>
          ) : (
            <span className="text-bluebell font-bold">
              הגעת ליעד הסופי ביפן! 🌸
            </span>
          )}
        </div>

        {/* Journey Progress Bar */}
        <div
          className="h-2.5 overflow-hidden rounded-full bg-ink/10"
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-moss transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <div className="flex justify-between text-2xs text-ink-muted">
          <span>
            {walkingMinutes} דק' הליכה
            {allSteps > 0 && ` · ${allSteps.toLocaleString("he-IL")} צעדים`}
          </span>
          <span>{progressPct}% מהמסע הושלם</span>
        </div>
      </div>

      {/* Visual Waypoint Nodes */}
      <div className="relative pt-2 pb-1">
        <div className="grid grid-cols-6 gap-1 text-center">
          {JOURNEY_WAYPOINTS.map((wp) => {
            const isVisited = totalKm >= wp.km;
            const isCurrent = current.id === wp.id;
            return (
              <div key={wp.id} className="flex flex-col items-center">
                <span className="text-base">{wp.emoji}</span>
                <span
                  className={`mt-1 text-2xs truncate max-w-full font-medium ${
                    isCurrent
                      ? "text-berry font-bold"
                      : isVisited
                        ? "text-bluebell"
                        : "text-ink-muted/60"
                  }`}
                >
                  {wp.name.split(" ")[0]}
                </span>
                <span className="text-2xs text-ink-muted/70">{wp.km} ק״מ</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Daily steps from the phone's step counter (Mi Fitness etc.) */}
      <form
        onSubmit={saveTodaySteps}
        className="space-y-2 border-t border-ink/10 pt-3 text-xs"
      >
        <label htmlFor="today-steps" className="block text-ink-soft">
          כמה צעדים עשית היום? (המספר מאפליקציית הצעדים בטלפון)
        </label>
        <div className="flex gap-2">
          <input
            id="today-steps"
            type="number"
            inputMode="numeric"
            min="0"
            max={MAX_DAILY_STEPS}
            step="1"
            value={stepsInput}
            onChange={(e) => setStepsInput(e.target.value)}
            placeholder={
              todaySteps != null
                ? `היום: ${todaySteps.toLocaleString("he-IL")}`
                : "למשל 6500"
            }
            className="min-w-0 flex-1 rounded-xl border border-ink/10 bg-ink/5 px-3 py-1.5 text-ink placeholder:text-ink-muted/70 focus:border-moss focus:outline-none"
          />
          <button
            type="submit"
            disabled={stepsInput === ""}
            className="flex items-center gap-1 rounded-xl bg-bluebell/80 px-3 py-1.5 font-bold text-paper transition active:scale-95 disabled:opacity-40"
          >
            {savedFlash ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Footprints className="h-3.5 w-3.5" />
            )}
            <span>{todaySteps != null ? "עדכון" : "שמירה"}</span>
          </button>
        </div>
        {todaySteps != null && (
          <p className="text-2xs text-ink-muted">
            היום נשמרו {todaySteps.toLocaleString("he-IL")} צעדים (≈
            {stepsToKm(todaySteps).toFixed(1)} ק״מ). אפשר לעדכן שוב בערב — המספר
            יוחלף, לא יתווסף.
          </p>
        )}
      </form>

      {/* Quick Walk Log action */}
      <div className="flex items-center justify-between border-t border-ink/10 pt-3 text-xs">
        <span className="text-ink-soft">השלמת אימון הליכה עכשיו?</span>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => addWalkMinutes(15)}
            className="flex items-center gap-1 rounded-xl bg-ink/10 px-2.5 py-1.5 text-ink text-xs hover:bg-ink/20 transition active:scale-95"
          >
            <Sparkles className="h-3 w-3 text-bluebell" />
            <span>+15 דק' (+1.2 ק״מ)</span>
          </button>
          <button
            type="button"
            onClick={() => addWalkMinutes(25)}
            className="flex items-center gap-1 rounded-xl bg-moss px-2.5 py-1.5 text-paper text-xs font-bold transition active:scale-95"
          >
            <Navigation className="h-3 w-3" />
            <span>+25 דק' קיי-פופ (+2 ק״מ)</span>
          </button>
        </div>
      </div>
    </section>
  );
}
