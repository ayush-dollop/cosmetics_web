import { useState, useEffect, useRef } from "react";
import {
  FiMessageSquare,
  FiX,
  FiSend,
  FiClock,
  FiLogIn,
} from "react-icons/fi";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import { get, post } from "../../services/api";

const QUICK_QUESTIONS = [
  "Lipstick shade recommendation",
  "Order tracking status",
  "Dermatology & ingredients",
];

export default function CustomerChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);

  const { isAuthenticated } = useAuth();
  const messagesEndRef = useRef(null);

  const fetchMessages = async (silent = false) => {
    if (!isAuthenticated) return;
    try {
      if (!silent) setLoading(true);
      const res = await get("/chat/my-messages");
      if (res?.success) {
        setMessages(res.data || []);
      }
    } catch (err) {
      // Silently catch
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && isAuthenticated) {
      fetchMessages();
      const interval = setInterval(() => {
        fetchMessages(true);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [isOpen, isAuthenticated]);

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
    if (!text || sending || !isAuthenticated) return;

    setInputText("");
    try {
      setSending(true);
      const res = await post("/chat/message", { text });
      if (res?.success) {
        setMessages((prev) => [...prev, res.data]);
      }
    } catch (err) {
      alert(err.message || "Failed to send message");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      {/* Floating Trigger Pill */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#3B2926] text-[#FAF7F2] font-semibold text-xs shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 border border-[#EDE3D8]/30"
        >
          <div className="w-2 h-2 rounded-full bg-[#D9A6A0] animate-pulse" />
          <FiMessageSquare className="text-sm" />
          <span>Beauty Concierge</span>
        </button>
      )}

      {/* Modern Concierge Chat Panel */}
      {isOpen && (
        <div className="w-[90vw] sm:w-[360px] h-[480px] max-h-[80vh] rounded-2xl bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-[#EDE3D8] shadow-2xl flex flex-col overflow-hidden animate-in fade-in duration-150">
          {/* Header */}
          <div className="p-3.5 bg-[#3B2926] text-[#FAF7F2] border-b border-[#242120] flex items-center justify-between">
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
          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#FAF7F2] dark:bg-slate-950/60 text-xs">
            {/* Initial Welcome */}
            <div className="flex justify-start">
              <div className="max-w-[85%] rounded-xl p-3 bg-white dark:bg-slate-800 text-[#3B2926] dark:text-slate-200 border border-[#EDE3D8] dark:border-slate-700 shadow-2xs">
                <p className="leading-relaxed">
                  Welcome to Lumina Beauté Atelier! Looking for bespoke skincare rituals, shade matching, or order tracking? Send our advisors a message below.
                </p>
                <span className="text-[9px] text-[#242120]/50 mt-1 block">
                  Concierge Desk
                </span>
              </div>
            </div>

            {!isAuthenticated ? (
              <div className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center space-y-2 my-2">
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Please log in to chat with our beauty advisors and keep your conversation history.
                </p>
                <Link
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#3B2926] hover:bg-[#242120] text-[#FAF7F2] font-semibold text-xs tracking-wider shadow-xs transition"
                >
                  <FiLogIn /> Sign In to Chat
                </Link>
              </div>
            ) : (
              <>
                {loading ? (
                  <div className="p-4 text-center text-xs text-slate-400">
                    Retrieving conversation...
                  </div>
                ) : (
                  messages.map((m) => {
                    const isUser = m.senderRole === "user";

                    return (
                      <div
                        key={m._id}
                        className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[80%] rounded-xl p-2.5 text-xs shadow-2xs ${
                            isUser
                              ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 rounded-br-none"
                              : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-bl-none"
                          }`}
                        >
                          <p className="leading-relaxed">{m.text}</p>
                          <span
                            className={`text-[9px] mt-1 block ${
                              isUser ? "text-slate-400 text-right" : "text-slate-400"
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
                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          {/* Quick Questions Pills */}
          {isAuthenticated && (
            <div className="px-3 py-1.5 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
              {QUICK_QUESTIONS.map((q, i) => (
                <button
                  key={i}
                  onClick={() => handleSendMessage(q)}
                  className="px-2 py-0.5 rounded-md text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 whitespace-nowrap transition"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input Footer */}
          {isAuthenticated && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="p-2.5 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Ask our beauty concierge..."
                className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden focus:border-rose-500"
              />
              <button
                type="submit"
                disabled={!inputText.trim() || sending}
                className="p-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 transition disabled:opacity-50"
              >
                <FiSend className="text-xs" />
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
