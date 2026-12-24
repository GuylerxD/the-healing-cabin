import { ChevronDown } from "lucide-react";
import { useCabin, toggleSectionCollapsed } from "../store";

export default function CollapsibleCard({
  id,
  title,
  icon: Icon,
  badge,
  defaultOpen = false,
  headerClassName = "",
  children,
}) {
  const { collapsedSections } = useCabin();

  // If `id` is provided, collapse state is persisted in the global store across tabs.
  // When collapsedSections[id] is true => card is collapsed (!isOpen).
  // When collapsedSections[id] is false => card is expanded (isOpen).
  // If undefined => falls back to defaultOpen (closed). Keep in sync with toggleSectionCollapsed.
  const isCollapsed =
    id && collapsedSections && id in collapsedSections
      ? !!collapsedSections[id]
      : !defaultOpen;

  const isOpen = !isCollapsed;

  const handleToggle = () => {
    if (id) {
      toggleSectionCollapsed(id);
    }
  };

  return (
    <section
      id={id}
      className="scroll-mt-16 border-b border-ink/15 text-right"
      dir="rtl"
    >
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={isOpen}
        className={`flex min-h-14 w-full items-center justify-between gap-3 px-1 py-3 text-right transition-colors hover:bg-ink/[0.03] ${headerClassName}`}
      >
        <div className="flex min-w-0 items-start gap-3">
          {Icon && (
            <Icon className="mt-0.5 h-5 w-5 shrink-0 text-moss" aria-hidden />
          )}
          <div className="min-w-0">
            <h2 className="font-display text-base font-bold leading-snug text-ink">
              {title}
            </h2>
            {badge && (
              <span className="mt-0.5 block line-clamp-2 text-xs text-ink-muted">
                {badge}
              </span>
            )}
          </div>
        </div>

        <ChevronDown
          className={`h-5 w-5 shrink-0 transition-transform duration-200 ${
            isOpen ? "rotate-180 text-moss" : "rotate-0 text-ink-muted"
          }`}
          aria-hidden
        />
      </button>

      {isOpen && <div className="space-y-3 pb-4 pt-1">{children}</div>}
    </section>
  );
}
