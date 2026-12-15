"use client";

import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";

export interface ConfirmOptions {
  title: string;
  /** Say what will happen, e.g. "Guests won't be able to open it." */
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
}

type Confirm = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<Confirm | null>(null);

/**
 * Replaces window.confirm:
 *   const confirm = useConfirm();
 *   if (!(await confirm({ title, message, confirmLabel }))) return;
 */
export function useConfirm(): Confirm {
  const confirm = useContext(ConfirmContext);
  if (!confirm) throw new Error("useConfirm must be used inside ConfirmProvider");
  return confirm;
}

export default function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  // A fresh dialog for each question, even when one is asked right after another
  const [askId, setAskId] = useState(0);
  const resolveRef = useRef<((ok: boolean) => void) | null>(null);

  const confirm = useCallback<Confirm>(
    (next) =>
      new Promise((resolve) => {
        resolveRef.current?.(false);
        resolveRef.current = resolve;
        setOptions(next);
        setAskId((id) => id + 1);
      }),
    []
  );

  const settle = useCallback((ok: boolean) => {
    resolveRef.current?.(ok);
    resolveRef.current = null;
    setOptions(null);
  }, []);

  // Going to another page (e.g. the browser's back button) cancels the question
  const pathname = usePathname();
  useEffect(() => settle(false), [pathname, settle]);

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {options && <ConfirmDialog key={askId} options={options} onSettle={settle} />}
    </ConfirmContext.Provider>
  );
}

/** A native modal <dialog>: it stays above everything, keeps focus inside and closes on Escape */
function ConfirmDialog({ options, onSettle }: { options: ConfirmOptions; onSettle: (ok: boolean) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const messageId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    // Start on the safe answer
    cancelRef.current?.focus();
  }, []);

  // Closing (rather than just unmounting) returns focus to the button that opened it
  const close = (answer: "confirm" | "cancel") => ref.current?.close(answer);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={messageId}
      onClose={(e) => onSettle(e.currentTarget.returnValue === "confirm")}
      // Escape closes only this dialog, not a panel open behind it
      onKeyDown={(e) => e.key === "Escape" && e.stopPropagation()}
      // The content fills the dialog, so a click on the element itself is on the backdrop
      onClick={(e) => e.target === e.currentTarget && close("cancel")}
      className="m-auto w-[calc(100%-2rem)] max-w-[440px] bg-white p-0 text-[#11151D] shadow-xl backdrop:bg-[#060D18]/80"
      style={{ fontFamily: '"DM Sans", system-ui, sans-serif' }}
    >
      <div className="flex items-center justify-between gap-4 border-b border-[#E8E8EC] px-6 py-4">
        <h2 id={titleId} className="text-[16px] font-semibold">
          {options.title}
        </h2>
        <button
          type="button"
          onClick={() => close("cancel")}
          aria-label="Close"
          className="text-[#11151D] transition-opacity hover:opacity-60"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <p id={messageId} className="border-b border-[#E8E8EC] px-6 py-5 text-center text-[14px]">
        {options.message}
      </p>
      <div className="grid grid-cols-2 gap-3 px-6 py-4">
        <button
          type="button"
          ref={cancelRef}
          onClick={() => close("cancel")}
          className="min-h-10 rounded-[4px] border border-[#D1D5DB] px-3 py-2 text-[14px] font-semibold hover:bg-[#F8F9FB]"
        >
          {options.cancelLabel ?? "Cancel"}
        </button>
        <button
          type="button"
          onClick={() => close("confirm")}
          className="min-h-10 rounded-[4px] bg-[#E10600] px-3 py-2 text-[14px] font-semibold text-white hover:bg-[#C00500]"
        >
          {options.confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
