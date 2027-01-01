import { useCallback, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { FiCheckCircle, FiAlertCircle, FiInfo, FiAlertTriangle, FiX } from "react-icons/fi";
import ToastContext from "./ToastContext.js";

const ICONS = {
  success: <FiCheckCircle className="text-emerald-500 text-base shrink-0" />,
  error: <FiAlertCircle className="text-rose-500 text-base shrink-0" />,
  info: <FiInfo className="text-blue-500 text-base shrink-0" />,
  warning: <FiAlertTriangle className="text-amber-500 text-base shrink-0" />,
};

const MAX_VISIBLE_TOASTS = 2;

const ToastItem = ({ toast, onRemove }) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      layout
      className={`pointer-events-auto flex items-center gap-2.5 rounded-xl border border-[#EDE3D8] dark:border-[#362B27] border-l-4 bg-white/95 dark:bg-[#1E1715]/95 backdrop-blur-md px-3.5 py-2.5 text-xs font-medium text-[#242120] dark:text-[#FAF7F2] shadow-lg ${
        toast.type === "success"
          ? "border-l-emerald-500"
          : toast.type === "error"
            ? "border-l-rose-500"
            : toast.type === "warning"
              ? "border-l-amber-500"
              : "border-l-[#D9A6A0]"
      }`}
      initial={shouldReduceMotion ? false : { opacity: 0, y: -10, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: 30, scale: 0.95 }}
      transition={{ duration: 0.2 }}
    >
      <span className="shrink-0 flex items-center">
        {ICONS[toast.type] || <FiInfo className="text-[#D9A6A0] text-base" />}
      </span>
      <span className="flex-1 leading-snug">{toast.message}</span>
      <button
        type="button"
        className="shrink-0 cursor-pointer border-0 bg-transparent p-0.5 text-[#242120]/50 dark:text-[#9E9188] hover:text-[#3B2926] dark:hover:text-[#FAF7F2] transition"
        onClick={() => onRemove(toast.id)}
        aria-label="Close notification"
      >
        <FiX className="text-sm" />
      </button>
    </motion.div>
  );
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(0);
  const timersRef = useRef(new Map());

  const removeToast = useCallback((id) => {
    const existingTimer = timersRef.current.get(id);
    if (existingTimer) {
      clearTimeout(existingTimer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = "info", duration = 2400) => {
      const id = ++idRef.current;

      setToasts((prev) => {
        // Deduplicate identical active toast messages so repeated clicks stay clean
        const filtered = prev.filter((item) => {
          if (item.message === message && item.type === type) {
            const oldTimer = timersRef.current.get(item.id);
            if (oldTimer) {
              clearTimeout(oldTimer);
              timersRef.current.delete(item.id);
            }
            return false;
          }
          return true;
        });

        const next = [...filtered, { id, message, type }];
        if (next.length > MAX_VISIBLE_TOASTS) {
          const dropped = next.slice(0, next.length - MAX_VISIBLE_TOASTS);
          dropped.forEach((d) => {
            const t = timersRef.current.get(d.id);
            if (t) {
              clearTimeout(t);
              timersRef.current.delete(d.id);
            }
          });
          return next.slice(-MAX_VISIBLE_TOASTS);
        }
        return next;
      });

      const timer = setTimeout(() => {
        removeToast(id);
      }, duration);
      timersRef.current.set(id, timer);
    },
    [removeToast],
  );

  const toast = {
    success: (msg, dur) => showToast(msg, "success", dur),
    error: (msg, dur) => showToast(msg, "error", dur),
    info: (msg, dur) => showToast(msg, "info", dur),
    warning: (msg, dur) => showToast(msg, "warning", dur),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        className="pointer-events-none fixed right-3 top-24 z-[99999] flex w-[calc(100vw-24px)] max-w-[330px] flex-col gap-2 sm:right-5"
        aria-live="polite"
        aria-atomic="false"
      >
        <AnimatePresence initial={false}>
          {toasts.map((t) => (
            <ToastItem key={t.id} toast={t} onRemove={removeToast} />
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};

export default ToastProvider;
