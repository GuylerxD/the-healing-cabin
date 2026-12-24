import { useState } from "react";
import {
  Plane,
  Train,
  Crown,
  Sparkles,
  Scale,
  X,
  MapPin,
  CheckCircle2,
  PartyPopper,
  Coins,
} from "lucide-react";
import { useCabin } from "../store";
import {
  WEIGHT_MILESTONE_REWARDS,
  WEIGHT_MAX,
  WEIGHT_MIN,
  isValidWeight,
  latestWeight,
  recordWeighIn,
} from "../lib/weight";
import CoinAmount from "./CoinAmount";

// Display data only; thresholds and rewards come from lib/weight.js
const MILESTONE_DISPLAY = [
  {
    id: "m90",
    title: "כרטיסים הוזמנו! ✈️",
    subtitle: "Flight Booked!",
    city: "נמל תעופה בן גוריון 🛫",
    desc: "ירדת ל-90 ק״ג! כרטיסי הטיסה לקוריאה ויפן הוזמנו רשמית ל-2027!",
    icon: Plane,
    color: "from-bluebell to-bluebell",
    textColor: "text-bluebell",
    bgBadge: "bg-bluebell/20 border-bluebell/40 text-bluebell",
  },
  {
    id: "m80",
    title: "נוחתים בסיאול 🇰🇷",
    subtitle: "Landing in Seoul",
    city: "סיאול, דרום קוריאה",
    desc: "משקל 80 ק״ג הושג! מוצ׳י וצ׳ארלי לובשים צעיפים ונוחתים ברחובות מיונגדונג המוארים!",
    icon: MapPin,
    color: "from-berry to-berry",
    textColor: "text-berry",
    bgBadge: "bg-berry/20 border-berry/40 text-berry",
  },
  {
    id: "m70",
    title: "רכבת קליע לקיוטו 🚅",
    subtitle: "Bullet Train to Kyoto",
    city: "קיוטו, יפן (שינקנסן)",
    desc: "70 ק״ג! נוסעים בשינקנסן המהירה בין מקדשי במבוק וגני זן שלווים ביפן!",
    icon: Train,
    color: "from-moss to-bluebell",
    textColor: "text-moss",
    bgBadge: "bg-moss/20 border-moss/40 text-moss",
  },
  {
    id: "m60",
    title: "אלופת טוקיו - הגענו ליעד! 🗼🌸",
    subtitle: "Tokyo Champion - Final Goal",
    city: "טוקיו, יפן (היעד הסופי)",
    desc: "60 ק״ג! הניצחון המושלם: 39 ק״ג של ריפוי, בריאות ועוצמה. הגעת ליעד החלומות שלך!",
    icon: Crown,
    color: "from-bluebell via-moss to-bluebell",
    textColor: "text-bluebell",
    bgBadge: "bg-bluebell/20 border-bluebell/40 text-bluebell",
  },
];

const WEIGHT_MILESTONES = MILESTONE_DISPLAY.map((d) => ({
  ...d,
  ...WEIGHT_MILESTONE_REWARDS.find((r) => r.id === d.id),
}));

