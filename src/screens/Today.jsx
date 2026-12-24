import { ChevronLeft } from "lucide-react";
import { todayKey, useCabin, useToday } from "../store";
import {
  BOTTLE_ML,
  WATER_GOAL_ML,
  WATER_MIN_ML,
  addWaterMl,
  liters,
  waterMlOf,
  waterTimingHint,
} from "../lib/water";
import { padMinutesOf } from "../lib/walkingPad";
import { latestWeight } from "../lib/weight";
import {
  eveningDoneCount,
  isMorningComplete,
  isWorkoutDoneToday,
} from "../lib/dayStatus";
import SmartBubbles from "../components/SmartBubbles";

const JOURNEY_STOPS = [
  { name: "הבית", kg: 99 },
  { name: "סיאול", kg: 80 },
  { name: "קיוטו", kg: 70 },
  { name: "טוקיו", kg: 60 },
];

// Small painted moss sprig with a berry dot for completed journal rows
function DoneSprig() {
  return (
    <svg
      width="24"
      height="18"
      viewBox="0 0 28 22"
      fill="none"
      className="shrink-0"
      aria-hidden="true"
    >
      <path
        d="M3 17C9 15 16 10 24 4"
        stroke="var(--color-moss)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M10 13C8 9 10 6 14 7C14 11 12 13 10 13Z"
        fill="var(--color-moss)"
      />
      <path
        d="M16 10C18 13 21 13 23 10C20 8 18 8 16 10Z"
        fill="var(--color-moss)"
      />
      <circle cx="22" cy="5.5" r="2.2" fill="var(--color-berry)" />
    </svg>
  );
}

function BottleIcon({ filled }) {
  return (
    <svg
      width="22"
      height="28"
      viewBox="0 0 24 32"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="9"
        y="2"
        width="6"
        height="3.5"
        rx="1"
        stroke="var(--color-ink)"
        strokeWidth="1.8"
      />
      <path
        d="M8 6h8l2 4.5V27a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 6 27V10.5L8 6z"
        stroke="var(--color-ink)"
        strokeWidth="1.8"
        fill={filled ? "var(--color-moss)" : "none"}
        fillOpacity={filled ? "0.85" : "0"}
      />
    </svg>
  );
}

