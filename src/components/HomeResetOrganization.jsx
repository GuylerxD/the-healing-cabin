import { useState, useRef, useEffect } from "react";
import {
  Check,
  CheckCircle2,
  Lamp,
  Sparkles,
  Flame,
  CakeSlice,
  Dog,
  Cat,
  Droplets,
  Coffee,
  Sun,
  Heart,
  Flower2,
  Gift,
} from "lucide-react";
import { useCabin, setCabin, boostPet, todayKey } from "../store";
import CoinAmount from "./CoinAmount";

const BRUSH_TASK_PET = { "brush-mochi": "mochi", "brush-charlie": "charlie" };

const HOME_TASKS = [
  {
    id: "facial-care",
    title: "טיפול פנים מפנק ✨",
    desc: "ניקוי עדין, מסכה או לחות לפנים לרגע של טיפוח אישי ורוגע",
    icon: Sparkles,
    color: "text-berry",
  },
  {
    id: "candles",
    title: "הדלקת נרות בבית 🕯️",
    desc: "יצירת אווירה חמימה, רכה ומרגיעה ברחבי הבית",
    icon: Flame,
    color: "text-honey",
  },
  {
    id: "baking-cake",
    title: "אפיית עוגה מרגיעה 🍰",
    desc: "אפייה בנחת שממלאת את הבית בריח ביתי מתוק ונעים",
    icon: CakeSlice,
    color: "text-honey",
  },
  {
    id: "brush-mochi",
    title: "סירוק של מוצ׳י 🐶",
    desc: "טיפוח הפרווה וזמן חיבור רגוע ונעים עם מוצ׳י",
    icon: Dog,
    color: "text-moss",
  },
  {
    id: "brush-charlie",
    title: "סירוק של צ׳רלי 🐱",
    desc: "הברשה עדינה, גרגורים וזמן פינוק משותף עם צ׳רלי",
    icon: Cat,
    color: "text-bluebell",
  },
  {
    id: "plants",
    title: "השקיית צמחים (סינגוניום, גוזמניה, דיפנבכיה) 🪴",
    desc: "טיפוח הצמחים הירוקים בבית להכנסת אנרגיה של צמיחה ושלווה",
    icon: Droplets,
    color: "text-moss",
  },
  {
    id: "herbal-tea",
    title: "הכנת חליטת תה / משקה חם מרגיע ☕",
    desc: "רגע של הפסקה, חמימות ונשימה עמוקה עם כוס תה נעימה",
    icon: Coffee,
    color: "text-honey",
  },
  {
    id: "fresh-air",
    title: "אוורור הבית ופתיחת תריסים לאור טבעי 🪟",
    desc: "הכנסת אוויר צח ואור נעים לרענון האנרגיה בחדר",
    icon: Sun,
    color: "text-honey",
  },
  {
    id: "body-lotion",
    title: "מריחת קרם גוף / ידיים ריחני 🧴",
    desc: "השלמת שגרת הטיפוח האישי בתחושה רכה ונעימה",
    icon: Heart,
    color: "text-berry",
  },
];

const UNLOCKABLE_FURNITURE = [
  {
    id: "salt-lamp",
    name: "מנורת מלח הימלאיה 🪨🧡",
    desc: "תאורה כתומה חמימה ויונים מרגיעים לנשימה בחדר",
  },
  {
    id: "tarnaby-lamp",
    name: "מנורת אווירה TÄRNABY 🕯️✨",
    desc: "מנורת רטרו נורדית נעימה לרגעי קריאה והתאוששות",
  },
];

