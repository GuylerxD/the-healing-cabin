import { useState, useEffect, useCallback } from "react";
import {
  Sun,
  Dumbbell,
  Utensils,
  HeartHandshake,
  House,
  Coins,
  Compass,
  Settings,
  TriangleAlert,
  X,
  ChevronsDownUp,
  ChevronsUpDown,
} from "lucide-react";
import SettingsModal from "./components/SettingsModal";
import { BACKUP_CHANGED_EVENT } from "./components/BackupSection";
import { isBackupDue } from "./lib/backup";
import {
  useCabin,
  setCabin,
  toggleSectionCollapsed,
  areTabSectionsCollapsed,
  setTabSectionsCollapsed,
  rolloverSnackBank,
  rolloverMonthlyGoals,
  rolloverWeeklyRecharge,
  tickPets,
  STORAGE_ERROR_EVENT,
} from "./store";
import { PET_IDS, needsAttention } from "./lib/pets";
import { EATEN_LOG_KEY, syncEatenMeals } from "./lib/recipesSync";
import { formatHebrewDate, greetingForHour } from "./lib/dayStatus";
import Today from "./screens/Today";
import Nutrition from "./screens/Nutrition";
import Movement from "./screens/Movement";
import Tracking from "./screens/Tracking";
import Cabin from "./screens/Cabin";
import Lifestyle from "./screens/Lifestyle";
import SmartBubbles from "./components/SmartBubbles";
import InAppPillReminder from "./components/InAppPillReminder";

const TABS = [
  { id: "today", label: "היום", icon: Sun, Screen: Today },
  { id: "movement", label: "אימונים", icon: Dumbbell, Screen: Movement },
  { id: "nutrition", label: "תזונה", icon: Utensils, Screen: Nutrition },
  {
    id: "lifestyle",
    label: "אורח חיים",
    icon: HeartHandshake,
    Screen: Lifestyle,
  },
  { id: "tracking", label: "מעקב", icon: Compass, Screen: Tracking },
  { id: "cabin", label: "החדר", icon: House, Screen: Cabin },
];

