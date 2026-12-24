import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X, ChevronRight, ChevronLeft, PlayCircle, Timer, Check } from "lucide-react";
import CoinAmount from "./CoinAmount";
import { GLUTE_COOLDOWN, GLUTE_WARMUP, GLUTE_WORKOUTS } from "../data/walkingPad";
import { gluteExercises } from "../lib/walkingPad";
import { formatClock, useNow, useWakeLock, vibrate } from "../lib/timerHooks";

// Full-screen guided glute workout: one screen per exercise, big buttons (used from the floor),
// a set counter, a 5-second hold timer and an automatic rest timer. Keeps the screen on.
export default function GlutePlayer({ variant, stage, hasBand, reward, onFinish, onClose }) {
  const gentle = variant === "gentle";
  const exercises = gentle ? [] : gluteExercises(variant, stage, hasBand);
  const steps = [
    { kind: "warmup" },
    ...exercises.map((e) => ({ kind: "exercise", e })),
    { kind: "cooldown" },
  ];

  const [step, setStep] = useState(0);
  const [set, setSet] = useState(1);
  const [reps, setReps] = useState(0);
  const [restEnd, setRestEnd] = useState(null);
  const [holdEnd, setHoldEnd] = useState(null);
  const now = useNow(restEnd != null || holdEnd != null, 200);
  useWakeLock(true);

  // Hold finished: count the rep
  useEffect(() => {
    if (holdEnd == null) return;
    const id = setTimeout(() => {
      setHoldEnd(null);
      setReps((r) => r + 1);
      vibrate(120);
    }, Math.max(0, holdEnd - Date.now()));
    return () => clearTimeout(id);
  }, [holdEnd]);

  // Rest finished: next set
  useEffect(() => {
    if (restEnd == null) return;
    const id = setTimeout(() => {
      setRestEnd(null);
      setSet((s) => s + 1);
      setReps(0);
      vibrate([150, 80, 150]);
    }, Math.max(0, restEnd - Date.now()));
    return () => clearTimeout(id);
  }, [restEnd]);

  // Lock page scroll behind the overlay
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const goTo = (i) => {
    setStep(Math.max(0, Math.min(steps.length - 1, i)));
    setSet(1);
    setReps(0);
    setRestEnd(null);
    setHoldEnd(null);
  };

  const close = () => {
    if (step === 0 || window.confirm("לצאת מהאימון? ההתקדמות באימון הזה לא תישמר.")) {
      onClose();
    }
  };

  const current = steps[step];
  const title = gentle ? "חימום ונשימות" : GLUTE_WORKOUTS[variant].title;

  // Portal: the card's backdrop-filter would otherwise trap position:fixed inside it
  return createPortal(
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-paper text-right"
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="mx-auto max-w-md space-y-4 px-4 pb-[calc(2rem+env(safe-area-inset-bottom))] pt-[calc(1rem+env(safe-area-inset-top))]">
        <header className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-2xs font-semibold text-moss">🍑 {title}</p>
            <p className="text-xs text-ink-muted">
              שלב {step + 1} מתוך {steps.length}
            </p>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="סגירת האימון"
            className="rounded-2xl border border-ink/15 bg-ink/10 p-2.5 text-ink transition active:scale-95"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </header>

        <div className="flex gap-1" aria-hidden>
          {steps.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 flex-1 rounded-full ${
                i < step ? "bg-bluebell" : i === step ? "bg-moss" : "bg-ink/10"
              }`}
            />
          ))}
        </div>

        {current.kind === "exercise" ? (
          <ExerciseStep
            e={current.e}
            index={step}
            count={exercises.length}
            set={set}
            reps={reps}
            now={now}
            restEnd={restEnd}
            holdEnd={holdEnd}
            onHold={() => setHoldEnd(Date.now() + current.e.hold * 1000)}
            onSetDone={() => {
              if (set < current.e.sets) setRestEnd(Date.now() + current.e.rest * 1000);
              else goTo(step + 1);
            }}
            onSkipRest={() => {
              setRestEnd(null);
              setSet((s) => s + 1);
              setReps(0);
            }}
          />
        ) : (
          <ListStep
            heading={current.kind === "warmup" ? "חימום קצר ועדין" : "סיום ושחרור"}
            note={
              current.kind === "warmup"
                ? "מיד אחרי ההליכון? סבב אחד קצר מספיק (כדקה)."
                : "כל הכבוד! עוד שתי דקות של רוגע וסיימת."
            }
            items={current.kind === "warmup" ? GLUTE_WARMUP : GLUTE_COOLDOWN}
          />
        )}

        <nav className="flex gap-2 pt-2">
          {step > 0 && (
            <button
              type="button"
              onClick={() => goTo(step - 1)}
              className="flex items-center justify-center gap-1 rounded-2xl border border-ink/15 bg-ink/5 px-4 py-3 text-sm font-semibold text-ink transition active:scale-95"
            >
              <ChevronRight className="h-4 w-4" aria-hidden />
              הקודם
            </button>
          )}
          {step < steps.length - 1 ? (
            <button
              type="button"
              onClick={() => goTo(step + 1)}
              className={`flex flex-1 items-center justify-center gap-1 rounded-2xl py-3 text-sm font-bold transition active:scale-95 ${
                current.kind === "exercise"
                  ? "border border-ink/15 bg-ink/5 text-ink-soft"
                  : "bg-moss text-paper"
              }`}
            >
              {current.kind === "exercise" ? "דלגי לתרגיל הבא" : "הבא"}
              <ChevronLeft className="h-4 w-4" aria-hidden />
            </button>
          ) : (
            <button
              type="button"
              onClick={onFinish}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-bluebell py-3 text-sm font-bold text-paper transition active:scale-95"
            >
              <Check className="h-4 w-4" aria-hidden />
              סיימתי את האימון · <CoinAmount amount={`+${reward}`} />
            </button>
          )}
        </nav>
      </div>
    </div>,
    document.body,
  );
}

function ListStep({ heading, note, items }) {
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-extrabold text-ink">{heading}</h2>
      <p className="text-xs text-bluebell">{note}</p>
      <ul className="space-y-2">
        {items.map((it) => (
          <li key={it.name} className="rounded-2xl border border-ink/10 bg-ink/5 p-3">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-base font-bold text-ink">{it.name}</span>
              <span className="shrink-0 text-xs font-semibold text-moss">{it.amount}</span>
            </div>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">{it.how}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ExerciseStep({
  e,
  index,
  count,
  set,
  reps,
  now,
  restEnd,
  holdEnd,
  onHold,
  onSetDone,
  onSkipRest,
}) {
  const resting = restEnd != null;
  const holding = holdEnd != null;
  const totalReps = e.reps * (e.perSide ? 2 : 1);
  const countReps = e.hold != null; // holds are counted by the hold button
  const repsDone = countReps && reps >= totalReps;
  const side = e.perSide ? (reps < e.reps ? "צד ראשון" : "צד שני") : null;
  const isHoldOnly = e.hold && e.reps === 1;

  return (
    <section className="space-y-4">
      <div>
        <p className="text-xs text-ink-muted">
          תרגיל {index} מתוך {count}
        </p>
        <h2 className="text-2xl font-extrabold leading-tight text-ink">{e.name}</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">{e.how}</p>
      </div>

      <div className="flex flex-wrap gap-1.5 text-xs font-semibold">
        <span className="rounded-full bg-moss/15 px-2.5 py-1 text-moss">{e.sets} סטים</span>
        <span className="rounded-full bg-moss/15 px-2.5 py-1 text-moss">
          {isHoldOnly ? `החזקה ${e.hold} שנ׳` : `${e.reps} חזרות${e.perSide ? " לכל צד" : ""}`}
        </span>
        {e.hold && !isHoldOnly && (
          <span className="rounded-full bg-moss/15 px-2.5 py-1 text-moss">
            החזקה {e.hold} שנ׳ בכל חזרה
          </span>
        )}
        <span className="rounded-full bg-ink/10 px-2.5 py-1 text-ink-soft">מנוחה {e.rest} שנ׳</span>
      </div>

      {/* Set dots */}
      <div className="flex items-center gap-2">
        <span className="text-lg font-bold text-ink">
          סט {set} מתוך {e.sets}
        </span>
        <div className="flex gap-1" aria-hidden>
          {Array.from({ length: e.sets }, (_, i) => (
            <span
              key={i}
              className={`h-2.5 w-2.5 rounded-full ${
                i + 1 < set ? "bg-bluebell" : i + 1 === set ? "bg-moss" : "bg-ink/15"
              }`}
            />
          ))}
        </div>
      </div>

      {resting ? (
        <div className="space-y-3 rounded-3xl border border-bluebell/40 bg-bluebell/10 p-5 text-center">
          <p className="flex items-center justify-center gap-1.5 text-sm font-bold text-bluebell">
            <Timer className="h-4 w-4" aria-hidden />
            מנוחה — נושמות לאט
          </p>
          <p className="font-mono text-5xl font-extrabold text-ink" aria-live="polite">
            {formatClock((restEnd - now) / 1000)}
          </p>
          <button
            type="button"
            onClick={onSkipRest}
            className="rounded-2xl border border-ink/15 bg-ink/5 px-4 py-2 text-sm font-semibold text-ink transition active:scale-95"
          >
            דלגי על המנוחה
          </button>
        </div>
      ) : (
        <>
          {countReps && (
            <div className="space-y-2 text-center">
              <button
                type="button"
                onClick={onHold}
                disabled={holding || repsDone}
                className={`mx-auto flex h-36 w-36 flex-col items-center justify-center rounded-full border-4 transition active:scale-95 ${
                  holding
                    ? "border-moss bg-moss/20 text-ink"
                    : repsDone
                      ? "border-bluebell/50 bg-bluebell/10 text-bluebell"
                      : "border-moss/60 bg-ink/5 text-ink"
                }`}
              >
                {holding ? (
                  <span className="font-mono text-5xl font-extrabold" aria-live="polite">
                    {Math.max(0, Math.ceil((holdEnd - now) / 1000))}
                  </span>
                ) : repsDone ? (
                  <Check className="h-12 w-12" aria-hidden />
                ) : (
                  <>
                    <span className="text-lg font-bold">החזקה</span>
                    <span className="text-sm text-ink-soft">{e.hold} שניות</span>
                  </>
                )}
              </button>
              <p className="text-sm text-ink-soft" aria-live="polite">
                {isHoldOnly
                  ? repsDone
                    ? "ההחזקה הושלמה"
                    : "לחצי כשאת למעלה בגשר"
                  : `חזרה ${Math.min(reps, totalReps)} מתוך ${totalReps}${side && !repsDone ? ` · ${side}` : ""}`}
              </p>
            </div>
          )}
          <button
            type="button"
            onClick={onSetDone}
            className={`w-full rounded-2xl py-4 text-base font-extrabold transition active:scale-95 ${
              !countReps || repsDone
                ? "bg-moss text-paper shadow-lg shadow-moss/20"
                : "border border-ink/15 bg-ink/5 text-ink"
            }`}
          >
            {set < e.sets ? "סיימתי סט — למנוחה" : "סיימתי את התרגיל"}
          </button>
        </>
      )}

      <a
        href={`https://www.youtube.com/results?search_query=${encodeURIComponent(e.youtubeQuery)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-1.5 text-xs font-semibold text-moss underline-offset-2 hover:underline"
      >
        <PlayCircle className="h-4 w-4" aria-hidden />
        איך עושים? סרטון ביוטיוב
      </a>
    </section>
  );
}
