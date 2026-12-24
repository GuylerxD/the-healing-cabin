import { useState, useEffect } from "react";
import {
  Wind,
  PlayCircle,
  Flame,
  Timer,
  Sparkles,
  ShieldCheck,
  LifeBuoy,
  Compass,
  Dumbbell,
  Shuffle,
  CalendarClock,
  Zap,
  Check,
  UtensilsCrossed,
  Footprints,
} from "lucide-react";
import WalkingPad from "../components/WalkingPad";
import { updateToday, useToday, useCabin, setCabin, todayKey } from "../store";
import CastToTvButton from "../components/CastToTvButton";
import JourneyToEastMap from "../components/JourneyToEastMap";
import CollapsibleCard from "../components/CollapsibleCard";
import CoinAmount from "../components/CoinAmount";
import {
  POST_MEAL_TIP,
  SAFETY_RULES,
  WORKOUT_TYPES,
} from "../data/workoutPool";
import {
  getDailyExtras,
  getDailyWorkout,
  getTomorrowWorkout,
} from "../lib/workoutRotation";

const REWARD = 6;
const HEBREW_DAYS = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"];
const ADAPTED_NOTE = {
  back: "הותאם להיום בגלל כאב גב — אימון ממוקד הקלה 💆‍♀️",
  breathing: "הנשימה כבדה היום — האירובי הוחלף בתנועה רגועה 🫁",
};

