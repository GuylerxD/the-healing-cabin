import { useState, useRef, useEffect } from "react";
import {
  Dices,
  Sparkles,
  Heart,
  UtensilsCrossed,
  ShieldCheck,
  Check,
} from "lucide-react";
import { DATE_IDEAS } from "../data/dateIdeas";
import { toggleGoalMark, useToday } from "../store";

const FILTERS = [
  { id: "all", label: "הכול" },
  { id: "out", label: "בחוץ" },
  { id: "home", label: "בבית" },
  { id: "fun", label: "בילוי" },
];

export default function DateNightRoulette() {
  const today = useToday();
  const dateDone = !!today.goalMarks?.["date-night"];

  const [filter, setFilter] = useState("all");
  const [selectedDate, setSelectedDate] = useState(DATE_IDEAS[0]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinCount, setSpinCount] = useState(0);
  const rouletteTimerRef = useRef(null);

  useEffect(() => {
    return () => clearTimeout(rouletteTimerRef.current);
  }, []);

  const pool =
    filter === "all"
      ? DATE_IDEAS
      : DATE_IDEAS.filter((idea) => idea.place === filter);

  const handleFilterChange = (nextFilter) => {
    if (isSpinning) return;
    setFilter(nextFilter);
    const nextPool =
      nextFilter === "all"
        ? DATE_IDEAS
        : DATE_IDEAS.filter((idea) => idea.place === nextFilter);
    if (nextPool.length > 0 && !nextPool.some((i) => i.id === selectedDate.id)) {
      setSelectedDate(nextPool[0]);
    }
  };

  const handleSpinRoulette = () => {
    if (isSpinning || pool.length === 0) return;
    const startId = selectedDate.id;
    setIsSpinning(true);
    setSpinCount((c) => c + 1);

    let counter = 0;
    const totalFlips = 16;
    const intervalTime = 70;

    const flip = () => {
      counter += 1;
      if (counter < totalFlips) {
        const randomIndex = Math.floor(Math.random() * pool.length);
        setSelectedDate(pool[randomIndex]);
        rouletteTimerRef.current = setTimeout(
          flip,
          intervalTime + counter * 15,
        );
      } else {
        const candidates = pool.filter((idea) => idea.id !== startId);
        const finalPool = candidates.length > 0 ? candidates : pool;
        const pick = finalPool[Math.floor(Math.random() * finalPool.length)];
        setSelectedDate(pick);
        setIsSpinning(false);
      }
    };

    flip();
  };

  return (
    <div className="space-y-4 text-right" dir="rtl">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-berry/20 text-berry">
            <Heart className="h-5 w-5 fill-berry" aria-hidden />
          </div>
          <div className="min-w-0">
            <h4 className="flex items-center gap-1.5 text-sm font-bold text-ink">
              <span>רולטת הדייטים עם גיא 🎡</span>
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-berry" aria-hidden />
            </h4>
            <p className="text-2xs text-ink-muted">
              מוגן גב ומותאם לאכלנים בררנים (שניצל, פיצה, בורגר נקי)
            </p>
          </div>
        </div>

        <span className="shrink-0 rounded-full border border-berry/30 bg-surface px-2.5 py-0.5 text-2xs font-bold text-berry">
          <span dir="ltr" className="tabular-nums">
            {pool.length}
          </span>{" "}
          רעיונות
        </span>
      </div>

      {/* Filter chips */}
      <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="סינון סוג דייט">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            disabled={isSpinning}
            aria-pressed={filter === f.id}
            onClick={() => handleFilterChange(f.id)}
            className="choice px-2 text-xs"
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Selected Date Card Display */}
      <div
        className={`relative overflow-hidden rounded-2xl border p-4 space-y-3 ${
          isSpinning
            ? "border-berry/50 bg-berry/10"
            : "border-ink/15 bg-surface"
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <span className="rounded-full bg-bluebell/10 px-2.5 py-0.5 text-2xs font-bold text-bluebell">
            {selectedDate.category}
          </span>
          <span className="text-xl" aria-hidden>
            ✨
          </span>
        </div>

        <div className="space-y-1">
          <h3 className="font-display text-base font-extrabold text-ink">
            {selectedDate.title}
          </h3>
          <p className="text-xs leading-relaxed text-ink-soft">
            {selectedDate.desc}
          </p>
        </div>

        {/* Picky Eater & Spine-Safe Tags */}
        <div className="space-y-1.5 border-t border-ink/15 pt-2 text-xs">
          <div className="flex items-start gap-1.5 text-honey">
            <UtensilsCrossed className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
            <span className="text-2xs">
              <strong>אוכל מותאם:</strong> {selectedDate.foodMatch}
            </span>
          </div>

          <div className="flex items-start gap-1.5 text-bluebell">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
            <span className="text-2xs">
              <strong>בטיחות גב:</strong> {selectedDate.spineSafeNote}
            </span>
          </div>
        </div>
      </div>

      {/* Spin Button */}
      <button
        type="button"
        disabled={isSpinning}
        onClick={handleSpinRoulette}
        className="btn w-full"
      >
        <Dices className={`h-4 w-4 ${isSpinning ? "animate-spin" : ""}`} aria-hidden />
        <span>
          {isSpinning
            ? "מסובבת את הרולטה..."
            : spinCount === 0
              ? "סובבי את הרולטה לדייט הבא! 🎲"
              : "סובבי שוב לבחירה אחרת 🎲"}
        </span>
      </button>

      {/* Date done today toggle */}
      <button
        type="button"
        aria-pressed={dateDone}
        onClick={() => toggleGoalMark("date-night")}
        className="choice flex w-full items-center justify-center gap-2"
      >
        {dateDone && <Check className="h-4 w-4 shrink-0" aria-hidden />}
        <span>היה לנו דייט היום</span>
      </button>
    </div>
  );
}
