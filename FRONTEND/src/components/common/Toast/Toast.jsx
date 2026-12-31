import { useCallback, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { FiCheckCircle, FiAlertCircle, FiInfo, FiAlertTriangle, FiX } from "react-icons/fi";
import ToastContext from "./ToastContext.js";

// ─── Icons ──────────────────────────────────────────────────────────────────
const ICONS = {
  success: <FiCheckCircle className="text-emerald-500 text-lg shrink-0" />,
  error: <FiAlertCircle className="text-rose-500 text-lg shrink-0" />,
  info: <FiInfo className="text-blue-500 text-lg shrink-0" />,
  warning: <FiAlertTriangle className="text-amber-500 text-lg shrink-0" />,
};

// ─── Single Toast Item ───────────────────────────────────────────────────────
const ToastItem = ({ toast, onRemove }) => {
  const [exiting, setExiting] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const handleClose = () => {
    setExiting(true);
    setTimeout(() => onRemove(toast.id), 280);
  };

  return (
    <motion.div
      className={`pointer-events-auto flex items-center gap-3 rounded-lg border-l-4 bg-[var(--bg-card,#fff)] px-[18px] py-[14px] text-[14px] font-medium text-[var(--text-primary,#282c3f)] shadow-[0_4px_20px_rgba(0,0,0,0.15)] ${toast.type === "success" ? "border-l-[#22c55e]" : toast.type === "error" ? "border-l-[#ef4444]" : toast.type === "warning" ? "border-l-[#f59e0b]" : "border-l-[#3b82f6]"}`}
      initial={shouldReduceMotion ? false : { opacity: 0, x: 40 }}
      animate={shouldReduceMotion ? { opacity: 1, x: 0 } : exiting ? { opacity: 0, x: 40 } : { opacity: 1, x: 0 }}
      transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
    >
      <span className="shrink-0 flex items-center">{ICONS[toast.type] || <FiInfo className="text-blue-500 text-lg" />}</span>
      <span className="flex-1 leading-[1.4]">{toast.message}</span>
      <button className="shrink-0 cursor-pointer border-0 bg-transparent p-0 text-[16px] leading-none text-[var(--text-secondary,#7e8185)] hover:text-[var(--text-primary,#282c3f)]" onClick={handleClose} aria-label="Close">
        <FiX className="text-base" />
      </button>
    </motion.div>
  );
};

// ─── Provider ────────────────────────────────────────────────────────────────
export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(0);

  const showToast = useCallback((message, type = "info", duration = 3500) => {
    const id = ++idRef.current;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Convenience helpers
  const toast = {
    success: (msg, dur) => showToast(msg, "success", dur),
    error: (msg, dur) => showToast(msg, "error", dur),
    info: (msg, dur) => showToast(msg, "info", dur),
    warning: (msg, dur) => showToast(msg, "warning", dur),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="pointer-events-none fixed right-5 top-20 z-[99999] flex max-w-[360px] flex-col gap-[10px] max-[480px]:left-[10px] max-[480px]:right-[10px] max-[480px]:max-w-full" aria-live="polite" aria-atomic="false">
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onRemove={removeToast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export default ToastProvider;
