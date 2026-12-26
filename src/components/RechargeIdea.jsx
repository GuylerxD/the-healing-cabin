import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { RECHARGE_IDEAS } from "../data/rechargeIdeas";

export default function RechargeIdea({ idea: controlledIdea, onNext }) {
  const [idx, setIdx] = useState(() =>
    Math.floor(Math.random() * RECHARGE_IDEAS.length),
  );

  const idea = controlledIdea ?? RECHARGE_IDEAS[idx];

  const handleNext = () => {
    if (onNext) {
      onNext();
      return;
    }
    setIdx((i) => (i + 1) % RECHARGE_IDEAS.length);
  };

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-line bg-paper/60 p-3 text-right">
      <p className="text-xs leading-relaxed text-ink">{idea}</p>
      <div className="flex justify-start">
        <button
          type="button"
          onClick={handleNext}
          className="btn btn-light px-3 text-xs"
        >
          <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden />
          <span>רעיון אחר</span>
        </button>
      </div>
    </div>
  );
}
