import { useState, useEffect } from "react";
import { Play, Square, MapPin, Sparkles, Check, Bone } from "lucide-react";
import { useCabin, setCabin, todayKey, boostPet } from "../store";

const HAIFA_LOCATIONS = [
  {
    id: "louis",
    name: "טיילת לואי 🌅",
    desc: "נוף פנורמי למפרץ, בריזה נעימה ומישור מוגן גב",
  },
  {
    id: "bat-galim",
    name: "טיילת בת גלים 🌊",
    desc: "הליכה רגועה לצד הגלים וספסלי מנוחה",
  },
  {
    id: "dog-park",
    name: "גינת כלבים מרכז הכרמל 🐶",
    desc: "מפגש חברים פריקה אנרגטית למוצ׳י",
  },
  {
    id: "dado",
    name: "טיילת דדו וחוף הכרמל 🏖️",
    desc: "שביל הליכה רחב, שטוח וידידותי לעמוד השדרה",
  },
];

export default function MochiWalkTracker() {
  const { dogTreats = 0, lastMochiWalk } = useCabin();
  const [isWalking, setIsWalking] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(
    HAIFA_LOCATIONS[0].id,
  );
  const [walkSeconds, setWalkSeconds] = useState(0);
  const [probioticChecked, setProbioticChecked] = useState(false);
  const [walkSuccessMessage, setWalkSuccessMessage] = useState("");

  useEffect(() => {
    let interval = null;
    if (isWalking) {
      interval = setInterval(() => {
        setWalkSeconds((s) => s + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isWalking]);

  const handleToggleWalk = () => {
    if (!isWalking) {
      // Start Walk
      setIsWalking(true);
      setWalkSeconds(0);
      setWalkSuccessMessage("");
    } else {
      // Stop & Complete Walk
      setIsWalking(false);
      const minutesWalked = Math.max(1, Math.round(walkSeconds / 60));
      const treatsEarned = probioticChecked ? 3 : 2;
      const coinsEarned = probioticChecked ? 8 : 5;

      setCabin((s) => ({
        ...s,
        coins: s.coins + coinsEarned,
        dogTreats: (s.dogTreats || 0) + treatsEarned,
        walkingMinutes: (s.walkingMinutes || 0) + minutesWalked,
        lastMochiWalk: {
          date: todayKey(),
          minutes: minutesWalked,
          location:
            HAIFA_LOCATIONS.find((l) => l.id === selectedLocation)?.name ||
            "חיפה",
          hadProbiotic: probioticChecked,
        },
      }));
      // A real walk cares for virtual Mochi too — and brings her home if she ran away
      boostPet("mochi", { happiness: 20, energy: 15 }, { bringHome: true });

      setWalkSuccessMessage(
        `טיול נהדר של ${minutesWalked} דק׳! הרווחת +${treatsEarned} חטיפי כלבים ו-+${coinsEarned} מטבעות`,
      );
      setProbioticChecked(false);
    }
  };

  const formatTimer = (totalSec) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="space-y-4 text-right" dir="rtl">
      {/* Upper Status & Treats Balance */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-3xl">🐶</span>
          <div>
            <h4 className="font-bold text-sm text-ink">
              טיולי שטח עם מוצ׳י בחיפה
            </h4>
            <p className="text-2xs text-ink-muted">
              הליכה בחוץ טובה לגב, לנפש ולמוצ׳י הקטנה
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-honey/30 bg-honey/15 px-3 py-1 text-xs font-bold text-honey">
          <Bone className="h-4 w-4" />
          <span>{dogTreats} חטיפי כלבים</span>
        </div>
      </div>

      {/* Location Selector */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-ink-soft block">
          יעד הטיול בחיפה (מישורי ומוגן גב):
        </label>
        <div className="grid grid-cols-2 gap-2">
          {HAIFA_LOCATIONS.map((loc) => (
            <button
              key={loc.id}
              type="button"
              disabled={isWalking}
              aria-pressed={selectedLocation === loc.id}
              onClick={() => setSelectedLocation(loc.id)}
              className="choice min-w-0 flex-col items-start justify-start p-3 text-right"
            >
              <div className="flex w-full min-w-0 items-start gap-1.5">
                <MapPin
                  className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                    selectedLocation === loc.id ? "text-surface" : "text-berry"
                  }`}
                />
                <span className="min-w-0 flex-1 break-words font-bold leading-snug">
                  {loc.name}
                </span>
              </div>
              <span
                className={`mt-1 block text-2xs font-normal leading-tight ${
                  selectedLocation === loc.id ? "text-surface" : "text-ink-muted"
                }`}
              >
                {loc.desc}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Active Walk Timer & Controls */}
      <div className="space-y-3 border-t border-ink/15 pt-3 text-center">
        {isWalking ? (
          <div className="space-y-1">
            <span className="block text-2xs font-semibold text-bluebell">
              🐾 מוצ׳י ואת בטיול כעת...
            </span>
            <div dir="ltr" className="font-mono text-3xl font-extrabold tracking-wider tabular-nums text-ink">
              {formatTimer(walkSeconds)}
            </div>
            <span className="text-2xs text-ink-muted">
              {HAIFA_LOCATIONS.find((l) => l.id === selectedLocation)?.name}
            </span>
          </div>
        ) : (
          <div className="text-xs text-ink-soft">
            {lastMochiWalk ? (
              <span>
                טיול אחרון: יום {lastMochiWalk.date} • {lastMochiWalk.minutes}{" "}
                דק׳ ב{lastMochiWalk.location} ✨
              </span>
            ) : (
              <span>מוכנות לטיול בחוץ? רתמה, מים ויציאה רגועה 🌸</span>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={handleToggleWalk}
          className={isWalking ? "btn w-full bg-berry" : "btn w-full"}
        >
          {isWalking ? (
            <>
              <Square className="h-4 w-4 fill-current" />
              <span>סיום הטיול וקבלת חטיפי כלבים ומטבעות 🦴</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4 fill-current" />
              <span>התחלת טיול עם מוצ׳י (Start Walk) 🦮</span>
            </>
          )}
        </button>
      </div>

      {/* Post-walk Health Checklist for Mochi */}
      <div className="space-y-2 border-t border-ink/15 pt-3">
        <span className="block text-xs font-bold text-ink">
          שגרת בריאות לאחר הטיול:
        </span>
        <button
          type="button"
          aria-pressed={probioticChecked}
          onClick={() => setProbioticChecked(!probioticChecked)}
          className="choice flex w-full items-center justify-between gap-2 p-3 text-right"
        >
          <div className="flex items-center gap-2">
            <span className="text-base">💊🐟</span>
            <span>נתתי למוצ׳י פרוביוטיקה ושמן סלמון (+בונוס חטיף כלבים)</span>
          </div>
          <div
            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-lg border ${
              probioticChecked
                ? "border-surface bg-surface text-moss"
                : "border-ink/25 bg-paper"
            }`}
          >
            {probioticChecked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
          </div>
        </button>
      </div>

      {/* Feedback Alert */}
      {walkSuccessMessage && (
        <div className="flex items-center justify-center gap-1.5 rounded-xl border border-bluebell/30 bg-bluebell/10 p-3 text-center text-xs font-bold text-bluebell">
          <Sparkles className="h-4 w-4" />
          <span>{walkSuccessMessage}</span>
        </div>
      )}
    </div>
  );
}
