import { useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";

const FOCUSABLE = "input, select, textarea, button, a[href], [tabindex]:not([tabindex='-1'])";

/**
 * Replaces upstream's modal, which renders into `document.body`. This one renders in place: `.rh-web-root` is
 * the containing block for fixed elements, so the overlay covers the plugin page and nothing else.
 */
export function Modal({
  label,
  onClose,
  children,
  placement = "center",
  className = "",
}: {
  label: string;
  onClose: () => void;
  children: ReactNode;
  placement?: "center" | "top" | "sheet";
  className?: string;
}) {
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    // A child with `autoFocus` already has focus.
    if (!panel.current?.contains(opener)) (panel.current?.querySelector<HTMLElement>(FOCUSABLE) ?? panel.current)?.focus();
    return () => opener?.focus?.();
  }, []);

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") {
      event.stopPropagation();
      onClose();
      return;
    }
    if (event.key !== "Tab" || !panel.current) return;
    const items = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((item) => !item.hasAttribute("disabled"));
    const [edge, wrapTo] = event.shiftKey ? [items[0], items.at(-1)] : [items.at(-1), items[0]];
    if (!wrapTo || document.activeElement !== edge) return;
    event.preventDefault();
    wrapTo.focus();
  }

  const position = {
    center: "items-center justify-center",
    top: "items-start justify-center pt-[12vh]",
    sheet: "items-end px-0",
  }[placement];
  const sheet = placement === "sheet";
  return (
    <div className="fixed inset-0 z-50 cursor-auto text-left text-[14px] font-normal tracking-normal whitespace-normal text-foreground normal-case" onKeyDown={onKeyDown}>
      <div aria-hidden="true" className={`absolute inset-0 ${sheet ? "bg-black/50" : "bg-background/55 backdrop-blur-[1px]"}`} onClick={onClose} />
      <div className={`pointer-events-none absolute inset-0 flex px-4 ${position}`}>
        <div
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-label={label}
          tabIndex={-1}
          className={`pointer-events-auto flex max-h-[85vh] w-full flex-col overflow-auto border border-input bg-card shadow-[0_24px_60px_rgba(0,0,0,.35)] outline-none ${
            sheet ? "rounded-t-[20px] border-x-0 border-b-0 pb-5" : "max-w-[640px] rounded-[14px]"
          } ${className}`}
        >
          {sheet && <span aria-hidden="true" className="mx-auto mt-2.5 mb-1 h-[5px] w-10 shrink-0 rounded-full bg-input" />}
          {children}
        </div>
      </div>
    </div>
  );
}
