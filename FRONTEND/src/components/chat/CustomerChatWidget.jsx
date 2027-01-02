import { useState, useEffect, useRef, useCallback } from "react";
import {
  FiMessageSquare,
  FiX,
  FiSend,
  FiLogIn,
} from "react-icons/fi";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import { get, post } from "../../services/api";
import { useToast } from "../common/Toast/useToast.js";

const QUICK_QUESTIONS = [
  "Lipstick shade recommendation",
  "Order tracking status",
  "Dermatology & ingredients",
  "Coupons & free delivery",
];

const GUEST_ANSWERS = {
  "Lipstick shade recommendation":
    "Explore our bestselling Velvet Matte & Lip Glow shades under Shop -> Lip Care. Sign in anytime for personalized concierge shade matching!",
  "Order tracking status":
    "Please sign in to view live tracking for your placed orders and request returns.",
  "Dermatology & ingredients":
    "Every Lumina formula is 100% authentic, cruelty-free, and dermatologist-tested. Check any product's Formulation Story for full ritual details.",
  "Coupons & free delivery":
    "Enjoy 10% off your first order with code FIRST10, 20% off orders ₹1,499+ with SAVE20, and complimentary express delivery above ₹1,499!",
};

export default function CustomerChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);

  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const messagesEndRef = useRef(null);
  const guestSeqRef = useRef(0);

  const fetchMessages = useCallback(async (silent = false) => {
    if (!isAuthenticated) return;
    try {
      if (!silent) setLoading(true);
      const res = await get("/chat/my-messages");
      if (res?.success) {
        setMessages(res.data || []);
      }
    } catch {
      // Silently ignore background polling failures
    } finally {
      if (!silent) setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isOpen && isAuthenticated) {
      fetchMessages();
      const interval = setInterval(() => {
        fetchMessages(true);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [isOpen, isAuthenticated, fetchMessages]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  // Accessibility: Close widget on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const handleSendMessage = async (textToSend) => {
    const text = (textToSend || inputText).trim();
    if (!text || sending) return;

    setInputText("");

    if (!isAuthenticated) {
      const now = new Date().toISOString();
      const seq = ++guestSeqRef.current;
      const guestMsg = { _id: `guest-u-${seq}`, senderRole: "user", text, createdAt: now };

      if (GUEST_ANSWERS[text]) {
        const guestReply = {
          _id: `guest-b-${seq}`,
          senderRole: "admin",
          text: GUEST_ANSWERS[text],
          createdAt: now,
        };
        setMessages((prev) => [...prev, guestMsg, guestReply]);
        return;
      }

      setMessages((prev) => [...prev, guestMsg]);
      try {
        setSending(true);
        const res = await post("/chat/guest", { text });
        const replyText =
          res?.data?.text ||
          "Thanks for messaging Lumina Beauté Atelier! Sign in to chat live with our advisors and track your orders.";
        setMessages((prev) => [
          ...prev,
          {
            _id: `guest-b-${seq}`,
            senderRole: "admin",
            text: replyText,
            createdAt: new Date().toISOString(),
          },
        ]);
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            _id: `guest-b-${seq}`,
            senderRole: "admin",
            text: "Thanks for messaging Lumina Beauté Atelier! Sign in to chat live with our advisors, track your orders, and save your consultation history.",
            createdAt: new Date().toISOString(),
          },
        ]);
      } finally {
        setSending(false);
      }
      return;
    }

    try {
      setSending(true);
      const res = await post("/chat/message", { text });
      if (res?.success) {
        const nextItems = [res.data, res.botReply].filter(Boolean);
        setMessages((prev) => [...prev, ...nextItems]);
      }
    } catch (err) {
      toast.error(err.message || "Failed to send message");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-4 sm:bottom-6 sm:right-6 z-50 font-sans">
      {/* Floating Trigger Pill */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] font-semibold text-xs shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 border border-[#EDE3D8]/30 dark:border-[#362B27]"
        >
          <div className="w-2 h-2 rounded-full bg-[#D9A6A0] dark:bg-[#3B2926] animate-pulse" />
          <FiMessageSquare className="text-sm" />
          <span>Beauty Concierge</span>
        </button>
      )}

      {/* Modern Concierge Chat Panel */}
      {isOpen && (
        <div className="w-[90vw] sm:w-[360px] h-[480px] max-h-[80vh] rounded-2xl bg-white dark:bg-[#1E1715] text-[#242120] dark:text-[#FAF7F2] border border-[#EDE3D8] dark:border-[#362B27] shadow-2xl flex flex-col overflow-hidden animate-[slideUp_0.2s_ease-out]">
          {/* Header */}
          <div className="p-3.5 bg-[#3B2926] text-[#FAF7F2] border-b border-[#242120] dark:border-[#362B27] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#D9A6A0] text-[#3B2926] flex items-center justify-center font-bold text-xs tracking-wider">
                LB
              </div>
              <div className="leading-tight">
                <h4 className="font-bold text-xs tracking-wide">
                  Lumina Beauté Atelier
                </h4>
                <div className="flex items-center gap-1.5 text-[10px] text-[#EDE3D8]/80">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span>Beauty Expert Online</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-md text-[#EDE3D8]/70 hover:text-white hover:bg-white/10 transition bg-transparent border-none cursor-pointer"
              aria-label="Close Chat"
            >
              <FiX className="text-base" />
            </button>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#FAF7F2] dark:bg-[#120E0D] text-xs">
            {/* Initial Welcome */}
            <div className="flex justify-start">
              <div className="max-w-[85%] rounded-xl p-3 bg-white dark:bg-[#1E1715] text-[#3B2926] dark:text-[#FAF7F2] border border-[#EDE3D8] dark:border-[#362B27] shadow-2xs">
                <p className="leading-relaxed">
                  Welcome to Lumina Beauté Atelier! Looking for bespoke skincare rituals, shade matching, or order tracking? Send our advisors a message below.
                </p>
                <span className="text-[9px] text-[#242120]/50 dark:text-[#9E9188] mt-1 block">
                  Concierge Desk
                </span>
              </div>
            </div>

            {!isAuthenticated && (
              <div className="p-3.5 rounded-xl bg-white dark:bg-[#1E1715] border border-[#EDE3D8] dark:border-[#362B27] text-center space-y-2 my-1">
                <p className="text-[11px] text-[#242120]/75 dark:text-[#D6CCC2]">
                  Ask quick questions below, or sign in for live order tracking & saved history.
                </p>
                <Link
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#3B2926] dark:bg-[#D9A6A0] hover:opacity-90 text-[#FAF7F2] dark:text-[#120E0D] font-semibold text-[11px] tracking-wider shadow-xs transition"
                >
                  <FiLogIn /> Sign In for Live Concierge
                </Link>
              </div>
            )}

            {loading && isAuthenticated ? (
              <div className="p-4 text-center text-xs text-[#242120]/60 dark:text-[#9E9188]">
                Retrieving conversation...
              </div>
            ) : (
              messages.map((m) => {
                const isUser = m.senderRole === "user";

                return (
                  <div
                    key={m._id}
                    className={`flex ${isUser ? "justify-end" : "justify-start"} animate-[fadeInUp_0.2s_ease-out]`}
                  >
                    <div
                      className={`max-w-[82%] rounded-2xl p-3 text-xs shadow-2xs ${
                        isUser
                          ? "bg-[#3B2926] text-[#FAF7F2] dark:bg-[#D9A6A0] dark:text-[#120E0D] rounded-br-xs"
                          : "bg-white dark:bg-[#1E1715] text-[#242120] dark:text-[#FAF7F2] border border-[#EDE3D8] dark:border-[#362B27] rounded-bl-xs"
                      }`}
                    >
                      <p className="leading-relaxed">{m.text}</p>
                      <span
                        className={`text-[9px] mt-1 block ${
                          isUser
                            ? "text-[#EDE3D8]/75 dark:text-[#3B2926]/75 text-right"
                            : "text-[#242120]/50 dark:text-[#9E9188]"
                        }`}
                      >
                        {new Date(m.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                );
              })
            )}

            {sending && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-xs border border-[#EDE3D8] dark:border-[#362B27] bg-white dark:bg-[#1E1715] px-3.5 py-2 text-[11px] text-[#242120]/65 dark:text-[#D6CCC2] animate-pulse">
                  Concierge is typing...
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Questions Pills */}
          <div className="px-3 py-2 bg-white dark:bg-[#1E1715] border-t border-[#EDE3D8] dark:border-[#362B27] flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            {QUICK_QUESTIONS.map((q, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleSendMessage(q)}
                className="px-2.5 py-1 rounded-full text-[10px] font-medium bg-[#FAF7F2] dark:bg-[#120E0D] border border-[#EDE3D8] dark:border-[#362B27] text-[#3B2926] dark:text-[#D6CCC2] hover:border-[#D9A6A0] hover:text-[#D9A6A0] whitespace-nowrap transition cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input Footer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-2.5 bg-white dark:bg-[#1E1715] border-t border-[#EDE3D8] dark:border-[#362B27] flex items-center gap-2"
          >
            <input
              type="text"
              maxLength={600}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ask our beauty concierge..."
              className="flex-1 bg-[#FAF7F2] dark:bg-[#120E0D] border border-[#EDE3D8] dark:border-[#362B27] rounded-xl px-3 py-2 text-xs text-[#242120] dark:text-[#FAF7F2] placeholder-[#242120]/45 dark:placeholder-[#9E9188] focus:outline-hidden focus:border-[#3B2926] dark:focus:border-[#D9A6A0]"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || sending}
              aria-label="Send message"
              className="p-2.5 rounded-xl bg-[#3B2926] dark:bg-[#D9A6A0] text-[#FAF7F2] dark:text-[#120E0D] hover:opacity-90 transition disabled:opacity-50 cursor-pointer"
            >
              <FiSend className="text-xs" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