export default function JourneyToEastWeightTracker() {
  const cabin = useCabin();
  const { startWeight = 99, goalWeight = 60 } = cabin;
  const currentWeight = latestWeight(cabin);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [inputWeight, setInputWeight] = useState(currentWeight.toString());
  const [celebrationMilestone, setCelebrationMilestone] = useState(null);

  // Calculate Progress
  // Total distance to lose: 99 - 60 = 39kg
  const totalJourneyKg = Math.max(1, startWeight - goalWeight);
  // Weight lost so far: 99 - currentWeight
  const lostKg = Math.max(0, startWeight - currentWeight);
  const progressPct = Math.min(
    100,
    Math.max(0, Math.round((lostKg / totalJourneyKg) * 100)),
  );
  const remainingKg = Math.max(0, currentWeight - goalWeight);

  const handleOpenModal = () => {
    setInputWeight(currentWeight.toString());
    setIsModalOpen(true);
  };

  const handleSaveWeight = (e) => {
    e.preventDefault();
    const newWeight = parseFloat(inputWeight);
    if (!isValidWeight(newWeight)) return;

    const { ids } = recordWeighIn(newWeight);
    setIsModalOpen(false);

    // If milestone unlocked, trigger pet celebration pop-up!
    if (ids.length > 0) {
      setCelebrationMilestone(
        WEIGHT_MILESTONES.find((m) => m.id === ids[ids.length - 1]),
      );
    }
  };

  return (
    <div className="space-y-3 text-right" dir="rtl">
      <section className="space-y-3">
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-ink/15 bg-moss/10 text-moss">
              <Plane className="h-5 w-5" />
            </div>
            <div>
              <h2 className="flex items-center gap-1.5 font-display text-base font-bold text-ink">
                <span>המסע למזרח 2027: מפת ירידה במשקל</span>
                <Sparkles className="h-4 w-4 text-moss" />
              </h2>
              <p className="text-2xs text-ink-muted">
                מ-99 ק״ג עד 60 ק״ג • כל קילוגרם מקרב אותך לטוקיו וסיאול
              </p>
            </div>
          </div>

          {/* Edit current weight button */}
          <button
            type="button"
            onClick={handleOpenModal}
            className="btn shrink-0 text-xs"
          >
            <Scale className="h-4 w-4" />
            <span>עדכון משקל</span>
          </button>
        </div>

        {!cabin.weighIns?.length && (
          <button
            type="button"
            onClick={handleOpenModal}
            className="flex min-h-11 w-full items-start gap-3 rounded-xl border border-dashed border-moss/40 bg-moss/10 p-4 text-right transition hover:bg-moss/15"
          >
            <Scale className="mt-0.5 h-5 w-5 shrink-0 text-moss" aria-hidden />
            <span className="space-y-1">
              <span className="block text-sm font-semibold text-ink">
                המסע מתחיל בשקילה הראשונה
              </span>
              <span className="block text-xs text-ink-muted">
                הזיני את המשקל של היום, והמפה תראה כמה כבר עברת ומה התחנה הבאה.
              </span>
            </span>
          </button>
        )}

        {/* Current Weight & Stats Banner */}
        <div className="grid grid-cols-3 gap-2 border-y border-ink/15 py-3 text-center text-xs">
          <div>
            <span className="block text-2xs text-ink-muted">
              משקל התחלתי
            </span>
            <span className="text-sm font-bold tabular-nums text-ink">
              {startWeight} ק״ג
            </span>
          </div>
          <div>
            <span className="block text-2xs font-semibold text-bluebell">
              משקל נוכחי
            </span>
            <span className="text-base font-extrabold tabular-nums text-bluebell">
              {currentWeight} ק״ג
            </span>
          </div>
          <div>
            <span className="block text-2xs text-ink-muted">
              יעד סופי ביפן
            </span>
            <span className="text-sm font-bold tabular-nums text-ink">
              {goalWeight} ק״ג
            </span>
          </div>
        </div>

        {/* Visual Progress Bar (Level Select Bar) */}
        <div className="space-y-1.5 pt-1">
          <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
            <span className="font-semibold text-ink-soft">
              התקדמות במסע: ירדת <strong className="tabular-nums">{lostKg.toFixed(1)}</strong> מתוך{" "}
              <span className="tabular-nums">{totalJourneyKg}</span> ק״ג (
              <span dir="ltr" className="tabular-nums">{progressPct}%</span>)
            </span>
            <span className="font-bold text-bluebell">
              {remainingKg <= 0
                ? "הגעת ליעד הסופי! 👑"
                : `עוד ${remainingKg.toFixed(1)} ק״ג ליעד 🌸`}
            </span>
          </div>

          <div
            className="h-3.5 overflow-hidden rounded-full border border-ink/15 bg-ink/10 p-0.5"
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full bg-moss transition-all duration-700"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Gamified Milestones (Level Select Nodes Map) */}
        <div className="space-y-2 pt-2">
          <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
            <span>תחנות המסע לאורך הדרך (Milestones):</span>
            <span>מוצ׳י & צ׳ארלי בדרך למזרח 🐾</span>
          </div>

          <div className="relative divide-y divide-ink/15 before:absolute before:top-4 before:bottom-4 before:right-5 before:w-0.5 before:bg-ink/15">
            {WEIGHT_MILESTONES.map((milestone) => {
              const isUnlocked = currentWeight <= milestone.kgThreshold;
              const Icon = milestone.icon;

              return (
                <div
                  key={milestone.id}
                  className="relative flex items-start gap-3 py-3 first:pt-1"
                >
                  {/* Node Circle */}
                  <div
                    className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border ${
                      isUnlocked
                        ? "border-moss bg-moss text-surface"
                        : "border-ink/20 bg-surface text-ink-muted"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>

                  {/* Node Content */}
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`text-xs font-bold ${
                            isUnlocked ? "text-ink" : "text-ink-soft"
                          }`}
                        >
                          {milestone.title}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-2xs font-bold tabular-nums ${milestone.bgBadge}`}
                        >
                          {milestone.kgThreshold} ק״ג
                        </span>
                      </div>
                      <span className="shrink-0 font-mono text-2xs text-ink-muted">
                        <CoinAmount amount={`+${milestone.coinsReward}`} />
                      </span>
                    </div>

                    <p className="text-2xs leading-snug text-ink-soft">
                      {milestone.desc}
                    </p>

                    <div className="flex items-center gap-2 pt-0.5 text-2xs">
                      <span className="text-ink-muted">
                        📍 {milestone.city}
                      </span>
                      {isUnlocked ? (
                        <span className="mr-auto flex items-center gap-1 font-bold text-bluebell">
                          <CheckCircle2 className="h-3 w-3" />
                          <span>נפתח בהצלחה!</span>
                        </span>
                      ) : (
                        <span className="mr-auto font-medium tabular-nums text-ink-muted">
                          עוד{" "}
                          {(currentWeight - milestone.kgThreshold).toFixed(1)}{" "}
                          ק״ג לפתיחה
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Weekly Weight Input Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
          dir="rtl"
        >
          <div className="relative w-full max-w-sm space-y-4 rounded-2xl border border-ink/15 bg-surface p-5 text-right">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-ink/15 pb-3">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="סגירה"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-ink/15 bg-paper text-ink"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="text-right">
                <h3 className="flex items-center gap-1.5 font-display text-base font-bold text-ink">
                  <Scale className="h-4 w-4 text-bluebell" />
                  <span>עדכון משקל שבועי</span>
                </h3>
                <span className="text-2xs text-ink-muted">
                  המסע למזרח: התקדמות לקראת 60 ק״ג
                </span>
              </div>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveWeight} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink-soft">
                  הכניסי את המשקל הנוכחי שלך (בק״ג):
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    min={WEIGHT_MIN}
                    max={WEIGHT_MAX}
                    autoFocus
                    value={inputWeight}
                    onChange={(e) => setInputWeight(e.target.value)}
                    placeholder="למשל: 95.5"
                    className="min-h-11 w-full rounded-xl border border-ink/20 bg-paper p-3 text-center text-lg font-bold tabular-nums text-ink"
                  />
                  <span className="absolute left-4 top-3.5 text-xs font-bold text-ink-muted">
                    ק״ג
                  </span>
                </div>
                <p className="mt-1 text-center text-2xs text-ink-muted">
                  משקל התחלתי: {startWeight} ק״ג | יעד סופי: {goalWeight} ק״ג
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn btn-light flex-1"
                >
                  ביטול
                </button>
                <button
                  type="submit"
                  className="btn flex-1"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>עדכון ושמירה</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Celebratory Milestone Unlocked Modal (Confetti / Mochi & Charlie pop-up) */}
      {celebrationMilestone && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
          dir="rtl"
        >
          <div className="relative w-full max-w-sm space-y-4 rounded-2xl border border-ink/15 bg-surface p-6 text-center">
            {/* Cute celebration header */}
            <div className="flex justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-moss text-surface">
                <PartyPopper className="h-8 w-8" />
              </div>
            </div>

            <div>
              <span className="mb-1 block text-2xs font-bold tracking-wider text-bluebell uppercase">
                🎉 תחנה חדשה נפתחה במסע! 🎉
              </span>
              <h3 className="font-display text-lg font-extrabold text-ink">
                {celebrationMilestone.title}
              </h3>
              <p className="mt-1 text-xs text-ink-soft">
                {celebrationMilestone.desc}
              </p>
            </div>

            {/* Pets Mochi & Charlie celebrating */}
            <div className="flex items-center justify-around border-y border-ink/15 py-3">
              <div className="flex flex-col items-center">
                <span className="text-4xl">🐶</span>
                <span className="mt-1 text-2xs font-bold text-ink">
                  מוצ׳י
                </span>
                <span className="text-2xs text-bluebell">רוקדת משמחה!</span>
              </div>
              <div className="text-xl">🌸 ✈️ 🌸</div>
              <div className="flex flex-col items-center">
                <span className="text-4xl">🐈‍⬛</span>
                <span className="mt-1 text-2xs font-bold text-ink">
                  צ׳ארלי
                </span>
                <span className="text-2xs text-moss">אורז מזוודה!</span>
              </div>
            </div>

            {/* Coins Reward */}
            <div className="flex items-center justify-center gap-2 rounded-xl border border-bluebell/30 bg-bluebell/10 px-4 py-2.5 text-sm font-bold text-bluebell">
              <Coins className="h-5 w-5" />
              <span>
                הרווחת +{celebrationMilestone.coinsReward} מטבעות לחדר הריפוי!
              </span>
            </div>

            <button
              type="button"
              onClick={() => setCelebrationMilestone(null)}
              className="btn w-full"
            >
              איזה כיף, ממשיכים במסע! ✨
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
