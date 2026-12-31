import { useState, useEffect, useRef } from "react";
import {
  FiSend,
  FiMessageSquare,
  FiUser,
  FiPhone,
  FiMail,
  FiClock,
  FiSearch,
  FiCheck,
  FiMapPin,
  FiShield,
  FiInfo,
} from "react-icons/fi";
import { get, post } from "../../services/api";

const CANNED_RESPONSES = [
  "Hello! Thank you for reaching out to Lumina Beauté. How may I assist you today?",
  "All orders are dispatched within 24 business hours. Deliveries typically conclude within 2 to 4 working days.",
  "Every product in our catalog is 100% genuine, hypoallergenic, and dermatologically verified.",
  "I have flagged this request for prioritized resolution with our dispatch supervisor.",
];

export default function AdminChat() {
  const [conversations, setConversations] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [customerDetails, setCustomerDetails] = useState(null);
  const [inputText, setInputText] = useState("");
  const [loadingConv, setLoadingConv] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [search, setSearch] = useState("");
  const [showDossier, setShowDossier] = useState(true);

  const messagesEndRef = useRef(null);

  const fetchConversations = async (silent = false) => {
    try {
      if (!silent) setLoadingConv(true);
      const res = await get("/chat/admin/conversations");
      if (res?.success) {
        setConversations(res.data || []);
      }
    } catch (err) {
      console.error("Failed to load conversations", err);
    } finally {
      if (!silent) setLoadingConv(false);
    }
  };

  const fetchMessages = async (userId, silent = false) => {
    try {
      if (!silent) setLoadingMessages(true);
      const res = await get(`/chat/admin/conversations/${userId}`);
      if (res?.success) {
        setMessages(res.data.messages || []);
        setCustomerDetails(res.data.customer || null);
      }
    } catch (err) {
      console.error("Failed to load messages", err);
    } finally {
      if (!silent) setLoadingMessages(false);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      fetchConversations(true);
      if (selectedUser) {
        fetchMessages(selectedUser._id, true);
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [selectedUser]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSelectConversation = (item) => {
    setSelectedUser(item.user);
    fetchMessages(item.user._id);
  };

  const handleSendMessage = async (e) => {
    e?.preventDefault();
    if (!inputText.trim() || !selectedUser || sending) return;

    const messageText = inputText.trim();
    setInputText("");

    try {
      setSending(true);
      const res = await post("/chat/message", {
        userId: selectedUser._id,
        text: messageText,
      });

      if (res?.success) {
        setMessages((prev) => [...prev, res.data]);
        fetchConversations(true);
      }
    } catch (err) {
      alert(err.message || "Failed to transmit message.");
    } finally {
      setSending(false);
    }
  };

  const filteredConversations = conversations.filter((c) => {
    const name = (c.user?.name || "").toLowerCase();
    const email = (c.user?.email || "").toLowerCase();
    const q = search.toLowerCase();
    return name.includes(q) || email.includes(q);
  });

  return (
    <div className="h-[calc(100vh-8.5rem)] flex flex-col space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Customer Inquiries & Concierge Desk
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Resolve consumer shade matching questions, delivery tracking requests, and order support.
          </p>
        </div>
      </div>

      {/* Main Container */}
      <div className="flex-1 min-h-0 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden flex">
        {/* Left Pane: Inquiries Inbox */}
        <div className="w-80 border-r border-slate-200 dark:border-slate-800 flex flex-col shrink-0 bg-slate-50/50 dark:bg-slate-900/40">
          <div className="p-3 border-b border-slate-200 dark:border-slate-800">
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search inquiries by customer name..."
                className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden focus:border-rose-500"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {loadingConv ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                Synchronizing inboxes...
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                No active customer threads.
              </div>
            ) : (
              filteredConversations.map((item) => {
                const isSelected = selectedUser?._id === item.user?._id;

                return (
                  <div
                    key={item._id}
                    onClick={() => handleSelectConversation(item)}
                    className={`p-3.5 cursor-pointer transition flex items-start gap-3 text-xs ${
                      isSelected
                        ? "bg-rose-50/70 dark:bg-rose-950/30 border-l-3 border-rose-600 dark:border-rose-400"
                        : "hover:bg-slate-100/70 dark:hover:bg-slate-800/50"
                    }`}
                  >
                    <div className="w-9 h-9 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold flex items-center justify-center shrink-0 border border-slate-300 dark:border-slate-700">
                      {item.user?.name ? item.user.name[0].toUpperCase() : "U"}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <p className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {item.user?.name || "Customer"}
                        </p>
                        <span className="text-[10px] text-slate-400 shrink-0">
                          {new Date(item.lastMessageAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                      <p className="text-slate-500 dark:text-slate-400 truncate mt-0.5 text-[11px]">
                        {item.lastSenderRole === "admin" ? "You: " : ""}
                        {item.lastMessage}
                      </p>
                    </div>

                    {item.unreadCount > 0 && (
                      <span className="bg-rose-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0">
                        {item.unreadCount}
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Center Pane: Active Conversation */}
        <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-slate-900">
          {selectedUser ? (
            <>
              {/* Active Conversation Header */}
              <div className="p-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-rose-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                    {selectedUser.name ? selectedUser.name[0].toUpperCase() : "U"}
                  </div>
                  <div>
                    <h3 className="font-bold text-xs text-slate-900 dark:text-white">
                      {selectedUser.name}
                    </h3>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">
                      {selectedUser.email} {selectedUser.phone ? `• ${selectedUser.phone}` : ""}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowDossier(!showDossier)}
                    className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium border border-slate-200 dark:border-slate-700 flex items-center gap-1"
                  >
                    <FiInfo className="text-xs" />
                    <span className="hidden sm:inline">Profile Dossier</span>
                  </button>
                </div>
              </div>

              {/* Messages Body */}
              <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-3 bg-slate-50/40 dark:bg-slate-950/40 text-xs">
                {loadingMessages ? (
                  <div className="p-8 text-center text-slate-400">
                    Loading conversation timeline...
                  </div>
                ) : messages.length === 0 ? (
                  <div className="p-8 text-center text-slate-400">
                    No previous messages. Select a canned template or send a welcoming response below.
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isAdmin = msg.senderRole === "admin";

                    return (
                      <div
                        key={msg._id}
                        className={`flex ${isAdmin ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[72%] rounded-xl p-3 shadow-2xs ${
                            isAdmin
                              ? "bg-rose-600 text-white rounded-br-none"
                              : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-bl-none"
                          }`}
                        >
                          <p className="leading-relaxed whitespace-pre-wrap text-[11px] sm:text-xs">
                            {msg.text}
                          </p>
                          <div
                            className={`flex items-center gap-1 mt-1 text-[9px] ${
                              isAdmin ? "text-rose-200 justify-end" : "text-slate-400"
                            }`}
                          >
                            <FiClock className="text-[8px]" />
                            <span>
                              {new Date(msg.createdAt).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                            {isAdmin && <FiCheck className="text-[10px]" />}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Canned Responses */}
              <div className="px-4 py-2 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 shrink-0">
                  Templates:
                </span>
                {CANNED_RESPONSES.map((r, i) => (
                  <button
                    key={i}
                    onClick={() => setInputText(r)}
                    className="px-2.5 py-1 rounded-md text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 whitespace-nowrap transition"
                  >
                    {r.slice(0, 30)}...
                  </button>
                ))}
              </div>

              {/* Reply Input Bar */}
              <form
                onSubmit={handleSendMessage}
                className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-2"
              >
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Draft response to customer... (Enter to transmit)"
                  className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3.5 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden focus:border-rose-500"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim() || sending}
                  className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-medium text-xs shadow-xs transition disabled:opacity-50 flex items-center gap-1.5 shrink-0"
                >
                  <FiSend className="text-xs" />
                  <span>Send</span>
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400">
              <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xl text-rose-500 mb-3 border border-slate-200 dark:border-slate-700">
                <FiMessageSquare />
              </div>
              <p className="font-semibold text-xs text-slate-700 dark:text-slate-300">
                Select customer conversation
              </p>
              <p className="text-[11px] text-slate-400 max-w-xs mt-0.5">
                Inspect customer order context and issue real-time advice from the left register.
              </p>
            </div>
          )}
        </div>

        {/* Right Pane: Customer Dossier Snapshot */}
        {selectedUser && showDossier && (
          <div className="w-72 border-l border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60 p-4 space-y-4 text-xs shrink-0 overflow-y-auto hidden lg:block">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                Customer Dossier
              </p>
              <div className="p-3 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold flex items-center justify-center text-xs">
                    {selectedUser.name ? selectedUser.name[0].toUpperCase() : "U"}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {selectedUser.name}
                    </p>
                    <p className="text-[10px] text-slate-400 truncate">
                      Client ID: {selectedUser._id.slice(-6)}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-700 space-y-1.5 text-[11px] text-slate-600 dark:text-slate-300">
                  <p className="flex items-center gap-1.5">
                    <FiMail className="text-slate-400 shrink-0" />
                    <span className="truncate">{selectedUser.email}</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <FiPhone className="text-slate-400 shrink-0" />
                    <span>{selectedUser.phone || "No phone linked"}</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Address */}
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                Primary Shipping Address
              </p>
              <div className="p-3 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                {customerDetails?.shippingAddress?.street ? (
                  <>
                    <p className="font-semibold text-slate-900 dark:text-slate-100">
                      {customerDetails.shippingAddress.fullName || selectedUser.name}
                    </p>
                    <p>{customerDetails.shippingAddress.street}</p>
                    <p>
                      {customerDetails.shippingAddress.city},{" "}
                      {customerDetails.shippingAddress.state} -{" "}
                      {customerDetails.shippingAddress.postalCode}
                    </p>
                  </>
                ) : (
                  <p className="text-slate-400 italic">No saved postal address on record.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
