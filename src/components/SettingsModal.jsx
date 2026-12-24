import { useEffect, useState } from "react";
import {
  X,
  Settings,
  Pill,
  Star,
  Check,
  ShieldCheck,
  ChevronsUp,
  ChevronsDown,
} from "lucide-react";
import {
  areAllSectionsCollapsed,
  setAllSectionsCollapsed,
  setCabin,
  useCabin,
} from "../store";
import PillReminderToggle from "./PillReminderToggle";
import BackupSection from "./BackupSection";

function Section({ icon: Icon, title, hint, children }) {
  return (
    <section className="space-y-3 border-b border-ink/15 pb-5 last:border-b-0 last:pb-0">
      <div className="flex items-start gap-2.5">
        <Icon className="mt-0.5 h-5 w-5 shrink-0 text-moss" aria-hidden />
        <div>
          <h3 className="font-display text-base font-bold text-ink">{title}</h3>
          {hint && <p className="text-2xs text-ink-muted">{hint}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

export default function SettingsModal({ isOpen, onClose }) {
  const { longGoal = "", collapsedSections } = useCabin();
  const [goalDraft, setGoalDraft] = useState(longGoal);
  const [goalSaved, setGoalSaved] = useState(false);

  const isAllCollapsed = areAllSectionsCollapsed(collapsedSections);

  // Refresh the draft each time the window opens
  useEffect(() => {
    if (isOpen) {
      setGoalDraft(longGoal);
      setGoalSaved(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 sm:items-center sm:p-4"
      dir="rtl"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[90dvh] w-full max-w-md flex-col rounded-t-3xl border border-ink/15 bg-surface text-right sm:rounded-3xl"
      >
        <header className="flex items-center justify-between border-b border-ink/15 px-5 py-3">
          <h2
            id="settings-title"
            className="flex items-center gap-2 font-display text-lg font-bold text-ink"
          >
            <Settings className="h-5 w-5 text-moss" aria-hidden />
            <span>הגדרות</span>
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="סגירת ההגדרות"
            className="flex min-h-11 min-w-11 items-center justify-center rounded-xl text-ink-muted transition-colors hover:bg-ink/5"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </header>

        <div className="space-y-5 overflow-y-auto px-5 py-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
          <Section
            icon={isAllCollapsed ? ChevronsDown : ChevronsUp}
            title="תצוגת סעיפים"
            hint="פתיחה או כיווץ של כל הסעיפים בכל המסכים בבת אחת"
          >
            <button
              type="button"
              onClick={() => setAllSectionsCollapsed(!isAllCollapsed)}
              className="btn btn-light w-full"
            >
              {isAllCollapsed ? (
                <>
                  <ChevronsDown className="h-4 w-4" aria-hidden />
                  <span>פתיחת כל הסעיפים</span>
                </>
              ) : (
                <>
                  <ChevronsUp className="h-4 w-4" aria-hidden />
                  <span>כיווץ כל הסעיפים</span>
                </>
              )}
            </button>
          </Section>

          <Section
            icon={ShieldCheck}
            title="גיבוי ושחזור"
            hint="כל הנתונים שמורים רק בדפדפן. גיבוי שומר עליהם אם מחליפים טלפון או מנקים נתונים"
          >
            <BackupSection />
          </Section>

          <Section
            icon={Pill}
            title="התראות לגלולת זואלי"
            hint="שעה קבועה, התראת מערכת ותזכורת בתוך האפליקציה"
          >
            <PillReminderToggle />
          </Section>

          <Section
            icon={Star}
            title="המטרה הגדולה שלי"
            hint="אופציונלי. חלום רחוק שיופיע בראש מסך היום"
          >
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                setCabin((s) => ({
                  ...s,
                  longGoal: goalDraft.trim().slice(0, 40),
                }));
                setGoalSaved(true);
              }}
            >
              <input
                value={goalDraft}
                maxLength={40}
                onChange={(e) => {
                  setGoalDraft(e.target.value);
                  setGoalSaved(false);
                }}
                placeholder="למשל: טיול חלומות"
                className="min-h-11 min-w-0 flex-1 rounded-xl border border-ink/20 bg-paper px-3 py-2 text-sm text-ink placeholder:text-ink-muted"
              />
              <button type="submit" className="btn shrink-0">
                {goalSaved && <Check className="h-4 w-4" aria-hidden />}
                {goalSaved ? "נשמר" : "שמירה"}
              </button>
            </form>
          </Section>
        </div>
      </div>
    </div>
  );
}