function getDailyTasks(tasks, count = 3) {
  const dateStr = new Date().toLocaleDateString("en-CA");
  let seed = [...dateStr].reduce(
    (acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0,
    0,
  );
  const pool = [...tasks];
  for (let i = pool.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) | 0;
    const j = Math.abs(seed) % (i + 1);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

function pickRandomTasks(pool, count) {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

export default function HomeResetOrganization() {
  const {
    homeResetTasks = {},
    dailyHomeTasks = null,
    unlockedFurniture = [],
  } = useCabin();
  const [justUnlocked, setJustUnlocked] = useState(null);
  const [previewTasks, setPreviewTasks] = useState(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const rouletteTimerRef = useRef(null);

  useEffect(() => {
    return () => clearTimeout(rouletteTimerRef.current);
  }, []);

  const [todayStr] = useState(() => new Date().toLocaleDateString("en-CA"));
  const savedTasks =
    dailyHomeTasks?.date === todayStr && Array.isArray(dailyHomeTasks.ids)
      ? dailyHomeTasks.ids
          .map((id) => HOME_TASKS.find((t) => t.id === id))
          .filter(Boolean)
      : [];
  const activeTasks =
    savedTasks.length === 3 ? savedTasks : getDailyTasks(HOME_TASKS, 3);
  const visibleTasks = previewTasks ?? activeTasks;

  const completedCount = visibleTasks.filter(
    (t) => !!homeResetTasks[t.id],
  ).length;
  const isAllCompleted = completedCount === visibleTasks.length;

  const buildNextThree = (sourceTasks) => {
    const allDone = sourceTasks.every((t) => !!homeResetTasks[t.id]);
    const kept = allDone
      ? []
      : sourceTasks.filter((t) => !!homeResetTasks[t.id]);
    const keptIds = new Set(kept.map((t) => t.id));
    const currentIds = new Set(sourceTasks.map((t) => t.id));
    const needed = 3 - kept.length;

    const freshPool = HOME_TASKS.filter((t) => !currentIds.has(t.id));
    const fallbackPool = HOME_TASKS.filter((t) => !keptIds.has(t.id));
    const replacements = pickRandomTasks(
      freshPool.length >= needed ? freshPool : fallbackPool,
      needed,
    );

    let rIdx = 0;
    return sourceTasks.map((t) =>
      !allDone && homeResetTasks[t.id] ? t : replacements[rIdx++],
    );
  };

  const handleSpinFlowerRoulette = () => {
    if (isSpinning) return;
    setIsSpinning(true);

    let counter = 0;
    const totalFlips = 10;

    const flip = () => {
      counter += 1;
      const nextThree = buildNextThree(activeTasks);
      setPreviewTasks(nextThree);

      if (counter < totalFlips) {
        rouletteTimerRef.current = setTimeout(flip, 65 + counter * 15);
      } else {
        setCabin((s) => ({
          ...s,
          dailyHomeTasks: {
            date: todayStr,
            ids: nextThree.map((t) => t.id),
          },
        }));
        setPreviewTasks(null);
        setIsSpinning(false);
      }
    };

    flip();
  };

  const handleSwapSingleTask = (taskId) => {
    if (isSpinning) return;
    const currentIds = new Set(activeTasks.map((t) => t.id));
    const candidates = HOME_TASKS.filter((t) => !currentIds.has(t.id));
    if (candidates.length === 0) return;

    const replacement =
      candidates[Math.floor(Math.random() * candidates.length)];
    const nextIds = activeTasks.map((t) =>
      t.id === taskId ? replacement.id : t.id,
    );

    setCabin((s) => ({
      ...s,
      dailyHomeTasks: { date: todayStr, ids: nextIds },
    }));
  };

  const handleToggleTask = (taskId) => {
    if (isSpinning) return;
    const isDone = !!homeResetTasks[taskId];
    const nextTasks = { ...homeResetTasks, [taskId]: !isDone };

    // Check if completing today's 3 tasks unlocks furniture
    const newlyAllCompleted = activeTasks.every((t) => nextTasks[t.id]);
    let nextFurniture = [...unlockedFurniture];
    let unlockedItem = null;

    if (newlyAllCompleted && !isDone) {
      // Find next furniture to unlock
      const remainingToUnlock = UNLOCKABLE_FURNITURE.filter(
        (f) => !unlockedFurniture.includes(f.id),
      );
      if (remainingToUnlock.length > 0) {
        unlockedItem = remainingToUnlock[0];
        nextFurniture.push(unlockedItem.id);
      }
    }

    setCabin((s) => {
      const tk = todayKey();
      const day = s.days[tk] ?? {};
      const prevIds = day.homeTaskIds ?? [];
      const homeTaskIds = isDone
        ? prevIds.filter((id) => id !== taskId)
        : prevIds.includes(taskId)
          ? prevIds
          : [...prevIds, taskId];
      return {
        ...s,
        coins: Math.max(0, s.coins + (!isDone ? 5 : -5)),
        homeResetTasks: nextTasks,
        unlockedFurniture: nextFurniture,
        days: { ...s.days, [tk]: { ...day, homeTaskIds } },
      };
    });

    // Brushing the real pets cleans the virtual ones too
    const brushedPet = BRUSH_TASK_PET[taskId];
    if (brushedPet && !isDone) boostPet(brushedPet, { clean: 40 });

    if (unlockedItem) {
      setJustUnlocked(unlockedItem);
      setTimeout(() => setJustUnlocked(null), 6000);
    }
  };

  const handleResetChecklist = () => {
    setCabin((s) => ({
      ...s,
      homeResetTasks: {},
    }));
  };

  return (
    <div className="space-y-4 text-right" dir="rtl">
      {/* Header & Progress */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-moss/20 text-moss">
            <Lamp className="h-5 w-5" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-ink">
              שגרת טיפוח הבית ואיפוס שבועי
            </h4>
            <p className="text-2xs text-ink-muted">
              בית רגוע ומסודר = שקט נפשי וריפוי עמוק
            </p>
          </div>
        </div>

        <span className="rounded-full border border-moss/30 bg-moss/10 px-2.5 py-0.5 text-2xs font-bold text-moss">
          <span dir="ltr" className="tabular-nums">
            {completedCount} / {visibleTasks.length}
          </span>{" "}
          בוצעו
        </span>
      </div>

      {/* Flower Roulette Button */}
      <button
        type="button"
        onClick={handleSpinFlowerRoulette}
        disabled={isSpinning}
        className="btn w-full"
      >
        <Flower2
          className={`h-4 w-4 ${isSpinning ? "animate-spin" : ""}`}
        />
        <span>
          {isSpinning
            ? "🌸 הפרחים מסתובבים... 🌺"
            : "🌸 רולטת פרחים — החליפי לי משימות! 🌼"}
        </span>
      </button>

      {/* Checklist items (3 daily tasks) */}
      <div className="divide-y divide-ink/15">
        {visibleTasks.map((task) => {
          const isDone = !!homeResetTasks[task.id];
          const Icon = task.icon;

          return (
            <div
              key={task.id}
              className="flex items-center justify-between gap-2 py-3 first:pt-0"
            >
              <button
                type="button"
                onClick={() => handleToggleTask(task.id)}
                className="flex min-h-11 flex-1 items-start gap-3 text-right"
              >
                <div
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition ${
                    isDone
                      ? "border-moss bg-moss text-surface"
                      : "border-ink/15 bg-surface " + task.color
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <span
                    className={`block text-xs font-bold ${
                      isDone ? "text-moss" : "text-ink"
                    }`}
                  >
                    {task.title}
                  </span>
                  <p className="mt-0.5 text-2xs leading-snug text-ink-soft">
                    {task.desc}
                  </p>
                </div>
              </button>

              <div className="flex shrink-0 items-center gap-1">
                {!isDone && (
                  <button
                    type="button"
                    onClick={() => handleSwapSingleTask(task.id)}
                    disabled={isSpinning}
                    title="החלף משימה זו"
                    aria-label={`החלף את ${task.title}`}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-ink/15 bg-surface text-berry transition hover:bg-berry/10"
                  >
                    <Flower2 className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleToggleTask(task.id)}
                  aria-label={isDone ? "בטל סימון" : "סמן כבוצע"}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center"
                >
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-lg border ${
                      isDone
                        ? "border-moss bg-moss text-surface"
                        : "border-ink/25 bg-surface"
                    }`}
                  >
                    {isDone && <Check className="h-4 w-4 stroke-[3]" />}
                  </span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Rewards Status & Unlocked Furniture */}
      <div className="space-y-2 border-t border-ink/15 pt-3 text-xs">
        <div className="flex items-center justify-between font-semibold text-ink">
          <div className="flex items-center gap-1.5 text-ink-soft">
            <Gift className="h-4 w-4 text-moss" />
            <span>פרס חדר הריפוי הוירטואלי:</span>
          </div>
          <span className="text-2xs text-ink-muted">
            {unlockedFurniture.length} רהיטי אווירה נפתחו
          </span>
        </div>

        <p className="text-2xs text-ink-muted">
          השלמת 3 המשימות השבוע פותחת רהיט אסתטי מרגיע לחדר של מוצ׳י וצ׳ארלי 🛋️
        </p>

        {isAllCompleted && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-bluebell/30 bg-bluebell/10 px-3 py-1 text-2xs font-bold text-bluebell">
            <span className="flex items-center gap-1">
              <CheckCircle2 className="h-4 w-4" />
              <span>כל משימות הבית הושלמו לשבוע זה! ✨ <CoinAmount amount="+15" /></span>
            </span>
            <button
              type="button"
              onClick={handleResetChecklist}
              className="inline-flex min-h-11 items-center px-1 text-2xs font-semibold text-ink-soft hover:underline"
            >
              איפוס לשבוע הבא
            </button>
          </div>
        )}
      </div>

      {/* Celebration Banner if unlocked furniture */}
      {justUnlocked && (
        <div className="space-y-1 rounded-xl border border-bluebell/30 bg-bluebell/10 p-4 text-center text-xs text-bluebell">
          <span className="font-extrabold text-sm block">
            🎉 רהיט חדש נפתח לחדר הריפוי: {justUnlocked.name}!
          </span>
          <p className="text-2xs text-ink">{justUnlocked.desc}</p>
        </div>
      )}
    </div>
  );
}