export default function Movement() {
  const today = useToday();
  const cabin = useCabin();
  const sosMode = Boolean(cabin.sosMode);
  const heavy = !!today.heavyBreathing;
  const backPainLevel = today.backPain ?? 0;
  const isBackPainHigh = backPainLevel >= 2; // בינוני או חזק
  const done = today.workouts ?? [];

  const [dateKey, setDateKey] = useState(todayKey);
  useEffect(() => {
    const syncDate = () =>
      setDateKey((prev) => {
        const next = todayKey();
        return prev === next ? prev : next;
      });
    const id = setInterval(syncDate, 60_000);
    document.addEventListener("visibilitychange", syncDate);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", syncDate);
    };
  }, []);
  const now = new Date(`${dateKey}T12:00:00`);
  const dayNameHe = HEBREW_DAYS[now.getDay()];
  const swap = today.workoutSwap ?? 0;
  const { workout, type, adaptedReason } = getDailyWorkout(now, {
    swap,
    sos: sosMode,
    backPainHigh: isBackPainHigh,
    heavyBreathing: heavy,
  });
  const typeInfo = WORKOUT_TYPES[type];
  const dailyDoneId = `daily:${workout.id}`;
  const dailyDone = done.includes(dailyDoneId);
  const tomorrow = getTomorrowWorkout(now);
  const extras = getDailyExtras(now, workout.id);

  // Hot pad timer (10 mins = 600 secs)
  const [timerSeconds, setTimerSeconds] = useState(600);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning) return;
    const interval = setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning]);

  const toggleDone = (id) => {
    const isDone = done.includes(id);
    updateToday(
      { workouts: isDone ? done.filter((w) => w !== id) : [...done, id] },
      isDone ? -REWARD : REWARD,
    );
  };

  const formatTimer = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  // If back pain is high, prioritize back stretches and hide cardio
  const visibleWorkouts = isBackPainHigh
    ? extras.filter((w) => w.type !== "cardio")
    : extras;

  const view = cabin.movementTab === "pad" ? "pad" : "daily";
  const setView = (v) => setCabin((s) => ({ ...s, movementTab: v }));

  return (
    <div className="space-y-2">
      <div
        role="tablist"
        aria-label="סוג אימון"
        className="flex gap-1 rounded-2xl border border-ink/10 bg-ink/5 p-1"
      >
        {[
          ["daily", "אימון יומי", Dumbbell],
          ["pad", "Walking Pad", Footprints],
        ].map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={view === id}
            onClick={() => setView(id)}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-1.5 text-xs font-bold transition ${
              view === id ? "bg-moss text-paper shadow" : "text-ink-muted hover:text-ink"
            }`}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden />
            {label}
          </button>
        ))}
      </div>

      {view === "pad" ? (
        <WalkingPad backPainHigh={isBackPainHigh} heavy={heavy} sos={sosMode} />
      ) : (
      <>
      {/* Back Relief Advice Bubble when back pain is high */}
      {isBackPainHigh && (
        <section className="p-4 rounded-3xl bg-berry/10 border border-berry/50 backdrop-blur-lg space-y-3">
          <div className="flex items-center gap-2">
            <Flame className="h-5 w-5 text-berry animate-pulse" />
            <h2 className="font-bold text-berry text-base">
              המלצת חימום והקלה לגב להיום 🛋️
            </h2>
          </div>
          <p className="text-xs text-ink leading-relaxed">
            מזוהה כאב גב מוגבר היום. מומלץ להניח **כרית חמה או בקבוק חם** על הגב
            התחתון או הבטן התחתונה כדי להרפות את השרירים ולהקל על הלחץ.
          </p>

          <div className="flex items-center justify-between rounded-2xl bg-ink/10 px-4 py-3 border border-ink/10">
            <div className="flex items-center gap-2">
              <Timer className="h-5 w-5 text-bluebell" />
              <span className="font-mono text-base font-bold text-bluebell">
                {formatTimer(timerSeconds)}
              </span>
              <span className="text-xs text-ink-soft">
                טיימר כרית חמה (10 דק׳)
              </span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setTimerRunning(!timerRunning)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  timerRunning ? "bg-berry text-paper" : "bg-moss text-paper"
                }`}
              >
                {timerRunning
                  ? "השהה"
                  : timerSeconds === 0
                    ? "הסתיים 🎉"
                    : "הפעל טיימר"}
              </button>
              {timerSeconds < 600 && (
                <button
                  onClick={() => {
                    setTimerRunning(false);
                    setTimerSeconds(600);
                  }}
                  className="px-2 py-1.5 rounded-xl text-xs text-ink-muted bg-ink/5"
                >
                  איפוס
                </button>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Daily Spine-Safe Workout — rotates every day (lib/workoutRotation.js) */}
      <CollapsibleCard
        id="movement-daily-workout"
        title={
          sosMode
            ? "אימון מצב SOS מותאם אישית"
            : `אימון יום ${dayNameHe}: תנועה מותאמת לגב 🌸`
        }
        badge={[
          `${typeInfo.emoji} ${typeInfo.label} • ${workout.durationMinutes} דק׳`,
          sosMode && "SOS פעיל",
          heavy && "נשימה כבדה",
        ]
          .filter(Boolean)
          .join(" • ")}
        icon={ShieldCheck}
        headerClassName={sosMode ? "!border-berry/50" : "!border-bluebell/40"}
      >
        <div className="space-y-4">
          {/* Before the workout: breathing check and SOS mode both adapt today's workout */}
          <div className="divide-y divide-ink/10 rounded-2xl border border-ink/10 bg-ink/5 text-xs">
            <div className="flex items-center justify-between gap-3 p-3">
              <span className="flex items-center gap-2 text-ink-soft">
                <Wind className="h-4 w-4 shrink-0 text-moss" aria-hidden />
                איך הנשימה במנוחה עכשיו?
              </span>
              <button
                type="button"
                aria-pressed={heavy}
                onClick={() => updateToday({ heavyBreathing: !heavy })}
                className={`shrink-0 rounded-xl px-3 py-1.5 font-bold transition ${
                  heavy ? "bg-berry text-paper" : "bg-bluebell/20 text-bluebell"
                }`}
              >
                {heavy ? "כבדה 🫁" : "רגילה 🌿"}
              </button>
            </div>
            <div className="flex items-center justify-between gap-3 p-3">
              <span className="flex items-start gap-2 text-ink-soft">
                <LifeBuoy className="mt-0.5 h-4 w-4 shrink-0 text-moss" aria-hidden />
                <span>
                  <span className="block font-semibold text-ink">
                    מצב SOS (עייפות משמרת / אסתמה)
                  </span>
                  <span className="text-2xs text-ink-muted">
                    מתיחות עמידה עדינות של 8 דק׳, מוגן גב ואסתמה
                  </span>
                </span>
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={sosMode}
                aria-label="מצב SOS"
                onClick={() => setCabin((s) => ({ ...s, sosMode: !s.sosMode }))}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                  sosMode ? "bg-berry" : "bg-ink/20"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-paper shadow-md transition duration-200 ${
                    sosMode ? "-translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>
          {heavy && (
            <p className="rounded-2xl border border-berry/40 bg-berry/15 p-3 text-xs text-berry">
              💗 הנשימה כבדה היום — נוותר על אירובי. מתיחות עדינות זה ניצחון
              מלא, עם אותם מטבעות.
            </p>
          )}
          {ADAPTED_NOTE[adaptedReason] && (
            <p className="rounded-xl border border-bluebell/30 bg-bluebell/10 px-3 py-2 text-2xs font-semibold text-bluebell">
              {ADAPTED_NOTE[adaptedReason]}
            </p>
          )}
          <div>
            <h3 className="font-bold text-ink text-base">{workout.title}</h3>
            <p className="text-xs text-ink-soft mt-1">{workout.description}</p>
          </div>

          <div className="rounded-2xl bg-ink/5 p-3 space-y-1.5 text-xs">
            <div
              className={`flex items-center gap-2 ${sosMode ? "text-berry" : "text-bluebell"}`}
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>{workout.spineSafety}</span>
            </div>
            <div className="flex items-center gap-3 text-ink-muted">
              <span className="flex items-center gap-1"><Zap className="h-3.5 w-3.5" aria-hidden />{workout.impact}</span>
              <span className="flex items-center gap-1"><Timer className="h-3.5 w-3.5" aria-hidden />{workout.durationMinutes} דקות</span>
            </div>
          </div>

          {/* Why this helps: back + PCOS + weight + cortisol/insulin */}
          <p className="rounded-2xl border border-moss/30 bg-moss/10 p-3 text-xs leading-relaxed text-ink">
            <strong className="text-moss">למה זה טוב לך: </strong>
            {typeInfo.benefit}
          </p>

          <details className="group rounded-2xl bg-ink/5 px-3 py-2 text-xs">
            <summary className="flex cursor-pointer select-none items-center gap-1.5 font-bold text-bluebell">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
              כללי בטיחות לגב ולקורטיזול
            </summary>
            <ul className="mt-2 list-disc space-y-1 pr-4 text-ink-soft">
              {SAFETY_RULES.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          </details>

          {/* Smart TV Cast Integration */}
          <CastToTvButton
            workoutTitle={workout.title}
            youtubeQuery={workout.youtubeQuery}
          />

          <a
            href={`https://www.youtube.com/results?search_query=${encodeURIComponent(workout.youtubeQuery)}`}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold text-paper shadow-lg transition active:scale-95 ${
              sosMode ? "bg-berry shadow-berry/20" : "bg-moss shadow-moss/20"
            }`}
          >
            <PlayCircle className="h-4 w-4" />
            <span>
              {sosMode
                ? "נגן מתיחות SOS עדינות"
                : `סרטון מודרך ביוטיוב (${workout.durationMinutes} דק׳)`}
            </span>
          </a>

          <div className="flex gap-2">
            {!sosMode && !dailyDone && (
              <button
                type="button"
                onClick={() => updateToday({ workoutSwap: swap + 1 })}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl border border-ink/15 bg-ink/5 py-2 text-xs font-semibold text-ink transition hover:bg-ink/10 active:scale-95"
              >
                <Shuffle className="h-3.5 w-3.5 text-moss" />
                <span>אימון אחר</span>
              </button>
            )}
            <button
              type="button"
              aria-pressed={dailyDone}
              onClick={() => toggleDone(dailyDoneId)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-2xl py-2 text-xs font-bold transition active:scale-95 ${
                dailyDone ? "bg-bluebell/20 text-bluebell" : "bg-moss text-paper"
              }`}
            >
              {dailyDone ? (<><Check className="h-4 w-4" aria-hidden />בוצע</>) : (<>סיימתי · <CoinAmount amount={`+${REWARD}`} /></>)}
            </button>
          </div>

          <p className="flex items-start gap-1.5 text-2xs leading-relaxed text-bluebell">
            <UtensilsCrossed className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
            {POST_MEAL_TIP}
          </p>

          {!sosMode && (
            <p className="flex items-center gap-1.5 text-2xs text-ink-muted">
              <CalendarClock className="h-3.5 w-3.5 shrink-0" />
              <span>מחר: {tomorrow.title}</span>
            </p>
          )}
        </div>
      </CollapsibleCard>

      {/* Virtual Distance Pedometer: Journey to East Map (Collapsible) */}
      <CollapsibleCard
        id="movement-map"
        title="המסע למזרח: בדרך לקוריאה ויפן"
        badge="מד צעדים ומרחק"
        icon={Compass}
      >
        <JourneyToEastMap />
      </CollapsibleCard>

      {/* Extra Workouts Library (Collapsible) */}
      <CollapsibleCard
        id="movement-extra-workouts"
        title="עוד אפשרויות להיום"
        badge={`${visibleWorkouts.length} אימונים • מתחלפים כל יום`}
        icon={Dumbbell}
      >
        <div className="space-y-3 pt-1">
          {isBackPainHigh && (
            <div className="flex items-center gap-1.5 text-xs text-bluebell px-1">
              <Sparkles className="h-4 w-4" />
              <span>האימונים הותאמו להקלה ופריקת עומס מהגב 💆‍♀️</span>
            </div>
          )}
          {visibleWorkouts.map((w) => {
            const locked = heavy && w.type === "cardio";
            const recommended =
              (isBackPainHigh && w.backFocused) ||
              (heavy && w.type === "recovery");
            const t = WORKOUT_TYPES[w.type];
            const isDone = done.includes(w.id);
            return (
              <article
                key={w.id}
                className={`glass space-y-3 p-4 transition ${locked ? "opacity-40" : ""} ${
                  recommended ? "!border-bluebell/60 ring-2 ring-bluebell/30" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="block text-2xs font-semibold text-moss">
                      {t.emoji} {t.label}
                    </span>
                    <h3 className="font-bold">{w.title}</h3>
                  </div>
                  <span className="shrink-0 text-xs text-ink-muted">
                    {w.durationMinutes} דק׳
                  </span>
                </div>
                {recommended && (
                  <p className="text-xs text-bluebell">
                    {w.backFocused
                      ? "✨ ממוקד להקלה על כאבי גב"
                      : "✨ מומלץ במיוחד להיום"}
                  </p>
                )}
                {locked ? (
                  <p className="text-xs text-ink-soft">
                    נשמור לאחרי שהנשימה תירגע 🌙
                  </p>
                ) : (
                  <div className="flex gap-2">
                    <a
                      href={`https://www.youtube.com/results?search_query=${encodeURIComponent(w.youtubeQuery)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-ink/10 py-2 text-sm"
                    >
                      <PlayCircle className="h-4 w-4" aria-hidden /> לסרטון
                    </a>
                    <button
                      aria-pressed={isDone}
                      onClick={() => toggleDone(w.id)}
                      className={`flex flex-1 items-center justify-center gap-1.5 rounded-2xl py-2 text-sm font-bold transition ${
                        isDone ? "bg-bluebell/20 text-bluebell" : "bg-moss text-paper"
                      }`}
                    >
                      {isDone ? (<><Check className="h-4 w-4" aria-hidden />בוצע</>) : (<>סיימתי · <CoinAmount amount={`+${REWARD}`} /></>)}
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </CollapsibleCard>
      </>
      )}
    </div>
  );
}