export default function Today({ onNavigate, now = new Date() }) {
  const cabin = useCabin();
  const today = useToday();
  const tk = todayKey();
  const hour = now.getHours();

  const morningDone = isMorningComplete(today);
  const waterMl = waterMlOf(today);
  const waterHint = waterTimingHint(waterMl, hour);
  const waterDone = waterMl >= WATER_MIN_ML;
  const filledBottles = Math.min(3, Math.floor(waterMl / BOTTLE_ML));

  const workoutCardId =
    cabin.movementTab === "pad"
      ? "movement-pad-plan"
      : "movement-daily-workout";
  const padMinutes = padMinutesOf(today);
  const workoutDone = isWorkoutDoneToday(today);

  const walkDone = cabin.lastMochiWalk?.date === tk;
  const eveningDone = eveningDoneCount(today);
  const protein = today.protein ?? 0;
  const proteinGoal = cabin.proteinGoal ?? 110;
  const proteinDone = protein >= proteinGoal;

  const weight = latestWeight(cabin);
  const hasWeighIn = Boolean(cabin.weighIns?.length);
  const currentStopIdx = JOURNEY_STOPS.reduce(
    (idx, stop, i) => (weight <= stop.kg ? i : idx),
    0,
  );

  // Choose the single next step in priority order
  let nextStep = null;
  if (!morningDone) {
    nextStep = {
      title: "צ׳ק-אין בוקר",
      desc: "גלולה, חומציות ונפיחות. פחות מדקה.",
      cta: "להתחיל",
      tab: "tracking",
      card: "tracking-morning",
    };
  } else if (!waterDone && waterHint !== "late") {
    nextStep = {
      title: "לשתות מים",
      desc: waterHint?.behind
        ? `לפי השעה כדאי לסיים את ${waterHint.behind}.`
        : "עוד קצת כדי להגיע ליעד היומי.",
      cta: "למעקב השתייה",
      tab: "nutrition",
      card: "nutrition-water",
    };
  } else if (!workoutDone) {
    nextStep = {
      title: "תנועה קלה להיום",
      desc:
        cabin.movementTab === "pad"
          ? "כמה דקות הליכה רגועה על ההליכון."
          : "אימון קצר ומותאם לגב.",
      cta: "לאימון היום",
      tab: "movement",
      card: workoutCardId,
    };
  } else if (hour >= 18 && eveningDone < 3) {
    nextStep = {
      title: "שגרת ערב",
      desc: "ארוחה מוקדמת, פמפום שוקיים והרמת רגליים.",
      cta: "לשגרת הערב",
      tab: "nutrition",
      card: "nutrition-reflux",
    };
  }

  return (
    <div className="space-y-4 text-right" dir="rtl">
      {/* Edge-to-edge watercolor scene melting into the paper */}
      <div className="-mx-3 -mt-3 overflow-hidden">
        <img
          src={`${import.meta.env.BASE_URL}art/forest-scene.jpg`}
          alt="ציור בצבעי מים של מוצ׳י, צ׳יוואווה קטנה בשחור ולבן עם קולר ורוד, מטיילת לבדה בשביל יער מואר"
          width={1200}
          height={675}
          className="forest-scene-mask block h-[190px] w-full object-cover object-[center_60%]"
        />
      </div>

      {/* The single next step */}
      <section
        aria-labelledby="today-next-step"
        className="space-y-2 border-b border-ink/15 pb-4"
      >
        {nextStep ? (
          <>
            <span className="block text-2xs font-bold text-berry">
              הצעד הבא
            </span>
            <h2
              id="today-next-step"
              className="font-display text-2xl font-bold leading-tight text-ink"
            >
              {nextStep.title}
            </h2>
            <p className="text-sm text-ink-soft">{nextStep.desc}</p>
            <div className="pt-1">
              <button
                type="button"
                onClick={() => onNavigate(nextStep.tab, nextStep.card)}
                className="btn"
              >
                {nextStep.cta}
              </button>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-between gap-3 py-1">
            <div>
              <h2
                id="today-next-step"
                className="font-display text-2xl font-bold leading-tight text-ink"
              >
                סיימת להיום
              </h2>
              <p className="text-sm text-ink-soft">
                כל הצעדים העיקריים להיום מאחורייך. זמן לנוח.
              </p>
            </div>
            <DoneSprig />
          </div>
        )}
      </section>

      {/* Context-aware bubbles sit below the next step on Today */}
      <SmartBubbles onNavigateTab={onNavigate} activeTab="today" />

      {/* Live journal rows */}
      <div className="divide-y divide-ink/15">
        {/* Water row with 3 bottles and one-tap add */}
        <section className="space-y-2.5 py-3.5" aria-labelledby="today-water">
          <button
            type="button"
            onClick={() => onNavigate("nutrition", "nutrition-water")}
            className="flex min-h-11 w-full items-center justify-between gap-2 text-right"
          >
            <h3
              id="today-water"
              className="inline-flex items-center gap-2 font-display text-base font-bold text-ink"
            >
              <span>מים</span>
              {waterDone && <DoneSprig />}
            </h3>
            <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
              <span dir="ltr" className="tabular-nums">
                {liters(waterMl)}/{liters(WATER_GOAL_ML)}
              </span>
              <span>ליטר</span>
              <ChevronLeft className="h-4 w-4 text-ink-muted" aria-hidden />
            </span>
          </button>

          <div className="flex items-center justify-between gap-3">
            <div
              className="inline-flex items-center gap-1.5"
              aria-label={`${filledBottles} מתוך 3 בקבוקים מלאים`}
            >
              {[0, 1, 2].map((i) => (
                <BottleIcon key={i} filled={i < filledBottles} />
              ))}
            </div>
            {!waterDone && waterHint === "late" ? (
              <span className="text-xs text-ink-muted">
                כבר ערב, ממשיכים מחר בבוקר
              </span>
            ) : (
              <button
                type="button"
                onClick={() => addWaterMl(BOTTLE_ML)}
                className="btn btn-light"
              >
                + בקבוק
              </button>
            )}
          </div>
        </section>

        {/* Workout today */}
        <section className="py-2">
          <button
            type="button"
            onClick={() => onNavigate("movement", workoutCardId)}
            className="flex min-h-11 w-full items-center justify-between gap-3 py-1.5 text-right"
          >
            <div className="min-w-0">
              <h3 className="font-display text-base font-bold text-ink">
                אימון היום
              </h3>
              <p className="text-xs text-ink-muted">
                {workoutDone
                  ? padMinutes > 0
                    ? `בוצע, ${padMinutes} דק׳ על ההליכון`
                    : "בוצע היום"
                  : cabin.movementTab === "pad"
                    ? "תוכנית Walking Pad"
                    : "תנועה מותאמת לגב"}
              </p>
            </div>
            {workoutDone ? (
              <DoneSprig />
            ) : (
              <ChevronLeft
                className="h-4 w-4 shrink-0 text-ink-muted"
                aria-hidden
              />
            )}
          </button>
        </section>

        {/* Mochi walk */}
        <section className="py-2">
          <button
            type="button"
            onClick={() => onNavigate("lifestyle", "lifestyle-mochi-walks")}
            className="flex min-h-11 w-full items-center justify-between gap-3 py-1.5 text-right"
          >
            <div className="min-w-0">
              <h3 className="font-display text-base font-bold text-ink">
                הליכה עם מוצ׳י
              </h3>
              <p className="text-xs text-ink-muted">
                {walkDone
                  ? `${cabin.lastMochiWalk.minutes} דק׳, ${cabin.lastMochiWalk.location}`
                  : "עוד לא יצאתן היום"}
              </p>
            </div>
            {walkDone ? (
              <DoneSprig />
            ) : (
              <ChevronLeft
                className="h-4 w-4 shrink-0 text-ink-muted"
                aria-hidden
              />
            )}
          </button>
        </section>

        {/* Evening routine */}
        <section className="py-2">
          <button
            type="button"
            onClick={() => onNavigate("nutrition", "nutrition-reflux")}
            className="flex min-h-11 w-full items-center justify-between gap-3 py-1.5 text-right"
          >
            <h3 className="font-display text-base font-bold text-ink">
              שגרת ערב
            </h3>
            <span className="inline-flex items-center gap-2 text-xs text-ink-muted">
              <span dir="ltr" className="tabular-nums">
                {eveningDone}/3
              </span>
              {eveningDone === 3 ? (
                <DoneSprig />
              ) : (
                <ChevronLeft className="h-4 w-4" aria-hidden />
              )}
            </span>
          </button>
        </section>

        {/* Protein */}
        <section className="py-2">
          <button
            type="button"
            onClick={() => onNavigate("nutrition", "nutrition-protein-bar")}
            className="flex min-h-11 w-full items-center justify-between gap-3 py-1.5 text-right"
          >
            <h3 className="font-display text-base font-bold text-ink">חלבון</h3>
            <span className="inline-flex items-center gap-2 text-xs text-ink-muted">
              <span dir="ltr" className="tabular-nums">
                {protein}/{proteinGoal}
              </span>
              <span>גרם</span>
              {proteinDone ? (
                <DoneSprig />
              ) : (
                <ChevronLeft className="h-4 w-4" aria-hidden />
              )}
            </span>
          </button>
        </section>

        {/* Journey to East (weight route, no judgement) */}
        <section className="py-3">
          <button
            type="button"
            onClick={() => onNavigate("tracking", "tracking-weighin")}
            className="w-full space-y-3 text-right"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-ink">
                המסע למזרח
              </h3>
              <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                {hasWeighIn ? (
                  <>
                    <span dir="ltr" className="tabular-nums">
                      {weight}
                    </span>
                    <span>ק״ג</span>
                  </>
                ) : (
                  <span>למפת המסע</span>
                )}
                <ChevronLeft className="h-4 w-4" aria-hidden />
              </span>
            </div>

            <div
              className="relative flex items-center justify-between pt-1"
              aria-label="מסלול המסע למזרח"
            >
              <span
                className="pointer-events-none absolute inset-x-4 top-[11px] h-0.5 bg-moss/25"
                aria-hidden="true"
              />
              {JOURNEY_STOPS.map((stop, i) => {
                const isCurrent = i === currentStopIdx;
                const isDone = i < currentStopIdx;
                return (
                  <span
                    key={stop.name}
                    className={`relative z-10 flex flex-col items-center gap-1 text-2xs font-semibold ${
                      isCurrent ? "text-ink" : "text-ink-muted"
                    }`}
                  >
                    <span
                      className={`h-4 w-4 rounded-full border-2 ${
                        isCurrent
                          ? "border-berry bg-berry"
                          : isDone
                            ? "border-moss bg-moss"
                            : "border-moss bg-paper"
                      }`}
                      aria-hidden="true"
                    />
                    <span>{stop.name}</span>
                  </span>
                );
              })}
            </div>
          </button>
        </section>
      </div>
    </div>
  );
}
