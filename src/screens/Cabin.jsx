import { useState, useEffect } from "react";
import { Check, ShoppingBag, Star, PawPrint } from "lucide-react";
import { setCabin, todayKey, useCabin, useToday } from "../store";
import { recoveryCoins } from "../lib/recovery";
import {
  ACCESSORIES,
  accessoryImage,
  buyAccessory,
  placedDecorIds,
  toggleWorn,
  wornItems,
} from "../lib/wardrobe";
import { goalProgress } from "../lib/monthlyGoals";
import MonthlyGoals from "../components/MonthlyGoals";
import CollapsibleCard from "../components/CollapsibleCard";
import CozyPetRoom from "../components/CozyPetRoom";
import PetScene from "../components/PetScene";

function useNow(active) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [active]);
  return now;
}

export default function Cabin({ onNavigate }) {
  const cabin = useCabin();
  const { coins, owned, recoveryStart } = cabin;
  const plan = cabin.monthlyGoals?.plan;
  const goalsDone = plan
    ? plan.goals.filter((g) => g.paid || goalProgress(cabin, g) >= g.target)
        .length
    : 0;
  const goalsTotal = plan?.goals.length ?? 4;
  const wornIds = ["mochi", "charlie"].flatMap((id) =>
    Object.values(wornItems(cabin, id)).map((a) => a.id),
  );
  const today = useToday();
  const resting = recoveryStart != null;
  const now = useNow(resting);
  const earnedToday = today.recoveryCoins ?? 0;
  const pending = resting ? recoveryCoins(recoveryStart, now, earnedToday) : 0;
  const elapsedMin = resting
    ? Math.floor(Math.max(0, now - recoveryStart) / 60_000)
    : 0;

  const toggleRecovery = () =>
    setCabin((s) => {
      if (s.recoveryStart == null) return { ...s, recoveryStart: Date.now() };
      const k = todayKey();
      const day = s.days[k] ?? {};
      const earned = recoveryCoins(
        s.recoveryStart,
        Date.now(),
        day.recoveryCoins ?? 0,
      );
      return {
        ...s,
        recoveryStart: null,
        coins: s.coins + earned,
        days: {
          ...s.days,
          [k]: { ...day, recoveryCoins: (day.recoveryCoins ?? 0) + earned },
        },
      };
    });

  return (
    <div className="space-y-1">
      {/* 1. Pet room */}
      <CollapsibleCard
        id="cabin-pet-room"
        title="החדר של מוצ׳י וצ׳ארלי"
        badge={resting ? "שנ״צ משותף פעיל" : "טיפול, שנ״צ ותאורת אווירה"}
        icon={PawPrint}
      >
        <CozyPetRoom
          resting={resting}
          elapsedMin={elapsedMin}
          pending={pending}
          onToggleRecovery={toggleRecovery}
        />
      </CollapsibleCard>

      {/* 2. Monthly goals */}
      <CollapsibleCard
        id="cabin-badges"
        title="ההישגים שלי החודש"
        badge={
          <>
            <span dir="ltr" className="tabular-nums">
              {goalsDone}/{goalsTotal}
            </span>{" "}
            הושגו
          </>
        }
        icon={Star}
      >
        <MonthlyGoals onNavigate={onNavigate} />
      </CollapsibleCard>

      {/* 3. Accessory shop */}
      <CollapsibleCard
        id="cabin-shop"
        title="חנות אביזרים"
        badge={`${owned.length}/${ACCESSORIES.length} נרכשו, רואים אותם בחדר`}
        icon={ShoppingBag}
      >
        <div className="space-y-3">
          <p className="text-xs text-ink-soft">
            פריט שקנית נשאר שלך. נגיעה בו מלבישה או מורידה אותו בציור שבחדר.
          </p>
          {/* Both pets as they look now, so a tap shows its result right here */}
          <div className="grid grid-cols-2 gap-2.5">
            {[
              ["mochi", "מוצ׳י עם האביזרים שלה"],
              ["charlie", "צ׳ארלי עם האביזרים שלו"],
            ].map(([petId, alt]) => (
              <div key={petId} className="pic-frame">
                <div className="overflow-hidden rounded-[15px]">
                  <PetScene
                    petId={petId}
                    worn={wornItems(cabin, petId)}
                    decor={placedDecorIds(cabin)}
                    lighting={cabin.roomLighting}
                    alt={alt}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {ACCESSORIES.map((item) => {
              const has = owned.includes(item.id);
              const isWorn = wornIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={!has && coins < item.price}
                  aria-pressed={has ? isWorn : undefined}
                  onClick={() =>
                    setCabin((s) =>
                      has ? toggleWorn(s, item.id) : buyAccessory(s, item.id),
                    )
                  }
                  className="btn btn-light flex-col gap-1 px-2 py-2.5"
                >
                  <img
                    src={`${import.meta.env.BASE_URL}${accessoryImage(item.id)}`}
                    alt=""
                    draggable={false}
                    className={`h-16 w-full object-contain ${has ? "" : "opacity-70"}`}
                  />
                  <span className="text-sm text-ink">{item.name}</span>
                  <span className="inline-flex items-center gap-1 font-sans text-2xs text-ink-muted">
                    {item.pet === "mochi" ? "למוצ׳י" : "לצ׳ארלי"} ·{" "}
                    {has ? (
                      isWorn ? (
                        <span className="inline-flex items-center gap-1 font-bold text-moss">
                          <Check className="h-3.5 w-3.5" aria-hidden />
                          בציור
                        </span>
                      ) : (
                        "שלך, לא בשימוש"
                      )
                    ) : (
                      <>
                        <span dir="ltr" className="tabular-nums">
                          {item.price}
                        </span>{" "}
                        מטבעות
                      </>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </CollapsibleCard>
    </div>
  );
}
