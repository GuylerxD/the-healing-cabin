import { useEffect, useRef, useState } from "react";
import {
  Footprints,
  Play,
  Check,
  Undo2,
  X,
  Lock,
  Droplet,
  CalendarDays,
  Lightbulb,
  ShieldCheck,
  Sparkles,
  Leaf,
  PlayCircle,
} from "lucide-react";
import { getCabin, useCabin, useToday, updateToday, todayKey } from "../store";
import CollapsibleCard from "./CollapsibleCard";
import CoinAmount from "./CoinAmount";
import GlutePlayer from "./GlutePlayer";
import {
  GENTLE_GLUTE_REWARD,
  GLUTE_REWARD,
  GLUTE_SETUP,
  GLUTE_WORKOUTS,
  GOAL_BONUS,
  MAX_MAIN_SPEED,
  PAD_SAFETY,
  PAD_TIPS,
  SEGMENT_REWARD,
  SPEED_STEP,
  STAGES,
} from "../data/walkingPad";
import {
  answerWeekCheck,
  completeGlute,
  completeSegment,
  ensurePadInit,
  formatSpeed,
  getTodayPlan,
  gluteExercises,
  gluteMinutes,
  gluteStatus,
  nextGluteVariant,
  padMinutesOf,
  padOf,
  setHasBand,
  setPadStage,
  startPadTimer,
  stopPadTimer,
  undoGlute,
  undoSegment,
  weekCheckDue,
  weekDateKeys,
} from "../lib/walkingPad";
import { addWaterMl } from "../lib/water";
import { formatClock, useNow, useWakeLock, vibrate } from "../lib/timerHooks";

const DAY_LETTERS = ["א", "ב", "ג", "ד", "ה", "ו", "ש"];
const GLASS_ML = 250;

