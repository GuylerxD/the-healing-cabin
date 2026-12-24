import { useState, useEffect } from "react";
import { ShoppingBag, Star, PawPrint } from "lucide-react";
import { setCabin, todayKey, useCabin, useToday } from "../store";
import { recoveryCoins } from "../lib/recovery";
import AchievementBadges from "../components/AchievementBadges";
import CollapsibleCard from "../components/CollapsibleCard";
import CozyPetRoom from "../components/CozyPetRoom";

const SHOP = [
  { id: "mochi-bow", pet: "mochi", name: "פפיון ורוד", price: 100 },
  { id: "charlie-bell", pet: "charlie", name: "קולר פעמון", price: 100 },
  { id: "mochi-scarf", pet: "mochi", name: "צעיף חורף", price: 180 },
  { id: "charlie-hat", pet: "charlie", name: "כובע ג׳נטלמן", price: 180 },
  { id: "mochi-bone", pet: "mochi", name: "צעצוע עצם", price: 280 },
  { id: "charlie-fish", pet: "charlie", name: "צעצוע דג", price: 280 },
  { id: "mochi-crown", pet: "mochi", name: "כתר נסיכה", price: 450 },
  { id: "charlie-bed", pet: "charlie", name: "כרית מלוכה ענקית", price: 450 },
];

function buy(item) {
  setCabin((s) =>
    s.coins < item.price || s.owned.includes(item.id)
      ? s
      : { ...s, coins: s.coins - item.price, owned: [...s.owned, item.id] },
  );
}

function useNow(active) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [active]);
  return now;
}

export default function Cabin() {
  const { coins, owned, recoveryStart } = useCabin();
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

      {/* 2. Badges */}
      <CollapsibleCard
        id="cabin-badges"
        title="מדליות והישגי ריפוי"
        badge="פרסי מטבעות לחדר"
        icon={Star}
      >
        <AchievementBadges />
      </CollapsibleCard>

      {/* 3. Accessory shop */}
      <CollapsibleCard
        id="cabin-shop"
        title="חנות אביזרים"
        badge={`${owned.length}/${SHOP.length} נרכשו`}
        icon={ShoppingBag}
      >
        <div className="grid grid-cols-2 gap-2.5">
          {SHOP.map((item) => {
            const has = owned.includes(item.id);
            const canAfford = coins >= item.price;
            return (
              <button
                key={item.id}
                type="button"
                disabled={has || !canAfford}
                onClick={() => buy(item)}
                className={
                  has
                    ? "flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-xl border border-moss/30 bg-moss/10 px-3 py-2.5 text-center"
                    : "btn btn-light flex-col gap-0.5 py-2.5"
                }
              >
                <span className="font-display text-sm font-semibold text-ink">
                  {item.name}
                </span>
                <span className="font-sans text-2xs font-normal text-ink-muted">
                  {item.pet === "mochi" ? "למוצ׳י" : "לצ׳ארלי"} ·{" "}
                  {has ? (
                    "שלך"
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
      </CollapsibleCard>
    </div>
  );
}