export default function App() {
  const [activeTab, setActiveTab] = useState("today");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [storageFull, setStorageFull] = useState(false);
  const [backupDue, setBackupDue] = useState(() => isBackupDue());
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const onError = () => setStorageFull(true);
    const onBackup = () => setBackupDue(isBackupDue());
    window.addEventListener(STORAGE_ERROR_EVENT, onError);
    window.addEventListener(BACKUP_CHANGED_EVENT, onBackup);
    return () => {
      window.removeEventListener(STORAGE_ERROR_EVENT, onError);
      window.removeEventListener(BACKUP_CHANGED_EVENT, onBackup);
    };
  }, []);

  const { coins, longGoal, pets, collapsedSections } = useCabin();
  const currentTab = TABS.find((t) => t.id === activeTab) ?? TABS[0];
  const { Screen } = currentTab;
  const allCollapsed = areTabSectionsCollapsed(collapsedSections, activeTab);

  // Time-based updates: clock, weekly snack-bank bonus, pet decay, and meals eaten in My Recipes.
  // Run on load, every minute while open, and whenever the app returns to the foreground.
  useEffect(() => {
    const tick = () => {
      setNow(new Date());
      rolloverSnackBank();
      rolloverMonthlyGoals();
      rolloverWeeklyRecharge();
      tickPets();
      syncEatenMeals();
    };
    const onStorage = (e) => {
      if (e.key === EATEN_LOG_KEY || e.key === null) syncEatenMeals();
    };
    tick();
    const interval = setInterval(tick, 60_000);
    document.addEventListener("visibilitychange", tick);
    window.addEventListener("storage", onStorage);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  // Switch tab, optionally expand a card, and scroll it into view
  const handleNavigate = useCallback((tabId, cardId) => {
    setActiveTab(tabId);
    if (!cardId) return;
    toggleSectionCollapsed(cardId, false);
    // Movement has two sub-tabs; open the one that holds the card
    if (cardId.startsWith("movement-pad")) setCabin((s) => ({ ...s, movementTab: "pad" }));
    if (cardId === "movement-daily-workout") setCabin((s) => ({ ...s, movementTab: "daily" }));
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.getElementById(cardId)?.scrollIntoView({
          behavior: reduced ? "auto" : "smooth",
          block: "start",
        });
      });
    });
  }, []);

  const petsNeedCare =
    pets != null && PET_IDS.some((id) => needsAttention(pets[id]));

  const isToday = activeTab === "today";

  return (
    <div className="min-h-dvh pb-[calc(5.5rem+env(safe-area-inset-bottom))] select-none">
      {/* In-App Floating Pill Reminder Popup */}
      <InAppPillReminder />
      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />

      <header className="sticky top-0 z-20 border-b-[1.5px] border-line bg-header pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex max-w-md items-center justify-between gap-2 px-4 py-2.5">
          <div className="min-w-0">
            <h1 className="font-display text-2xl leading-tight text-ink">
              {isToday ? greetingForHour(now.getHours()) : currentTab.label}
            </h1>
            {isToday && (
              <p className="text-xs text-ink-muted">{formatHebrewDate(now)}</p>
            )}
            {isToday && longGoal && (
              <p className="truncate text-2xs text-ink-soft">{longGoal}</p>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {!isToday && (
              <button
                type="button"
                onClick={() =>
                  setTabSectionsCollapsed(activeTab, !allCollapsed)
                }
                aria-label={
                  allCollapsed ? "פתיחת כל הסעיפים" : "כיווץ כל הסעיפים"
                }
                title={allCollapsed ? "פתיחת כל הסעיפים" : "כיווץ כל הסעיפים"}
                className="flex min-h-11 min-w-11 items-center justify-center rounded-xl text-ink-soft transition-colors hover:bg-ink/5"
              >
                {allCollapsed ? (
                  <ChevronsUpDown className="h-5 w-5 text-moss" aria-hidden />
                ) : (
                  <ChevronsDownUp className="h-5 w-5 text-moss" aria-hidden />
                )}
              </button>
            )}

            <div
              className="flex min-h-11 items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1"
              aria-label={`${coins} מטבעות`}
            >
              <Coins className="h-4 w-4 text-honey" aria-hidden />
              <span
                dir="ltr"
                className="tabular-nums text-sm font-bold text-ink"
              >
                {coins}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label={
                backupDue ? "הגדרות, מומלץ לגבות את הנתונים" : "הגדרות"
              }
              title={backupDue ? "הגדרות, מומלץ לגבות" : "הגדרות"}
              className="relative flex min-h-11 min-w-11 items-center justify-center rounded-xl text-ink-soft transition-colors hover:bg-ink/5"
            >
              <Settings className="h-5 w-5 text-moss" aria-hidden />
              {backupDue && (
                <span
                  className="absolute right-2 top-2 h-2 w-2 rounded-full bg-alert ring-2 ring-header"
                  aria-hidden
                />
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-md space-y-3 px-3 pt-3">
        {storageFull && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-2xl border border-berry/40 bg-berry/10 p-4 text-right text-xs text-berry"
            dir="rtl"
          >
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <span className="flex-1">
              האחסון בדפדפן מלא. השינויים האחרונים לא נשמרו. כדאי לפנות מקום
              (למשל מתכונים ישנים ב-My Recipes) ולרענן.
            </span>
            <button
              type="button"
              onClick={() => setStorageFull(false)}
              aria-label="סגירת ההתראה"
              className="shrink-0"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          </div>
        )}

        {/* SmartBubbles renders here on all tabs except Today (Today places it below next step) */}
        {!isToday && (
          <SmartBubbles onNavigateTab={handleNavigate} activeTab={activeTab} />
        )}

        {isToday ? (
          <Today onNavigate={handleNavigate} now={now} />
        ) : (
          <Screen onNavigate={handleNavigate} />
        )}
      </main>

      <nav
        aria-label="ניווט ראשי"
        className="fixed inset-x-0 bottom-0 z-30 border-t-[1.5px] border-line bg-surface pb-[env(safe-area-inset-bottom)]"
      >
        <div className="mx-auto grid max-w-md grid-cols-6 gap-0.5 px-1 py-1">
          {TABS.map(({ id, label, icon: Icon }) => {
            const isActive = id === activeTab;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                aria-current={isActive ? "page" : undefined}
                aria-label={
                  id === "cabin" && petsNeedCare
                    ? `${label}, מוצ׳י וצ׳ארלי צריכים טיפול`
                    : undefined
                }
                className={`relative flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-[14px] px-0.5 py-1 transition-colors ${
                  isActive ? "bg-soft text-moss" : "text-ink-muted"
                }`}
              >
                {id === "cabin" && petsNeedCare && (
                  <span
                    className="absolute right-2 top-1.5 h-2 w-2 rounded-full bg-alert ring-2 ring-surface"
                    aria-hidden
                  />
                )}
                <Icon className="h-5 w-5 shrink-0" aria-hidden />
                <span className="whitespace-nowrap text-2xs font-semibold leading-none">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
