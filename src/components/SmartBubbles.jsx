import { useState, useEffect } from "react";
import {
  Coffee,
  BatteryCharging,
  Wind,
  Footprints,
  Check,
  Play,
  Square,
  Sparkles,
  Headphones,
  Flame,
} from "lucide-react";
import { updateToday, useToday } from "../store";
import { RECHARGE_IDEAS } from "../data/rechargeIdeas";
import RechargeIdea from "./RechargeIdea";

function DoneButton({ done, onDone, label, doneLabel }) {
  return (
    <button
      type="button"
      disabled={done}
      onClick={onDone}
      className="btn text-xs"
    >
      <Check className="h-4 w-4 shrink-0" aria-hidden />
      <span>{done ? doneLabel : label}</span>
    </button>
  );
}

export default function SmartBubbles({ onNavigateTab, activeTab }) {
  const today = useToday();

  // 1. PCOS Bloating: only on tracking tab
  const showBloat = activeTab === "tracking" && today.fit === "tight";

  // 2. Low Energy: only on tracking tab
  const showLowEnergy =
    activeTab === "tracking" && (today.energy === 1 || today.energy === 2);

  // 3. Low Mood (שפוף 🌧️): shows ONLY on the cabin tab as requested
  const showMoodHaven = activeTab === "cabin" && today.mood === 0;

  // 4. Asthma / Heavy breathing: heavyBreathing is true (shown when relevant)
  const showAsthma = !!today.heavyBreathing;

  // 5. Glucose / PCOS balance: a meal was eaten today (shown on nutrition)
  const showGlucose = activeTab === "nutrition" && (today.meals ?? 0) > 0;

  // Mood Haven Tab selection
  const [moodTab, setMoodTab] = useState("diffuser"); // diffuser | audio | recharge
  const [rechargeIdx, setRechargeIdx] = useState(() =>
    Math.floor(Math.random() * RECHARGE_IDEAS.length),
  );
  const rechargeIdea = RECHARGE_IDEAS[rechargeIdx];
  const rechargeDone = !!today.goalMarks?.recharge;

  // State for Breathing 4-7-8 exercise
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathPhase, setBreathPhase] = useState("שאיפה דרך האף 👃 (4 שניות)");
  const [breathCount, setBreathCount] = useState(4);

  useEffect(() => {
    if (!breathingActive) return;
    let step = 0; // 0: inhale(4s), 1: hold(7s), 2: exhale(8s)
    let left = 4;

    const interval = setInterval(() => {
      left -= 1;
      if (left <= 0) {
        step = (step + 1) % 3;
        if (step === 0) {
          left = 4;
          setBreathPhase("שאיפה דרך האף 👃 (4 שניות)");
        } else if (step === 1) {
          left = 7;
          setBreathPhase("החזקת נשימה ⏸️ (7 שניות)");
        } else {
          left = 8;
          setBreathPhase("נשיפה איטית דרך הפה 🌬️ (8 שניות)");
        }
      }
      setBreathCount(left);
    }, 1000);

    return () => clearInterval(interval);
  }, [breathingActive]);

  if (
    !showBloat &&
    !showLowEnergy &&
    !showMoodHaven &&
    !showAsthma &&
    !showGlucose
  ) {
    return null;
  }

  return (
    <div className="space-y-3">
      {/* Haven Bubble: Low Mood Support (שפוף 🌧️) */}
      {showMoodHaven && (
        <section className="space-y-3 rounded-2xl border border-ink/15 bg-surface p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-berry" />
              <h3 className="font-display text-base font-bold text-berry">
                בקתת הרוגע והנפש שלך 💜
              </h3>
            </div>
            <span className="text-2xs text-ink-soft">חיבוק עצמי חם</span>
          </div>
          <p className="text-xs leading-relaxed text-ink">
            זה בסדר גמור להרגיש שפוף היום. קחי לעצמך מרחב מוגן, הרפי ציפיות
            והתפנקי באחד מהדברים המרגיעים הבאים:
          </p>

          {/* Sub tabs inside Mood Bubble */}
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { id: "diffuser", label: "אדים 🌿", done: !!today.diffuserOn },
              { id: "audio", label: "מוזיקה 🎧", done: !!today.calmMusic },
              { id: "recharge", label: "הטענה 🔋", done: rechargeDone },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={moodTab === tab.id}
                onClick={() => setMoodTab(tab.id)}
                className="choice px-1.5 text-2xs whitespace-nowrap"
              >
                {tab.done && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden />}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* View 1: Diffuser & Essential Oils */}
          {moodTab === "diffuser" && (
            <div className="space-y-2 border-t border-ink/15 pt-3">
              <div className="flex items-center gap-2 text-xs font-bold text-bluebell">
                <Flame className="h-4 w-4" aria-hidden />
                <span>הדלקת מכשיר אדים ושמנים אתריים מומלצים:</span>
              </div>
              <ul className="space-y-1.5 pr-1 text-xs text-ink">
                <li className="flex items-start gap-1.5">
                  <span>🌸</span>
                  <span>
                    <strong>לבנדר (Lavender):</strong> 3-4 טיפות להורדת קורטיזול
                    וחרדה.
                  </span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span>🍊</span>
                  <span>
                    <strong>תפוז מתוק או ברגמוט:</strong> מעלה חיוניות ומצב רוח
                    עדין.
                  </span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span>🍃</span>
                  <span>
                    <strong>אקליפטוס / מנטה:</strong> פותח דרכי נשימה ומטהר את
                    האוויר.
                  </span>
                </li>
              </ul>
              <div className="flex justify-end pt-1">
                <DoneButton
                  done={!!today.diffuserOn}
                  onDone={() => updateToday({ diffuserOn: true }, 2)}
                  label="הדלקתי את המכשיר (+2 מטבעות)"
                  doneLabel="הדלקתי אדים (+2 מטבעות)"
                />
              </div>
            </div>
          )}

          {/* View 2: Audio & Calming Sounds */}
          {moodTab === "audio" && (
            <div className="space-y-2 border-t border-ink/15 pt-3">
              <div className="flex items-center gap-2 text-xs font-bold text-berry">
                <Headphones className="h-4 w-4" aria-hidden />
                <span>מוזיקה וצלילים להורדת עומס רגשי:</span>
              </div>
              <div className="grid grid-cols-1 gap-2 pt-1">
                <a
                  href="https://www.youtube.com/results?search_query=cozy+lofi+rain+cabin+chill"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-light w-full justify-between text-xs"
                >
                  <span>☕ מוזיקת Lo-Fi בבקתה חמימה וגשם</span>
                  <Play className="h-3.5 w-3.5 shrink-0 text-berry" aria-hidden />
                </a>
                <a
                  href="https://www.youtube.com/results?search_query=528hz+release+anxiety+healing+frequency"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-light w-full justify-between text-xs"
                >
                  <span>✨ תדר 528Hz לשחרור מתח והרגעת הגוף</span>
                  <Play className="h-3.5 w-3.5 shrink-0 text-bluebell" aria-hidden />
                </a>
              </div>
              <div className="flex justify-end pt-1">
                <DoneButton
                  done={!!today.calmMusic}
                  onDone={() => updateToday({ calmMusic: true }, 2)}
                  label="שמעתי מוזיקה מרגיעה (+2 מטבעות)"
                  doneLabel="שמעתי מוזיקה (+2 מטבעות)"
                />
              </div>
            </div>
          )}

          {/* View 3: Personal Recharge */}
          {moodTab === "recharge" && (
            <div className="space-y-2.5 border-t border-ink/15 pt-3">
              <div className="flex items-center gap-2 text-xs font-bold text-moss">
                <BatteryCharging className="h-4 w-4" aria-hidden />
                <span>הטענה אישית קטנה ל-5 עד 20 דקות:</span>
              </div>
              {rechargeDone ? (
                <div className="rounded-xl border border-line bg-paper/60 p-3 text-xs leading-relaxed text-ink">
                  {today.rechargeIdea
                    ? `עשית היום: ${today.rechargeIdea}`
                    : "סימנת לעצמך רגע של הטענה אישית היום."}
                </div>
              ) : (
                <RechargeIdea
                  idea={rechargeIdea}
                  onNext={() =>
                    setRechargeIdx((i) => (i + 1) % RECHARGE_IDEAS.length)
                  }
                />
              )}
              <div className="flex justify-end pt-1">
                <DoneButton
                  done={rechargeDone}
                  onDone={() =>
                    updateToday(
                      {
                        rechargePaid: true,
                        rechargeIdea,
                        goalMarks: { ...today.goalMarks, recharge: true },
                      },
                      today.rechargePaid ? 0 : 2,
                    )
                  }
                  label={
                    today.rechargePaid
                      ? "עשיתי"
                      : "עשיתי (+2 מטבעות)"
                  }
                  doneLabel="בוצע היום"
                />
              </div>
            </div>
          )}
        </section>
      )}

      {/* Bubble 1: PCOS Bloating & Insulin Sensitivity (Only on tracking tab) */}
      {showBloat && (
        <section className="space-y-2 rounded-2xl border border-berry/30 bg-surface p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Coffee className="h-5 w-5 text-berry" />
              <h3 className="font-display text-base font-bold text-berry">
                הקלה על נפיחות ועומס ל-PCOS 🍵
              </h3>
            </div>
            {today.teaLogged && (
              <span className="text-xs font-bold text-bluebell">
                רוויה ונעימה ✨
              </span>
            )}
          </div>
          <p className="text-xs leading-relaxed text-ink">
            נפיחות היא תגובה נפוצה לרגישות להורמונים ואינסולין ב-PCOS — זה לא
            שומן ולא כישלון. עברי לבגדים משוחררים, שתי מים מרווים או חליטת
            קינמון/בבונג שעוזרת לאיזון.
          </p>
          <div className="flex justify-end pt-1">
            <button
              disabled={today.teaLogged}
              onClick={() => {
                updateToday({ teaLogged: true }, 2);
              }}
              className="btn text-xs"
            >
              {today.teaLogged
                ? "נשתתה חליטה (+2 מטבעות)"
                : "שתיתי חליטה מרגיעה (+2 מטבעות)"}
            </button>
          </div>
        </section>
      )}

      {/* Bubble 2: Low Energy Permission to Rest (Only on tracking tab) */}
      {showLowEnergy && (
        <section className="space-y-2 rounded-2xl border border-moss/30 bg-surface p-4">
          <div className="flex items-center gap-2">
            <BatteryCharging className="h-5 w-5 text-moss" />
            <h3 className="font-display text-base font-bold text-moss">
              היתר רשמי להוריד הילוך 🛋️
            </h3>
          </div>
          <p className="text-xs leading-relaxed text-ink">
            רמת האנרגיה שלך נמוכה כרגע — הגוף משקיע משאבים בריפוי פנימי. אין
            צורך לעשות היום וי על כל המשימות.
          </p>
          <div className="flex justify-end pt-1">
            <button
              onClick={() => onNavigateTab("cabin")}
              className="btn text-xs"
            >
              מעבר להתאוששות פעילה בחדר 🐾
            </button>
          </div>
        </section>
      )}

      {/* Bubble 3: Asthma & 4-7-8 Breathing Circle */}
      {showAsthma && (
        <section className="space-y-3 rounded-2xl border border-bluebell/30 bg-surface p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Wind className="h-5 w-5 text-bluebell" />
              <h3 className="font-display text-base font-bold text-bluebell">
                פריקת סטרס נשימתי ואסתמה 🫁
              </h3>
            </div>
            <button
              onClick={() => setBreathingActive(!breathingActive)}
              className={breathingActive ? "btn bg-berry text-xs" : "btn text-xs"}
            >
              {breathingActive ? (
                <Square className="h-3.5 w-3.5" />
              ) : (
                <Play className="h-3.5 w-3.5" />
              )}
              {breathingActive ? "סיום" : "נשימת 4-7-8"}
            </button>
          </div>
          <p className="text-xs leading-relaxed text-ink">
            נשימה כבדה מעידה על סטרס בריאות. שתי שלוק מים פושרים ותרגלי פריקת
            עומס בנשיפת שפתיים צרות.
          </p>
          {breathingActive && (
            <div className="space-y-1 border-t border-ink/15 pt-3 text-center">
              <div className="text-xs font-bold text-bluebell">{breathPhase}</div>
              <div className="font-mono text-2xl font-bold tabular-nums text-ink">
                {breathCount}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Bubble 4: Glucose / PCOS Walk & Balance (Only on Nutrition) */}
      {showGlucose && (
        <section className="space-y-2 rounded-2xl border border-ink/15 bg-surface p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Footprints className="h-5 w-5 text-bluebell" />
              <h3 className="font-display text-base font-bold text-bluebell">
                איזון סוכר ל-PCOS אחרי ארוחה 🥗
              </h3>
            </div>
            {today.pcosWalk && (
              <span className="text-xs font-bold text-bluebell">הושלם ✔</span>
            )}
          </div>
          <p className="text-xs leading-relaxed text-ink">
            סימנת ארוחה! הליכה נינוחה של 5-10 דקות (או מתיחות קלות) מונעת נפילות
            סוכר וחשקים למתוק.
          </p>
          <div className="flex justify-end pt-1">
            <button
              disabled={today.pcosWalk}
              onClick={() => {
                updateToday({ pcosWalk: true }, 2);
              }}
              className="btn btn-light text-xs"
            >
              <Check className="h-4 w-4 text-bluebell" />
              {today.pcosWalk
                ? "הליכה קלה סומנה (+2 מטבעות)"
                : "עשיתי סיבוב קל (+2 מטבעות)"}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
