import { useState, useRef, useEffect } from "react";
import { Heart, Moon, Sun, Lightbulb, Search, Stethoscope } from "lucide-react";
import { useCabin, setCabin, petAction } from "../store";
import { RECOVERY_DAILY_CAP } from "../lib/recovery";
import {
  PET_IDS,
  STATS,
  STAT_LABELS,
  LOW_THRESHOLD,
  FOOD_COST,
  VET_COST,
  SEARCH_COST,
  initialPets,
  moodLabel,
} from "../lib/pets";
import { PET_SPRITES } from "../lib/petSprites";
import CoinAmount from "./CoinAmount";
import PetSprite from "./PetSprite";

// Four very subtle ambient tints (<= 10% opacity so fur stays clear)
const LIGHTING_MODES = [
  { id: "cozy", name: "אור חמים", tintClass: "bg-amber-200/10" },
  { id: "sunset", name: "שקיעה רכה", tintClass: "bg-rose-200/10" },
  { id: "lofi", name: "אור ערביים", tintClass: "bg-indigo-200/10" },
  { id: "night", name: "לילה שקט", tintClass: "bg-slate-300/10" },
];

const PETS = {
  mochi: {
    name: "מוצ׳י",
    alt: "מוצ׳י, צ׳יוואווה קטנה בשחור ולבן עם קולר ורוד",
    petAria: "ליטוף למוצ׳י",
    awayText:
      "מוצ׳י יצאה לטיול ארוך. טיול אמיתי איתה בחוץ יחזיר אותה הביתה בחינם.",
    statusLabels: { sad: "עצובה", sick: "חולה", sleepy: "נחה" },
    accessories: [
      ["mochi-bow", "פפיון ורוד"],
      ["mochi-scarf", "צעיף חורף"],
      ["mochi-bone", "צעצוע עצם"],
      ["mochi-crown", "כתר נסיכה"],
    ],
    reactions: {
      pet: "מוצ׳י מקשקשת בזנב.",
      feed: "טעים לה מאוד.",
      play: "מוצ׳י קופצת אחרי הכדור.",
      bath: "נקייה ומבריקה.",
      vet: "מרגישה טוב יותר.",
      search: "חזרה הביתה.",
    },
    bathLabel: "רחצה",
  },
  charlie: {
    name: "צ׳ארלי",
    alt: "צ׳ארלי, חתול שחור גדול",
    petAria: "ליטוף לצ׳ארלי",
    awayText: "צ׳ארלי יצא לטיול ארוך.",
    statusLabels: { sad: "עצוב", sick: "חולה", sleepy: "נח" },
    accessories: [
      ["charlie-bell", "קולר פעמון"],
      ["charlie-hat", "כובע ג׳נטלמן"],
      ["charlie-fish", "צעצוע דג"],
    ],
    reactions: {
      pet: "צ׳ארלי מגרגר בשקט.",
      feed: "טעים לו מאוד.",
      play: "צ׳ארלי עוקב אחרי החוט.",
      bath: "פרווה מבריקה ומסורקת.",
      vet: "מרגיש טוב יותר.",
      search: "חזר לכרית שלו.",
    },
    bathLabel: "סירוק",
  },
};

function canPetSleep(petId, pet, resting) {
  return (
    resting &&
    pet.status !== "away" &&
    pet.status !== "sad" &&
    pet.status !== "sick" &&
    Boolean(PET_SPRITES[petId]?.sprites?.sleep)
  );
}

const DECOR_ITEMS = [
  { id: "rug", label: "שטיח חמים", alwaysAvailable: true },
  { id: "plant", label: "עציץ ירוק", alwaysAvailable: true },
  { id: "salt-lamp", label: "מנורת מלח", unlockId: "salt-lamp" },
  { id: "tarnaby-lamp", label: "מנורת TÄRNABY", unlockId: "tarnaby-lamp" },
];

