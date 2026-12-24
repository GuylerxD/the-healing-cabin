import { Compass, Dog, Home, Heart, Sparkles } from "lucide-react";
import SelfCareRoutine from "../components/SelfCareRoutine";
import CollapsibleCard from "../components/CollapsibleCard";
import MochiWalkTracker from "../components/MochiWalkTracker";
import HomeResetOrganization from "../components/HomeResetOrganization";
import DateNightRoulette from "../components/DateNightRoulette";

export default function Lifestyle() {
  return (
    <div className="space-y-2 text-right" dir="rtl">
      {/* Title Banner */}
      <div className="flex items-center justify-between px-1">
        <div>
          <h2 className="text-lg font-bold text-bluebell flex items-center gap-2">
            <Compass className="h-5 w-5" />
            <span>אורח חיים, בית ודייטים (Lifestyle)</span>
          </h2>
          <p className="text-xs text-ink-muted">
            הרגלי שטח עם מוצ׳י, שגרת סדר בבית ורולטת בילויים זוגית בחיפה
          </p>
        </div>
        <span className="rounded-full bg-moss/20 border border-moss/30 px-3 py-1 text-xs font-bold text-moss">
          חיים בריאים
        </span>
      </div>

      {/* 1. Mochi's Real-World Walks */}
      <CollapsibleCard
        id="lifestyle-mochi-walks"
        title="טיולי שטח עם מוצ׳י בחיפה"
        badge="טיילות חיפה • חטיפי כלבים לחדר הריפוי"
        icon={Dog}
      >
        <MochiWalkTracker />
      </CollapsibleCard>

      {/* 2. Personal care routine: daily / weekly / monthly */}
      <CollapsibleCard
        id="lifestyle-selfcare"
        title="שגרת טיפוח אישית"
        badge="יומי • שבועי • חודשי — רשימות שאפשר לערוך"
        icon={Sparkles}
      >
        <SelfCareRoutine />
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
        title="רולטת דייטים בחיפה (מוגן גב & אכלנים בררנים)"
        badge="ארקייד, חדר בריחה, באולינג, וולט ומושבה"
        icon={Heart}
      >
        <DateNightRoulette />
      </CollapsibleCard>
    </div>
  );
}
