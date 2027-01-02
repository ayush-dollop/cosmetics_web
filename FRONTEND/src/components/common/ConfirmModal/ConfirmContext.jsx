import { useCallback, useEffect, useRef, useState } from "react";
import { FiAlertTriangle, FiLogOut, FiTrash2, FiX } from "react-icons/fi";
import { ConfirmContext } from "./confirmContextStore";

export default function ConfirmProvider({ children }) {
  const [dialog, setDialog] = useState(null);
  const resolverRef = useRef(null);

  const closeWith = useCallback((result) => {
    setDialog(null);
    if (resolverRef.current) {
      resolverRef.current(result);
      resolverRef.current = null;
    }
  }, []);

  const confirm = useCallback((options) => {
    return new Promise((resolve) => {
      if (resolverRef.current) {
        resolverRef.current(false);
      }
      resolverRef.current = resolve;
      setDialog({
        title: options?.title || "Confirm Action",
        message: options?.message || "Are you sure you want to proceed?",
        confirmText: options?.confirmText || "Confirm",
        cancelText: options?.cancelText || "Cancel",
        variant: options?.variant || "danger", // "danger" | "logout" | "default"
      });
    });
  }, []);

  useEffect(() => {
    if (!dialog) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") closeWith(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [dialog, closeWith]);

  const Icon =
    dialog?.variant === "logout"
      ? FiLogOut
      : dialog?.variant === "danger"
        ? FiTrash2
        : FiAlertTriangle;

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}

      {dialog && (
        <div
          className="fixed inset-0 z-[10000] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-modal-title"
        >
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-[#120E0D]/60 backdrop-blur-xs animate-[fadeIn_0.15s_ease-out]"
            onClick={() => closeWith(false)}
          />

          {/* Modal Card */}
          <div className="relative z-10 w-full max-w-md rounded-2xl bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] shadow-2xl p-6 text-[#242120] dark:text-[#FAF7F2] animate-[slideUp_0.2s_ease-out]">
            <button
              type="button"
              onClick={() => closeWith(false)}
              aria-label="Close confirmation"
              className="absolute top-4 right-4 p-1.5 rounded-lg text-[#242120]/50 dark:text-[#9E9188] hover:text-[#3B2926] dark:hover:text-white hover:bg-[#FAF7F2] dark:hover:bg-[#2B221F] transition cursor-pointer"
            >
              <FiX className="text-base" />
            </button>

            <div className="flex items-start gap-4">
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border ${
                  dialog.variant === "danger"
                    ? "bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-900"
                    : "bg-[#FAF7F2] dark:bg-[#2B221F] text-[#3B2926] dark:text-[#D9A6A0] border-[#EDE3D8] dark:border-[#362B27]"
                }`}
              >
                <Icon className="text-lg" />
              </div>

              <div className="min-w-0 flex-1 pt-0.5">
                <h3
                  id="confirm-modal-title"
                  className="font-serif text-lg font-bold text-[#3B2926] dark:text-[#FAF7F2] pr-6"
                >
                  {dialog.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#242120]/70 dark:text-[#D6CCC2]">
                  {dialog.message}
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => closeWith(false)}
                className="px-4 py-2 rounded-xl border border-[#EDE3D8] dark:border-[#362B27] bg-[#FAF7F2] dark:bg-[#120E0D] text-xs font-semibold text-[#3B2926] dark:text-[#FAF7F2] hover:bg-[#EDE3D8]/50 dark:hover:bg-[#2B221F] transition cursor-pointer"
              >
                {dialog.cancelText}
              </button>
              <button
                type="button"
                onClick={() => closeWith(true)}
                className={`px-4 py-2 rounded-xl text-xs font-bold shadow-xs transition cursor-pointer ${
                  dialog.variant === "danger"
                    ? "bg-rose-600 hover:bg-rose-700 text-white"
                    : "bg-[#3B2926] dark:bg-[#D9A6A0] hover:opacity-90 text-[#FAF7F2] dark:text-[#120E0D]"
                }`}
              >
                {dialog.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}
