import { BatteryCharging, Home, Heart, Sparkles } from "lucide-react";
import SelfCareRoutine from "../components/SelfCareRoutine";
import WeeklyRecharge from "../components/WeeklyRecharge";
import CollapsibleCard from "../components/CollapsibleCard";
import HomeResetOrganization from "../components/HomeResetOrganization";
import DateNightRoulette from "../components/DateNightRoulette";
import { DATE_IDEAS } from "../data/dateIdeas";
import { weeklyIdea } from "../lib/weeklyRecharge";
import { useCabin } from "../store";

export default function Lifestyle() {
  const cabin = useCabin();
  const rechargeIdea = weeklyIdea(cabin);
  const rechargeBadge = cabin.weeklyRecharge?.done
    ? "בוצע השבוע"
    : rechargeIdea?.title;

  return (
    <div className="space-y-2 text-right" dir="rtl">
      {/* 1. Personal care routine: daily / weekly / monthly */}
      <CollapsibleCard
        id="lifestyle-selfcare"
        title="שגרת טיפוח אישית"
        badge="יומי • שבועי • חודשי — רשימות שאפשר לערוך"
        icon={Sparkles}
      >
        <SelfCareRoutine />
      </CollapsibleCard>

      {/* 2. Weekly personal recharge */}
      <CollapsibleCard
        id="lifestyle-recharge"
        title="הטענה של השבוע"
        badge={rechargeBadge}
        icon={BatteryCharging}
      >
        <WeeklyRecharge />
      </CollapsibleCard>

      {/* 3. Home Reset & Organization */}
      <CollapsibleCard
        id="lifestyle-home-reset"
        title="שגרת טיפוח הבית ואיפוס שבועי"
        badge="טיפוח, נרות, צמחים וסירוק חיות • רהיטים לחדר הוירטואלי"
        icon={Home}
      >
        <HomeResetOrganization />
      </CollapsibleCard>

      {/* 3. Date Night Roulette */}
      <CollapsibleCard
        id="lifestyle-date-roulette"
        title="רולטת הדייטים עם גיא"
        badge={
          <>
            <span dir="ltr" className="tabular-nums">
              {DATE_IDEAS.length}
            </span>{" "}
            רעיונות מוגני גב ומותאמים לבררנים
          </>
        }
        icon={Heart}
      >
        <DateNightRoulette />
      </CollapsibleCard>
    </div>
  );
}
