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
      className="glass overflow-hidden !rounded-2xl text-right transition-all duration-200"
      dir="rtl"
    >
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={isOpen}
        className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-right transition hover:bg-white/[0.03] ${headerClassName}`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          {Icon && (
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-lilac/15 text-lilac shrink-0">
              <Icon className="h-3.5 w-3.5" />
            </div>
          )}
          <div className="min-w-0">
            <h3 className="truncate font-bold text-sm text-moon">{title}</h3>
            {badge && (
              <span className="block truncate text-2xs text-muted">{badge}</span>
            )}
          </div>
        </div>

        <div
          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10 text-muted transition-transform duration-200 ${
            isOpen ? "rotate-180 text-lilac bg-lilac/15" : "rotate-0"
          }`}
        >
          <ChevronDown className="h-3.5 w-3.5" />
        </div>
      </button>

      {isOpen && (
        <div className="border-t border-white/10 p-3 space-y-3 animate-fade-in">
          {children}
        </div>
      )}
    </section>
  );
}
