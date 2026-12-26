import { useState } from "react";
import { Check, Pencil, Plus, Trash2, Sparkles } from "lucide-react";
import { setCabin, sweetWeekKey, todayKey, useCabin } from "../store";
import CoinAmount from "./CoinAmount";

// Each period resets by its key: an old key simply counts as "nothing done yet".
const PERIODS = [
  {
    id: "daily",
    label: "יומי",
    reward: 1,
    bonus: 3,
    resetNote: "מתאפס כל יום",
    keyFn: () => todayKey(),
  },
  {
    id: "weekly",
    label: "שבועי",
    reward: 3,
    bonus: 5,
    resetNote: "מתאפס בכל יום ראשון",
    keyFn: () => sweetWeekKey(),
  },
  {
    id: "monthly",
    label: "חודשי",
    reward: 5,
    bonus: 10,
    resetNote: "מתאפס ב-1 לכל חודש",
    keyFn: () => todayKey().slice(0, 7),
  },
];

const DEFAULT_TITLES = {
  daily: [
    "ניקוי פנים בבוקר 🧼",
    "קרם לחות + SPF ☀️",
    "הסרת איפור וניקוי ערב 🌙",
    "סרום / קרם לילה ✨",
    "קרם גוף / ידיים 🧴",
    "חוט דנטלי 🦷",
  ],
  weekly: [
    "מסכת פנים 🧖‍♀️",
    "פילינג פנים עדין 🍓",
    "פילינג גוף 🛁",
    "מסכת שיער 💆‍♀️",
    "טיפוח ציפורניים 💅",
    "החלפת ציפית לכרית 🛏️",
  ],
  monthly: [
    "גזירת קצוות / טיפול שיער ✂️",
    "גבות והסרת שיער 🌸",
    "פדיקור ביתי 🦶",
    "ניקוי מברשות וספוגי איפור 🖌️",
    "בדיקת תוקף מוצרים 🧾",
  ],
};

const defaultSelfCare = () => ({
  lists: Object.fromEntries(
    Object.entries(DEFAULT_TITLES).map(([p, titles]) => [
      p,
      titles.map((title, i) => ({ id: `${p}-${i + 1}`, title })),
    ]),
  ),
  done: {},
  bonusPaid: {},
});