function StatMeter({ petName, stat, value }) {
  const v = Math.round(value);
  const low = v < LOW_THRESHOLD;
  const label = STAT_LABELS[stat].label;
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-2xs">
        <span className="font-semibold text-ink-soft">{label}</span>
        <span
          dir="ltr"
          className={`tabular-nums font-semibold ${
            low ? "text-alert" : "text-ink-muted"
          }`}
        >
          {v}
        </span>
      </div>
      <div
        className="h-2.5 overflow-hidden rounded-full border border-line bg-soft"
        role="progressbar"
        aria-label={`${petName} ${label}`}
        aria-valuenow={v}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            low ? "bg-alert" : "bg-moss"
          }`}
          style={{ width: `${v}%` }}
        />
      </div>
    </div>
  );
}

export default function CozyPetRoom({
  resting,
  elapsedMin,
  pending,
  onToggleRecovery,
}) {
  const cabin = useCabin();
  const {
    owned = [],
    dogTreats = 0,
    unlockedFurniture = [],
    roomLighting = "sunset",
    placedDecor = ["rug", "plant", "salt-lamp"],
  } = cabin;
  const pets = cabin.pets ?? initialPets(cabin.petHappiness);

  const [reaction, setReaction] = useState({});
  const [activeAnim, setActiveAnim] = useState({});
  const [notice, setNotice] = useState(null);
  const [activeTab, setActiveTab] = useState("interact"); // 'interact' | 'nap' | 'decor'
  const [heartBursts, setHeartBursts] = useState([]);
  const burstIdRef = useRef(0);
  const playIdRef = useRef(0);
  const reactionTimers = useRef({});
  const noticeTimerRef = useRef(null);

  useEffect(() => {
    const timers = reactionTimers.current;
    return () => {
      clearTimeout(noticeTimerRef.current);
      Object.values(timers).forEach(clearTimeout);
    };
  }, []);

  const currentLighting =
    LIGHTING_MODES.find((l) => l.id === roomLighting) || LIGHTING_MODES[1];

  const spawnHearts = (petId) => {
    const newHearts = Array.from({ length: 5 }, () => {
      burstIdRef.current += 1;
      return {
        id: burstIdRef.current,
        pet: petId,
        drift: Math.round((Math.random() - 0.5) * 70),
        delay: Math.round(Math.random() * 140),
      };
    });
    const ids = new Set(newHearts.map((h) => h.id));
    setHeartBursts((prev) => [...prev.slice(-16), ...newHearts]);
    setTimeout(() => {
      setHeartBursts((prev) => prev.filter((h) => !ids.has(h.id)));
    }, 1300);
  };

  const handleAnimDone = (petId, animId) => {
    setActiveAnim((prev) =>
      prev[petId]?.id === animId ? { ...prev, [petId]: null } : prev,
    );
  };

  const doAction = (petId, action) => {
    const r = petAction(petId, action);
    if (!r.ok) {
      setNotice({ petId, text: r.message });
      clearTimeout(noticeTimerRef.current);
      noticeTimerRef.current = setTimeout(() => setNotice(null), 2800);
      return;
    }
    setNotice(null);
    spawnHearts(petId);

    const sprite = PET_SPRITES[petId]?.sprites?.[action];
    let reactionMs = 2200;
    if (sprite) {
      playIdRef.current += 1;
      const id = playIdRef.current;
      setActiveAnim((prev) => ({ ...prev, [petId]: { key: action, id } }));
      const animMs = sprite.steps.reduce((sum, [, ms]) => sum + ms, 0);
      reactionMs = Math.max(2200, animMs);
    } else {
      setActiveAnim((prev) => ({ ...prev, [petId]: null }));
    }

    setReaction((prev) => ({
      ...prev,
      [petId]: PETS[petId].reactions[action],
    }));
    clearTimeout(reactionTimers.current[petId]);
    reactionTimers.current[petId] = setTimeout(
      () => setReaction((prev) => ({ ...prev, [petId]: null })),
      reactionMs,
    );
  };

  const handleToggleDecor = (decorId) => {
    const isPlaced = placedDecor.includes(decorId);
    const updated = isPlaced
      ? placedDecor.filter((d) => d !== decorId)
      : [...placedDecor, decorId];
    setCabin((s) => ({ ...s, placedDecor: updated }));
  };

  const handleSetLighting = (modeId) => {
    setCabin((s) => ({ ...s, roomLighting: modeId }));
  };

  // Active furniture shown in the "בחדר" row (including charlie-bed when owned)
  const activeFurniture = [
    ...DECOR_ITEMS.filter(
      (item) =>
        placedDecor.includes(item.id) &&
        (item.alwaysAvailable || unlockedFurniture.includes(item.unlockId)),
    ).map((item) => item.label),
    ...(owned.includes("charlie-bed") ? ["כרית ענקית לצ׳ארלי"] : []),
  ];

  const sleepingPetIds = PET_IDS.filter((id) =>
    canPetSleep(id, pets[id], resting),
  );

  const renderPetBlock = (petId) => {
    const def = PETS[petId];
    const pet = pets[petId];
    const isAway = pet.status === "away";
    const isSoftened = pet.status === "sad" || pet.status === "sick";
    const sleepy = !isAway && (resting || pet.energy < LOW_THRESHOLD);
    const canSleep = canPetSleep(petId, pet, resting);
    const anim = activeAnim[petId];
    const spriteKey = anim ? anim.key : canSleep ? "sleep" : null;
    const spriteLoop = !anim && canSleep;
    const displayMood = isAway ? "בטיול ארוך" : moodLabel(petId, pet);
    const ownedAccessories = def.accessories.filter(([id]) => owned.includes(id));

    return (
      <section
        key={petId}
        aria-labelledby={`pet-heading-${petId}`}
        className="space-y-3 border-b border-line pb-5 last:border-b-0 last:pb-1"
      >
        {/* Portrait or empty dashed frame when away */}
        {isAway ? (
          <div className="flex min-h-[160px] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line bg-paper px-4 py-6 text-center">
            <p className="font-display text-base text-ink">
              {def.name}
            </p>
            <p className="text-xs text-ink-soft">{def.awayText}</p>
          </div>
        ) : (
          <div className="pic-frame relative">
            <button
              type="button"
              onClick={() => doAction(petId, "pet")}
              aria-label={def.petAria}
              className="relative block w-full overflow-hidden rounded-[15px] bg-paper text-center"
            >
              <PetSprite
                petId={petId}
                spriteKey={spriteKey}
                playId={anim?.id ?? 0}
                loop={spriteLoop}
                alt={def.alt}
                className={isSoftened ? "opacity-75 saturate-50" : ""}
                onDone={
                  anim ? () => handleAnimDone(petId, anim.id) : undefined
                }
              />

              {/* Subtle daylight tint from selected room lighting */}
              <span
                className={`pointer-events-none absolute inset-0 ${currentLighting.tintClass}`}
                aria-hidden="true"
              />

              {/* Status or sleepy badge on the picture */}
              {(isSoftened || sleepy) && (
                <span className="pointer-events-none absolute right-3 top-3 rounded-full border border-ink/15 bg-surface px-2.5 py-0.5 text-2xs font-bold text-berry">
                  {pet.status === "sick"
                    ? def.statusLabels.sick
                    : pet.status === "sad"
                      ? def.statusLabels.sad
                      : def.statusLabels.sleepy}
                </span>
              )}

              {/* Hearts burst on this pet's own picture */}
              {heartBursts
                .filter((h) => h.pet === petId)
                .map((h) => (
                  <Heart
                    key={h.id}
                    style={{
                      "--drift": `${h.drift}px`,
                      animationDelay: `${h.delay}ms`,
                    }}
                    className="animate-heart-float pointer-events-none absolute bottom-12 left-1/2 z-20 h-5 w-5 fill-berry text-berry"
                    aria-hidden="true"
                  />
                ))}
            </button>
          </div>
        )}

        {/* Name & mood/reaction header */}
        <div className="flex items-baseline justify-between gap-2">
          <h3
            id={`pet-heading-${petId}`}
            className="shrink-0 font-display text-xl text-ink"
          >
            {def.name}
          </h3>
          {reaction[petId] ? (
            <span
              role="status"
              aria-live="polite"
              className="min-w-0 truncate text-xs font-semibold text-moss"
            >
              {reaction[petId]}
            </span>
          ) : (
            <span
              className={`min-w-0 truncate text-xs font-semibold ${
                pet.status === "ok" ? "text-ink-muted" : "text-berry"
              }`}
            >
              {displayMood}
            </span>
          )}
        </div>

        {/* Owned accessories */}
        {ownedAccessories.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 text-2xs text-ink-soft">
            <span className="font-semibold text-ink-muted">אביזרים:</span>
            {ownedAccessories.map(([id, label]) => (
              <span
                key={id}
                className="rounded-full border border-ink/15 bg-surface px-2.5 py-0.5 font-semibold text-ink"
              >
                {label}
              </span>
            ))}
          </div>
        )}

        {/* Four meters */}
        {!isAway && (
          <div className="grid grid-cols-2 gap-x-4 gap-y-2">
            {STATS.map((s) => (
              <StatMeter
                key={s}
                petName={def.name}
                stat={s}
                value={pet[s]}
              />
            ))}
          </div>
        )}

        {/* Vet button when sick */}
        {pet.status === "sick" && (
          <button
            type="button"
            onClick={() => doAction(petId, "vet")}
            className="btn w-full"
          >
            <Stethoscope className="h-4 w-4" aria-hidden />
            <span>
              וטרינר ותרופה (<CoinAmount amount={VET_COST} />)
            </span>
          </button>
        )}

        {/* Search button when away, or 2x2 care buttons */}
        {isAway ? (
          <button
            type="button"
            onClick={() => doAction(petId, "search")}
            className="btn w-full"
          >
            <Search className="h-4 w-4" aria-hidden />
            <span>
              לחפש את {def.name} (<CoinAmount amount={SEARCH_COST} />)
            </span>
          </button>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => doAction(petId, "feed")}
              className="btn btn-light flex-col gap-0.5 py-2"
            >
              <span>האכלה</span>
              <span className="font-sans text-2xs font-normal text-ink-muted">
                {petId === "mochi" && dogTreats > 0
                  ? `חטיף (${dogTreats})`
                  : `${FOOD_COST} מטבעות`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => doAction(petId, "play")}
              disabled={pet.status === "sad"}
              className="btn btn-light flex-col gap-0.5 py-2"
            >
              <span>משחק</span>
              <span className="font-sans text-2xs font-normal text-ink-muted">
                מוריד אנרגיה
              </span>
            </button>

            <button
              type="button"
              onClick={() => doAction(petId, "bath")}
              className="btn btn-light flex-col gap-0.5 py-2"
            >
              <span>{def.bathLabel}</span>
              <span className="font-sans text-2xs font-normal text-ink-muted">
                פעם בשעתיים
              </span>
            </button>

            <button
              type="button"
              onClick={() => doAction(petId, "pet")}
              className="btn btn-light flex-col gap-0.5 py-2"
            >
              <span>ליטוף</span>
              <span className="font-sans text-2xs font-normal text-ink-muted">
                חינם
              </span>
            </button>
          </div>
        )}

        {notice?.petId === petId && (
          <p
            role="status"
            className="rounded-xl border border-berry/30 bg-berry/10 px-3 py-2 text-xs font-semibold text-berry"
          >
            {notice.text}
          </p>
        )}
      </section>
    );
  };

  return (
    <div className="space-y-4 text-right" dir="rtl">
      {/* Shared nap status line visible above sub-tabs whichever tab is open */}
      {resting && (
        <div
          role="status"
          className="flex items-center justify-between gap-2 rounded-xl border border-moss/30 bg-moss/10 px-3 py-2 text-xs font-semibold text-moss"
        >
          <span className="inline-flex items-center gap-1.5">
            <Moon className="h-4 w-4 shrink-0" aria-hidden />
            <span>
              שנ״צ משותף:{" "}
              <span dir="ltr" className="tabular-nums">
                {elapsedMin}
              </span>{" "}
              דק׳
            </span>
          </span>
          <span dir="ltr" className="tabular-nums">
            +{pending} מטבעות
          </span>
        </div>
      )}

      {/* Room furniture summary row */}
      <div className="flex flex-wrap items-center gap-1.5 text-2xs text-ink-soft">
        <span className="font-semibold text-ink-muted">בחדר:</span>
        {activeFurniture.length > 0 ? (
          activeFurniture.map((label) => (
            <span
              key={label}
              className="rounded-full border border-ink/15 bg-surface px-2.5 py-0.5 font-semibold text-ink"
            >
              {label}
            </span>
          ))
        ) : (
          <span className="text-ink-muted">אין פריטים מוצבים כרגע</span>
        )}
      </div>

      {/* Sub-tabs: טיפול, שנ״צ, עיצוב */}
      <div
        role="tablist"
        aria-label="אפשרויות החדר"
        className="grid grid-cols-3 gap-1.5 border-b border-line pb-3"
      >
        {[
          ["interact", "טיפול"],
          ["nap", "שנ״צ"],
          ["decor", "עיצוב"],
        ].map(([id, label]) => {
          const selected = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTab(id)}
              className={`min-h-11 rounded-[14px] font-display text-sm transition-colors ${
                selected
                  ? "bg-moss text-surface"
                  : "border border-line bg-surface text-ink-soft hover:bg-soft"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Care (Mochi first, then Charlie) */}
      {activeTab === "interact" && (
        <div className="space-y-5">
          {renderPetBlock("mochi")}
          {renderPetBlock("charlie")}
          <p className="flex items-start gap-2 text-2xs text-ink-muted">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-moss" aria-hidden />
            <span>
              טיול אמיתי עם מוצ׳י ומשימות הסירוק ברולטת הבית מטפלים בהם גם כאן.
            </span>
          </p>
        </div>
      )}

      {/* Tab 2: Shared Nap */}
      {activeTab === "nap" && (
        <div className="space-y-3 py-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 font-display text-base text-ink">
              <Moon className="h-4 w-4 text-moss" aria-hidden />
              <span>שנת צהריים משותפת</span>
            </h3>
            <span className="text-2xs text-ink-muted">
              עד{" "}
              <span dir="ltr" className="tabular-nums">
                {RECOVERY_DAILY_CAP}
              </span>{" "}
              מטבעות ביום
            </span>
          </div>

          <p className="text-xs leading-relaxed text-ink-soft">
            בזמן מנוחה האנרגיה של מוצ׳י ושל צ׳ארלי מתמלאת. כל 5 דקות מנוחה
            צוברות מטבע לחדר, גם כשהמסך כבוי.
          </p>

          {sleepingPetIds.length > 0 && (
            <div
              className={
                sleepingPetIds.length > 1
                  ? "grid grid-cols-2 gap-2.5"
                  : "mx-auto w-full max-w-[260px]"
              }
            >
              {sleepingPetIds.map((petId) => (
                <div key={petId} className="pic-frame">
                  <div className="overflow-hidden rounded-[15px]">
                    <PetSprite
                      petId={petId}
                      spriteKey="sleep"
                      loop
                      alt={PETS[petId].alt}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={onToggleRecovery}
            className="btn w-full"
          >
            {resting ? (
              <>
                <Sun className="h-4 w-4" aria-hidden />
                <span>
                  סיום השנ״צ ואיסוף <CoinAmount amount={pending} />
                </span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4" aria-hidden />
                <span>להתחיל שנ״צ משותף</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Tab 3: Decor & Lighting */}
      {activeTab === "decor" && (
        <div className="space-y-4 py-1">
          <div className="space-y-2">
            <h3 className="font-display text-base text-ink">
              תאורת אווירה
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {LIGHTING_MODES.map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  aria-pressed={roomLighting === mode.id}
                  onClick={() => handleSetLighting(mode.id)}
                  className="choice justify-start"
                >
                  <span
                    className={`h-4 w-4 shrink-0 rounded-full border border-ink/20 ${mode.tintClass}`}
                    aria-hidden="true"
                  />
                  <span>{mode.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 border-t border-line pt-3">
            <h3 className="font-display text-base text-ink">
              רהיטים בחדר
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {DECOR_ITEMS.filter(
                (item) =>
                  item.alwaysAvailable ||
                  unlockedFurniture.includes(item.unlockId),
              ).map((item) => {
                const isPlaced = placedDecor.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={isPlaced}
                    onClick={() => handleToggleDecor(item.id)}
                    className="choice"
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
