import { useState } from "react";
import { Check, FlaskConical, MessageCircleQuestionMark, NotebookPen, Share2, RotateCcw } from "lucide-react";
import { useCabin, setCabin } from "../store";
import { BLOOD_TESTS, GYN_QUESTIONS, prepDoneCount, prepText } from "../lib/doctorPrep";

function Item({ id, label, doneLabel, prep }) {
  const done = !!prep[id];
  return (
    <button
      type="button"
      aria-pressed={done}
      onClick={() =>
        setCabin((s) => ({ ...s, doctorPrep: { ...s.doctorPrep, [id]: !done } }))
      }
      className="choice flex w-full items-center justify-between gap-2 px-3 py-2 text-right"
    >
      <span className={done ? "line-through decoration-surface/70" : ""}>{label}</span>
      <span className="flex shrink-0 items-center gap-1.5 text-2xs">
        {done && doneLabel}
        <span
          className={`flex h-5 w-5 items-center justify-center rounded-md border ${
            done ? "border-surface bg-surface text-moss" : "border-ink/25 bg-paper"
          }`}
          aria-hidden
        >
          {done && <Check className="h-3.5 w-3.5" />}
        </span>
      </span>
    </button>
  );
}

export default function DoctorPrep() {
  const { doctorPrep: prep = {}, doctorNotes = "" } = useCabin();
  const [status, setStatus] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);

  const share = async () => {
    const text = prepText(prep);
    if (!text) return setStatus("הכול כבר סומן, אין מה לשתף");
    try {
      if (navigator.share) {
        await navigator.share({ title: "לפגישה עם הרופא/ה", text });
        return;
      }
      await navigator.clipboard.writeText(text);
      setStatus("הרשימה הועתקה");
    } catch (err) {
      if (err?.name !== "AbortError") setStatus("לא הצלחתי להעתיק, נסי שוב");
    }
  };

  const reset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 4000);
      return;
    }
    setCabin((s) => ({ ...s, doctorPrep: {} }));
    setConfirmReset(false);
  };

  return (
    <div className="space-y-4 text-right" dir="rtl">
      <div className="space-y-2">
        <p className="flex items-center gap-2 text-xs font-bold text-ink">
          <FlaskConical className="h-4 w-4 text-moss" aria-hidden />
          בדיקות דם: לבקש הפניה מרופא/ת המשפחה
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {BLOOD_TESTS.map(([id, label]) => (
            <Item key={id} id={id} label={label} doneLabel="בוצע" prep={prep} />
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <p className="flex items-center gap-2 text-xs font-bold text-ink">
          <MessageCircleQuestionMark className="h-4 w-4 text-moss" aria-hidden />
          שאלות לגינקולוג/ית
        </p>
        <div className="space-y-1.5">
          {GYN_QUESTIONS.map(([id, label]) => (
            <Item key={id} id={id} label={label} doneLabel="נשאל" prep={prep} />
          ))}
        </div>
      </div>

      <label className="block space-y-1.5">
        <span className="flex items-center gap-2 text-xs font-bold text-ink">
          <NotebookPen className="h-4 w-4 text-moss" aria-hidden />
          מה אמרו לי / מה לזכור
        </span>
        <textarea
          rows={3}
          value={doctorNotes}
          onChange={(e) => setCabin((s) => ({ ...s, doctorNotes: e.target.value }))}
          placeholder="תשובות, תוצאות, המלצות..."
          className="w-full resize-y rounded-xl border border-ink/20 bg-surface px-3 py-2 text-xs text-ink placeholder:text-ink-muted"
        />
      </label>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={share}
          className="btn flex-1"
        >
          <Share2 className="h-4 w-4" aria-hidden />
          שיתוף מה שנשאר
        </button>
        <button
          type="button"
          onClick={reset}
          disabled={prepDoneCount(prep) === 0}
          className={confirmReset ? "btn bg-berry" : "btn btn-light"}
        >
          <RotateCcw className="h-4 w-4" aria-hidden />
          {confirmReset ? "לחצי שוב לאיפוס" : "איפוס לפגישה הבאה"}
        </button>
      </div>
      {status && <p className="text-2xs text-bluebell">{status}</p>}
      <p className="text-2xs text-ink-muted">
        האיפוס מנקה רק את הסימונים. ההערות נשארות.
      </p>
    </div>
  );
}