export default function WalkingPad({ backPainHigh = false, heavy = false, sos = false }) {
  const cabin = useCabin();
  const today = useToday();
  const pad = padOf(cabin);

  useEffect(() => {
    ensurePadInit();
  }, []);

  const plan = getTodayPlan(pad, { backPainHigh, heavy, sos });
  const done = today.pad ?? {};
  const minutes = padMinutesOf(today);
  const goalPct = Math.min(100, Math.round((minutes / plan.goal) * 100));

  const timer = pad.timer;
  const now = useNow(Boolean(timer));
  useWakeLock(Boolean(timer));
  const remaining = timer ? timer.seconds - (now - timer.start) / 1000 : 0;

  // One buzz when a segment's time is up
  const buzzed = useRef(null);
  useEffect(() => {
    if (timer && remaining <= 0 && buzzed.current !== timer.start) {
      buzzed.current = timer.start;
      vibrate([200, 100, 200]);
    }
  }, [timer, remaining]);

  const glute = gluteStatus(cabin.days);
  const checkDue = weekCheckDue(pad);

  return (
    <div className="space-y-2" dir="rtl">
      {checkDue && <WeekCheck pad={pad} />}

      <CollapsibleCard
        id="movement-pad-plan"
        defaultOpen
        title="ההליכון של היום 🚶‍♀️"
        badge={`שלב ${pad.stage} · ${plan.stage.name} · ${minutes}/${plan.goal} דק׳`}
        icon={Footprints}
        headerClassName="!border-bluebell/40"
      >
        <div className="space-y-3">
          <div className="space-y-1.5">
            <p className="text-xs text-ink-soft">{plan.stage.hint}</p>
            <div
              className="h-2 overflow-hidden rounded-full bg-ink/10"
              role="progressbar"
              aria-valuenow={minutes}
              aria-valuemin={0}
              aria-valuemax={plan.goal}
              aria-label="דקות הליכה היום"
            >
              <div
                className="h-full rounded-full bg-bluebell transition-all"
                style={{ width: `${goalPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-2xs text-ink-muted">
              <span>
                {minutes} מתוך {plan.goal} דק׳
              </span>
              {today.padGoalPaid ? (
                <span className="font-bold text-bluebell">היעד הושג 🎉</span>
              ) : (
                <span className="inline-flex items-center gap-1">
                  ביעד: בונוס <CoinAmount amount={`+${GOAL_BONUS}`} />
                </span>
              )}
            </div>
          </div>

          {plan.capped && (
            <p className="rounded-xl border border-bluebell/30 bg-bluebell/10 px-3 py-2 text-2xs font-semibold text-bluebell">
              {plan.gentle
                ? "הותאם להיום: קצב עדין עד 3 קמ״ש והמרכזי מתקצר ל-10 דק׳ 💆‍♀️"
                : "הנשימה כבדה היום — כל המקטעים בקצב עדין עד 3 קמ״ש 🫁"}
            </p>
          )}

          {done.postMeal != null && !today.padGoalPaid && (
            <p className="flex items-center gap-1.5 text-2xs text-bluebell">
              <Leaf className="h-3.5 w-3.5 shrink-0" aria-hidden />
              המקטע שאחרי האוכל בוצע — גם ביום עמוס זה כבר יום מוצלח.
            </p>
          )}

          <div className="space-y-2">
            {plan.segments.map((seg) => (
              <SegmentCard
                key={seg.id}
                seg={seg}
                stageNum={pad.stage}
                doneMinutes={done[seg.id]}
                waterLogged={Boolean(today.padWater?.[seg.id])}
                timer={timer?.segId === seg.id ? timer : null}
                otherTimer={Boolean(timer) && timer.segId !== seg.id}
                remaining={remaining}
                goal={plan.goal}
                gluteToday={seg.id === "main" && glute.recommended && !plan.gentle}
              />
            ))}
          </div>
        </div>
      </CollapsibleCard>

      <GluteCard pad={pad} glute={glute} gentle={plan.gentle} />

      <WeekCard pad={pad} days={cabin.days} glute={glute} />

      <CollapsibleCard
        id="movement-pad-tips"
        title="טיפים ובטיחות על ההליכון"
        badge="יציבה, נעליים, מבחן הדיבור"
        icon={Lightbulb}
      >
        <ul className="list-disc space-y-1.5 pr-4 text-xs leading-relaxed text-ink-soft">
          {PAD_TIPS.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <div className="rounded-2xl border border-berry/30 bg-berry/10 p-3">
          <p className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-berry">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
            בטיחות
          </p>
          <ul className="list-disc space-y-1 pr-4 text-xs leading-relaxed text-ink-soft">
            {PAD_SAFETY.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      </CollapsibleCard>
    </div>
  );
}

function SegmentCard({
  seg,
  stageNum,
  doneMinutes,
  waterLogged,
  timer,
  otherTimer,
  remaining,
  goal,
  gluteToday,
}) {
  const locked = seg.role === "locked";
  const isDone = doneMinutes != null;
  const running = Boolean(timer);

  const finish = () => {
    // Stopped by the timer: log the minutes actually walked; otherwise the planned minutes
    const walked = running
      ? Math.max(1, Math.round((timer.seconds - Math.max(0, remaining)) / 60))
      : seg.minutes;
    completeSegment(seg.id, walked, goal);
  };

  const logWater = () => {
    addWaterMl(GLASS_ML);
    const day = getCabin().days[todayKey()] ?? {};
    updateToday({ padWater: { ...(day.padWater ?? {}), [seg.id]: true } });
  };

  return (
    <article
      className={`rounded-2xl border p-3 transition ${
        isDone
          ? "border-bluebell/40 bg-bluebell/10"
          : running
            ? "border-moss/60 bg-moss/10 ring-2 ring-moss/30"
            : locked
              ? "border-dashed border-ink/15 bg-ink/[0.02] opacity-60"
              : "border-ink/10 bg-ink/5"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h4 className="flex items-center gap-1.5 text-sm font-bold text-ink">
            <span aria-hidden>{seg.emoji}</span>
            {seg.title}
            {seg.role === "choice" && (
              <span className="rounded-full bg-moss/15 px-2 py-0.5 text-2xs font-semibold text-moss">
                בוקר או ערב
              </span>
            )}
          </h4>
          <p className="text-2xs text-ink-muted">{seg.when}</p>
        </div>
        <div className="shrink-0 text-left">
          <span className="block text-sm font-bold text-ink">{seg.minutes} דק׳</span>
          <span className="block text-2xs font-semibold text-bluebell" dir="ltr">
            {formatSpeed(seg.speed)} קמ״ש
          </span>
        </div>
      </div>

      <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">{seg.focus}</p>
      {seg.note && !locked && <p className="mt-1 text-2xs text-berry">{seg.note}</p>}
      {gluteToday && !isDone && (
        <p className="mt-1 text-2xs font-semibold text-moss">
          🍑 היום גם תוספת ישבן — אחרי המקטע הזה
        </p>
      )}

      {locked ? (
        <p className="mt-2 flex items-center gap-1.5 text-2xs text-ink-muted">
          <Lock className="h-3.5 w-3.5" aria-hidden />
          ייפתח בשלב {stageNum + 1}
        </p>
      ) : isDone ? (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1 text-xs font-bold text-bluebell">
            <Check className="h-4 w-4" aria-hidden />
            בוצע · {doneMinutes} דק׳
          </span>
          {waterLogged ? (
            <span className="text-2xs text-ink-muted">💧 כוס נרשמה</span>
          ) : (
            <button
              type="button"
              onClick={logWater}
              className="flex items-center gap-1 rounded-xl bg-ink/10 px-2.5 py-1 text-2xs font-semibold text-ink transition active:scale-95"
            >
              <Droplet className="h-3.5 w-3.5 text-bluebell" aria-hidden />
              שתיתי כוס מים
            </button>
          )}
          <button
            type="button"
            onClick={() => undoSegment(seg.id, goal)}
            className="mr-auto flex items-center gap-1 rounded-xl px-2 py-1 text-2xs text-ink-muted transition hover:bg-ink/5"
          >
            <Undo2 className="h-3.5 w-3.5" aria-hidden />
            ביטול
          </button>
        </div>
      ) : running ? (
        <div className="mt-2 space-y-2">
          <div className="flex items-center justify-between rounded-xl bg-ink/10 px-3 py-2">
            <span
              className={`font-mono text-2xl font-bold ${remaining <= 0 ? "text-bluebell" : "text-ink"}`}
              aria-live="polite"
            >
              {remaining <= 0 ? "הזמן נגמר 🎉" : formatClock(remaining)}
            </span>
            <span className="text-2xs text-ink-muted">
              מסך דלוק · אפשר גם לסגור את האפליקציה
            </span>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={finish}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-moss py-2 text-xs font-bold text-paper transition active:scale-95"
            >
              סיימתי · <CoinAmount amount={`+${SEGMENT_REWARD}`} />
            </button>
            <button
              type="button"
              onClick={stopPadTimer}
              aria-label="ביטול הטיימר"
              className="flex items-center justify-center rounded-2xl bg-ink/10 px-3 text-ink-muted transition active:scale-95"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-2 flex gap-2">
          <button
            type="button"
            onClick={() => startPadTimer(seg.id, seg.minutes)}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl border border-ink/15 bg-ink/5 py-2 text-xs font-semibold text-ink transition hover:bg-ink/10 active:scale-95"
          >
            <Play className="h-3.5 w-3.5 text-bluebell" aria-hidden />
            {otherTimer ? "התחלה (במקום הטיימר הפעיל)" : "התחלה עם טיימר"}
          </button>
          <button
            type="button"
            onClick={finish}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-moss py-2 text-xs font-bold text-paper transition active:scale-95"
          >
            סיימתי · <CoinAmount amount={`+${SEGMENT_REWARD}`} />
          </button>
        </div>
      )}
    </article>
  );
}

function WeekCheck({ pad }) {
  const atTop = pad.stage >= 3 && pad.mainSpeed >= MAX_MAIN_SPEED;
  const goodText =
    pad.stage < 3
      ? `עבר טוב — לשלב ${pad.stage + 1}`
      : atTop
        ? "עבר טוב — ממשיכה ככה"
        : `עבר טוב — המרכזי ל-${(pad.mainSpeed + SPEED_STEP).toFixed(1)} קמ״ש`;
  return (
    <section className="space-y-2 rounded-2xl border border-bluebell/40 bg-bluebell/10 p-3 text-right">
      <h3 className="flex items-center gap-1.5 text-sm font-bold text-bluebell">
        <Sparkles className="h-4 w-4" aria-hidden />
        בדיקת שבוע: איך הגב הגיב להליכון?
      </h3>
      <p className="text-xs leading-relaxed text-ink-soft">
        עולים שלב רק אחרי שבוע בלי כאב שמקרין לרגל ובלי החמרה למחרת. נשארים
        באותו שלב? זה לא כישלון, זה בדיוק התהליך.
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => answerWeekCheck(true)}
          className="flex-1 rounded-2xl bg-bluebell py-2 text-xs font-bold text-paper transition active:scale-95"
        >
          {goodText}
        </button>
        <button
          type="button"
          onClick={() => answerWeekCheck(false)}
          className="flex-1 rounded-2xl border border-ink/15 bg-ink/5 py-2 text-xs font-semibold text-ink transition active:scale-95"
        >
          היה כאב — נשארת בשלב
        </button>
      </div>
    </section>
  );
}

function GluteCard({ pad, glute, gentle }) {
  const [open, setOpen] = useState(false);
  const doneVariant = glute.doneToday;
  // Done today: show the workout that was done, not the next one in the rotation
  const variant = doneVariant ?? (gentle ? "gentle" : nextGluteVariant(pad));
  const isGentle = variant === "gentle";
  const exercises = isGentle ? [] : gluteExercises(variant, pad.stage, pad.hasBand);
  const mins = isGentle ? 5 : gluteMinutes(exercises);
  const reward = (v) => (v === "gentle" ? GENTLE_GLUTE_REWARD : GLUTE_REWARD);

  const status = doneVariant
    ? "בוצע היום ✓"
    : gentle
      ? "היום רק חימום ונשימות"
      : glute.recommended
        ? "מומלץ היום"
        : glute.restDay
          ? "היום מנוחה לישבן"
          : glute.weekCount >= 3
            ? "3 השבוע — מספיק"
            : "";

  return (
    <CollapsibleCard
      id="movement-pad-glutes"
      title="תוספת ישבן 🍑 (בלי ציוד)"
      badge={[
        isGentle ? "חימום ונשימות" : GLUTE_WORKOUTS[variant].title.split(" — ")[0],
        `~${mins} דק׳`,
        status,
      ]
        .filter(Boolean)
        .join(" · ")}
      icon={Sparkles}
      headerClassName={glute.recommended && !gentle ? "!border-moss/50" : ""}
    >
      <div className="space-y-3">
        {isGentle ? (
          <p className="rounded-xl border border-berry/40 bg-berry/10 p-3 text-xs leading-relaxed text-berry">
            יש היום כאב גב או מצב SOS — במקום אימון, רק חימום עדין ונשימות (כ-5
            דק׳). זה מספיק ושווה מטבעות.
          </p>
        ) : (
          <>
            <p className="text-xs leading-relaxed text-ink-soft">
              2–3 פעמים בשבוע, עם יום מנוחה ביניהן, מיד אחרי המקטע המרכזי —
              לא אחרי ארוחה (ריפלוקס). A ו-B מתחלפים לבד.
              {glute.weekCount > 0 && ` השבוע: ${glute.weekCount}/3.`}
            </p>
            <div className="rounded-2xl bg-ink/5 p-3">
              <p className="mb-1.5 text-xs font-bold text-ink">
                {GLUTE_WORKOUTS[variant].title}
              </p>
              <ol className="list-decimal space-y-1 pr-4 text-xs text-ink-soft">
                {exercises.map((e) => (
                  <li key={e.id}>
                    {e.name}{" "}
                    <span className="text-2xs text-ink-muted">
                      · {e.sets} סטים × {e.hold && e.reps === 1 ? `${e.hold} שנ׳` : e.reps}
                      {e.perSide ? " לכל צד" : ""}
                      {e.hold && e.reps > 1 ? ` (החזקה ${e.hold} שנ׳)` : ""}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </>
        )}

        <p className="text-2xs leading-relaxed text-ink-muted">{GLUTE_SETUP}</p>

        {doneVariant ? (
          <div className="flex items-center gap-2">
            <span className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-bluebell/20 py-2 text-xs font-bold text-bluebell">
              <Check className="h-4 w-4" aria-hidden />
              בוצע היום
            </span>
            <button
              type="button"
              onClick={() => undoGlute(reward(doneVariant))}
              className="flex items-center gap-1 rounded-xl px-2 py-1 text-2xs text-ink-muted transition hover:bg-ink/5"
            >
              <Undo2 className="h-3.5 w-3.5" aria-hidden />
              ביטול
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-moss px-4 py-2.5 text-xs font-bold text-paper shadow-lg shadow-moss/20 transition active:scale-95"
          >
            <PlayCircle className="h-4 w-4" aria-hidden />
            התחלת אימון מודרך · <CoinAmount amount={`+${reward(variant)}`} />
          </button>
        )}

        {!isGentle && (
          <label className="flex cursor-pointer items-center gap-2 text-2xs text-ink-muted">
            <input
              type="checkbox"
              checked={pad.hasBand}
              onChange={(e) => setHasBand(e.target.checked)}
              className="h-4 w-4 accent-moss"
            />
            יש לי גומיית בד (מחזיר את הגרסה עם הגומייה בגשר ובהרחקה)
          </label>
        )}
      </div>

      {open && (
        <GlutePlayer
          variant={variant}
          stage={pad.stage}
          hasBand={pad.hasBand}
          reward={reward(variant)}
          onFinish={() => {
            completeGlute(variant, reward(variant));
            setOpen(false);
          }}
          onClose={() => setOpen(false)}
        />
      )}
    </CollapsibleCard>
  );
}

function WeekCard({ pad, days, glute }) {
  const keys = weekDateKeys();
  const tk = todayKey();
  const total = keys.reduce((n, k) => n + padMinutesOf(days[k]), 0);
  return (
    <CollapsibleCard
      id="movement-pad-week"
      title="השבוע וההתקדמות"
      badge={`${total} דק׳ השבוע · שלב ${pad.stage}`}
      icon={CalendarDays}
    >
      <div className="grid grid-cols-7 gap-1 text-center">
        {keys.map((k, i) => {
          const m = padMinutesOf(days[k]);
          const isToday = k === tk;
          return (
            <div
              key={k}
              className={`rounded-xl py-1.5 ${isToday ? "bg-moss/15 ring-1 ring-moss/40" : "bg-ink/5"}`}
            >
              <span className="block text-2xs text-ink-muted">{DAY_LETTERS[i]}</span>
              <span className={`block text-xs font-bold ${m > 0 ? "text-bluebell" : "text-ink-muted/50"}`}>
                {m > 0 ? m : "·"}
              </span>
              <span className="block h-3 text-2xs" aria-hidden>
                {days[k]?.glute ? "🍑" : ""}
              </span>
            </div>
          );
        })}
      </div>
      <p className="text-2xs text-ink-muted">
        הדקות נכנסות גם למסע למזרח. ישבן השבוע: {glute.weekCount}/3.
      </p>

      <div className="space-y-1.5">
        <p className="text-xs font-bold text-ink">השלב שלי</p>
        <div className="flex gap-1.5" role="radiogroup" aria-label="שלב בתוכנית">
          {[1, 2, 3].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={pad.stage === n}
              onClick={() => setPadStage(n)}
              className={`flex-1 rounded-xl px-2 py-1.5 text-2xs font-semibold transition ${
                pad.stage === n ? "bg-moss text-paper" : "bg-ink/5 text-ink-soft"
              }`}
            >
              {n} · {STAGES[n].name}
            </button>
          ))}
        </div>
        {pad.stage >= 3 && (
          <p className="text-2xs text-bluebell">
            מהירות המקטע המרכזי: {pad.mainSpeed.toFixed(1)} קמ״ש (עד{" "}
            {MAX_MAIN_SPEED.toFixed(1)})
          </p>
        )}
        <p className="text-2xs text-ink-muted">
          המעבר בין השלבים קורה בבדיקת השבוע. אפשר גם לבחור כאן ידנית.
        </p>
      </div>
    </CollapsibleCard>
  );
}