const newId = () =>
  `t-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

function withDailySelfCareGood(s, nextSelfCare) {
  const tk = todayKey();
  const dailyList = nextSelfCare.lists?.daily ?? [];
  const doneEntry = nextSelfCare.done?.daily;
  const doneIds = doneEntry?.key === tk ? doneEntry.ids : [];
  const doneCount = dailyList.filter((t) => doneIds.includes(t.id)).length;
  const selfCareGood =
    dailyList.length > 0 && doneCount >= Math.min(3, dailyList.length);
  const day = s.days[tk] ?? {};
  return {
    ...s,
    selfCare: nextSelfCare,
    days: { ...s.days, [tk]: { ...day, selfCareGood } },
  };
}

function updateSelfCare(fn) {
  setCabin((s) => fn(s, s.selfCare ?? defaultSelfCare()));
}

export default function SelfCareRoutine() {
  const selfCare = useCabin().selfCare ?? defaultSelfCare();
  const [periodId, setPeriodId] = useState("daily");
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [bonusMsg, setBonusMsg] = useState(null);

  const period = PERIODS.find((p) => p.id === periodId);
  const key = period.keyFn();
  const list = selfCare.lists[periodId] ?? [];
  const doneIds =
    selfCare.done?.[periodId]?.key === key ? selfCare.done[periodId].ids : [];
  const doneCount = list.filter((t) => doneIds.includes(t.id)).length;
  const pct = list.length ? Math.round((doneCount / list.length) * 100) : 0;

  const toggleTask = (taskId) => {
    let paidBonus = false;
    updateSelfCare((s, sc) => {
      const k = period.keyFn();
      const cur = sc.done?.[periodId]?.key === k ? sc.done[periodId].ids : [];
      const isDone = cur.includes(taskId);
      const ids = isDone ? cur.filter((x) => x !== taskId) : [...cur, taskId];
      const listIds = (sc.lists[periodId] ?? []).map((t) => t.id);
      const allDone =
        listIds.length > 0 && listIds.every((id) => ids.includes(id));

      let coins = s.coins + (isDone ? -period.reward : period.reward);
      let bonusPaid = sc.bonusPaid ?? {};
      if (allDone && bonusPaid[periodId] !== k) {
        coins += period.bonus;
        bonusPaid = { ...bonusPaid, [periodId]: k };
        paidBonus = true;
      }
      const nextSelfCare = {
        ...sc,
        done: { ...sc.done, [periodId]: { key: k, ids } },
        bonusPaid,
      };
      const nextState = {
        ...s,
        coins: Math.max(0, coins),
        selfCare: nextSelfCare,
      };
      return periodId === "daily"
        ? withDailySelfCareGood(nextState, nextSelfCare)
        : nextState;
    });
    if (paidBonus) {
      setBonusMsg(`השלמת את כל הטיפוח ה${period.label}! +${period.bonus} מטבעות בונוס`);
      setTimeout(() => setBonusMsg(null), 4000);
    }
  };

  const setList = (fn) =>
    updateSelfCare((s, sc) => {
      const nextSelfCare = {
        ...sc,
        lists: { ...sc.lists, [periodId]: fn(sc.lists[periodId] ?? []) },
      };
      return periodId === "daily"
        ? withDailySelfCareGood(s, nextSelfCare)
        : { ...s, selfCare: nextSelfCare };
    });

  const renameTask = (taskId, title) =>
    setList((l) => l.map((t) => (t.id === taskId ? { ...t, title } : t)));
  const deleteTask = (taskId) => setList((l) => l.filter((t) => t.id !== taskId));
  const addTask = (e) => {
    e.preventDefault();
    const title = draft.trim();
    if (!title) return;
    setList((l) => [...l, { id: newId(), title: title.slice(0, 60) }]);
    setDraft("");
  };

  // Leaving edit mode drops tasks whose title was cleared
  const finishEditing = () => {
    setList((l) => l.filter((t) => t.title.trim()));
    setEditing(false);
  };

  return (
    <div className="space-y-3 text-right text-xs" dir="rtl">
      {/* Period tabs */}
      <div className="grid grid-cols-3 gap-2">
        {PERIODS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPeriodId(p.id)}
            aria-pressed={p.id === periodId}
            className="choice"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Progress */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-ink-soft">
            <strong dir="ltr" className="tabular-nums text-ink">
              {doneCount} / {list.length}
            </strong>{" "}
            בוצעו • {period.resetNote}
          </span>
          <button
            type="button"
            onClick={() => (editing ? finishEditing() : setEditing(true))}
            className={editing ? "btn" : "btn btn-light"}
          >
            {editing ? <Check className="h-4 w-4" /> : <Pencil className="h-4 w-4" />}
            <span>{editing ? "סיום" : "עריכה"}</span>
          </button>
        </div>
        <div
          className="h-2 overflow-hidden rounded-full bg-ink/10"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-moss transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Tasks */}
      <div className="space-y-1.5">
        {list.length === 0 && (
          <div className="flex items-start gap-3 rounded-xl border border-dashed border-ink/15 bg-surface p-4">
            <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-moss" aria-hidden />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-ink">הרשימה ריקה</p>
              <p className="text-xs text-ink-muted">
                לחצי על ״עריכה״ למעלה והוסיפי את הצעדים שלך — למשל קרם לחות או
                ניקוי פנים.
              </p>
            </div>
          </div>
        )}
        {list.map((task) => {
          const isDone = doneIds.includes(task.id);
          return editing ? (
            <div key={task.id} className="flex items-center gap-2">
              <input
                value={task.title}
                maxLength={60}
                onChange={(e) => renameTask(task.id, e.target.value)}
                aria-label="שם המשימה"
                className="min-h-11 min-w-0 flex-1 rounded-xl border border-ink/20 bg-surface px-3 py-2 text-ink"
              />
              <button
                type="button"
                onClick={() => deleteTask(task.id)}
                aria-label={`מחיקת ${task.title}`}
                className="btn bg-berry px-3"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              key={task.id}
              type="button"
              onClick={() => toggleTask(task.id)}
              aria-pressed={isDone}
              className="choice flex w-full items-center justify-between gap-2 px-4 py-2.5 text-right"
            >
              <span className={`font-semibold ${isDone ? "line-through decoration-surface/70" : ""}`}>
                {task.title}
              </span>
              <span className="flex shrink-0 items-center gap-2">
                <span className={`text-2xs ${isDone ? "text-surface" : "text-ink-muted"}`}>
                  <CoinAmount amount={`+${period.reward}`} />
                </span>
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-lg border ${
                    isDone ? "border-surface bg-surface text-moss" : "border-ink/25 bg-paper"
                  }`}
                >
                  {isDone && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {editing && (
        <form onSubmit={addTask} className="flex gap-2">
          <input
            value={draft}
            maxLength={60}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={`משימה ${period.label}ת חדשה...`}
            className="min-h-11 min-w-0 flex-1 rounded-xl border border-ink/20 bg-surface px-3 py-2 text-ink placeholder:text-ink-muted"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            className="btn"
          >
            <Plus className="h-4 w-4" />
            <span>הוספה</span>
          </button>
        </form>
      )}

      {bonusMsg ? (
        <div className="flex items-center gap-1.5 rounded-xl border border-bluebell/30 bg-bluebell/10 p-2.5 font-bold text-bluebell">
          <Sparkles className="h-4 w-4" />
          <span>{bonusMsg}</span>
        </div>
      ) : (
        !editing && (
          <p className="text-2xs text-ink-muted">
            השלמת כל הרשימה ה{period.label}ת = בונוס <CoinAmount amount={`+${period.bonus}`} />
          </p>
        )
      )}
    </div>
  );
}
