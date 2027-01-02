const Product = require("../models/product.model");
const Order = require("../models/order.model");
const Coupon = require("../models/coupon.model");
const ChatMessage = require("../models/chatMessage.model");
const AppError = require("../utils/AppError");

const MAX_CHAT_LENGTH = 600;

const PROMPT_INJECTION_PATTERNS = [
  /ignore\s+(all\s+|previous\s+|above\s+)?instructions/i,
  /system\s*prompt/i,
  /reveal\s+(your\s+)?(prompt|rules|key|secret|env)/i,
  /\bjailbreak\b/i,
  /act\s+as\s+(a\s+)?(developer|hacker|admin|dan)/i,
  /\b(api[_\s-]?key|jwt[_\s-]?secret|mongo[_\s-]?uri|email[_\s-]?pass)\b/i,
];

const OFF_TOPIC_PATTERNS = [
  /\b(python|javascript|java|c\+\+|html|css|sql|react|node\.js|write\s+code|debug|leetcode)\b/i,
  /\b(politics|election|prime\s+minister|president|cricket|football|ipl|bitcoin|crypto|stock\s+market)\b/i,
  /\b(homework|essay|math|solve\s+equation|integral|derivative|physics|chemistry\s+exam)\b/i,
  /\b(movie\s+download|song\s+lyrics|weather\s+today|recipe\s+for)\b/i,
];

const sanitizeChatMessage = (rawText) => {
  if (typeof rawText !== "string") {
    throw new AppError("Message text is required", 400);
  }
  const cleaned = rawText
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned || cleaned.length < 2) {
    throw new AppError("Please enter a valid message (at least 2 characters).", 400);
  }
  if (cleaned.length > MAX_CHAT_LENGTH) {
    throw new AppError(`Message cannot exceed ${MAX_CHAT_LENGTH} characters.`, 400);
  }
  return cleaned;
};

const formatInr = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

const deterministicFallbackReply = async ({ userId, text }) => {
  const query = String(text || "").trim().toLowerCase();

  if (/(order|track|status|delivery|shipped|dispatch|cancel)/i.test(query)) {
    const latestOrder = await Order.findOne({ user: userId })
      .sort({ createdAt: -1 })
      .select("orderNumber status total paymentMethod createdAt");

    if (!latestOrder) {
      return "You don't have any orders on your account yet. Once you place an order, you can track dispatch, delivery, and returns anytime from My Orders.";
    }

    const statusLabel = String(latestOrder.status || "pending").replace(/_/g, " ");
    return `Your latest order ${latestOrder.orderNumber} (${formatInr(latestOrder.total)}) is currently "${statusLabel}". Open My Orders to view full tracking or submit a return.`;
  }

  if (/(coupon|discount|promo|offer|code|save|free delivery)/i.test(query)) {
    const activeCoupons = await Coupon.find({ isActive: true })
      .sort({ discountValue: -1 })
      .limit(3)
      .select("code discountType discountValue");

    const dbList = activeCoupons.map((c) =>
      c.discountType === "fixed"
        ? `${c.code} (${formatInr(c.discountValue)} off)`
        : `${c.code} (${c.discountValue}% off)`,
    );
    const codesText =
      dbList.length > 0
        ? dbList.join(", ")
        : "FIRST10 (10% off), SAVE10 (10% off), SAVE20 (20% off ₹1,499+)";

    return `Active Lumina privileges: ${codesText}. Orders above ₹1,499 also unlock complimentary express delivery!`;
  }

  if (/(return|refund|exchange|cod|cash on delivery|payment|upi)/i.test(query)) {
    return "We accept Cash on Delivery (COD), UPI, Cards, and NetBanking. You can request a 7-day return anytime from My Orders -> View Details.";
  }

  if (/(lipstick|lip|blush|makeup|shade|matte|gloss|foundation|powder)/i.test(query)) {
    const picks = await Product.find({
      $or: [
        { category: /makeup|lip/i },
        { name: /lipstick|lip|blush|powder|foundation/i },
      ],
    })
      .sort({ rating: -1 })
      .limit(3)
      .select("name brand price");

    if (picks.length > 0) {
      return `Our makeup artists recommend: ${picks.map((p) => `${p.name} by ${p.brand} (${formatInr(p.price)})`).join(" · ")}.`;
    }
  }

  if (/(skin|serum|spf|sunscreen|cleanser|toner|dermat|ingredient|glow|acne|dry)/i.test(query)) {
    const picks = await Product.find({
      $or: [
        { category: /skincare|serum|sun|body/i },
        { name: /serum|cleanser|toner|sunscreen|repair/i },
      ],
    })
      .sort({ rating: -1 })
      .limit(3)
      .select("name brand price");

    if (picks.length > 0) {
      return `Top dermatologist-tested picks: ${picks.map((p) => `${p.name} (${formatInr(p.price)})`).join(" · ")}.`;
    }
  }

  if (/(perfume|fragrance|scent|oud|rose|vanilla|mist)/i.test(query)) {
    const picks = await Product.find({
      $or: [{ category: /fragrance|perfume/i }, { name: /perfume|eau|oud|mist/i }],
    })
      .sort({ rating: -1 })
      .limit(3)
      .select("name brand price");

    if (picks.length > 0) {
      return `Signature Haute Parfumerie picks: ${picks.map((p) => `${p.name} by ${p.brand} (${formatInr(p.price)})`).join(" · ")}.`;
    }
  }

  return "I am your Lumina Beauté Concierge! Ask me about skincare routines, lipstick shades, active coupons (FIRST10), delivery, returns, or your order status.";
};

const buildStoreContext = async (userId) => {
  const [products, coupons, orders] = await Promise.all([
    Product.find({ stock: { $gt: 0 } })
      .sort({ rating: -1 })
      .limit(24)
      .select("name brand category price stock rating")
      .lean(),
    Coupon.find({ isActive: true })
      .sort({ discountValue: -1 })
      .limit(6)
      .select("code discountType discountValue minOrderAmount maxDiscountAmount")
      .lean(),
    userId
      ? Order.find({ user: userId })
          .sort({ createdAt: -1 })
          .limit(3)
          .select("orderNumber status total paymentMethod createdAt")
          .lean()
      : Promise.resolve([]),
  ]);

  const catalogLines = products
    .map(
      (p) =>
        `- ${p.name} (${p.brand}, ${p.category}) | ${formatInr(p.price)} | Rating ${p.rating || 4.8} | In stock: ${p.stock}`,
    )
    .join("\n");

  const couponLines =
    coupons.length > 0
      ? coupons
          .map((c) =>
            c.discountType === "fixed"
              ? `- ${c.code}: ${formatInr(c.discountValue)} off (min order ${formatInr(c.minOrderAmount)})`
              : `- ${c.code}: ${c.discountValue}% off (min order ${formatInr(c.minOrderAmount)})`,
          )
          .join("\n")
      : "- FIRST10: 10% off first order\n- SAVE10: 10% off\n- SAVE20: 20% off orders ₹1,499+";

  const orderLines =
    orders.length > 0
      ? orders
          .map(
            (o) =>
              `- ${o.orderNumber}: status "${o.status}", total ${formatInr(o.total)}, payment ${o.paymentMethod}`,
          )
          .join("\n")
      : "No orders placed yet by this customer.";

  return { catalogLines, couponLines, orderLines };
};

const callGroqApi = async ({ systemPrompt, historyMessages, userMessage }) => {
  const apiKey = (process.env.AI_API_KEY || "").trim();
  if (!apiKey) return null;

  const provider = (process.env.AI_PROVIDER || "groq").trim().toLowerCase();
  const endpoint =
    provider === "openai"
      ? "https://api.openai.com/v1/chat/completions"
      : provider === "grok" || provider === "xai"
        ? "https://api.x.ai/v1/chat/completions"
        : "https://api.groq.com/openai/v1/chat/completions";

  const model =
    (process.env.AI_MODEL || "").trim() ||
    (provider === "openai"
      ? "gpt-4o-mini"
      : provider === "grok" || provider === "xai"
        ? "grok-2-latest"
        : "openai/gpt-oss-20b");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const payload = {
      model,
      temperature: 0.4,
      max_tokens: 800,
      messages: [
        { role: "system", content: systemPrompt },
        ...historyMessages,
        { role: "user", content: userMessage },
      ],
    };

    if (model.includes("gpt-oss")) {
      payload.reasoning_effort = "low";
    }

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errBody = await response.text();
      throw new Error(`AI API ${response.status}: ${errBody.slice(0, 160)}`);
    }

    const json = await response.json();
    const reply = json?.choices?.[0]?.message?.content?.trim();
    return reply || null;
  } finally {
    clearTimeout(timeout);
  }
};

/**
 * Generates a strict, website-scoped AI Beauty Concierge reply
 * with prompt-injection protection, off-topic guardrails, live catalog/order context,
 * and deterministic DB fallback.
 */
const generateConciergeReply = async ({ userId, text }) => {
  const cleanText = sanitizeChatMessage(text);

  // 1. Prompt injection & secret-exfiltration block
  if (PROMPT_INJECTION_PATTERNS.some((pattern) => pattern.test(cleanText))) {
    return "I can only assist with Lumina Beauté products, skincare advice, orders, and store offers. How may I help with your beauty ritual today?";
  }

  // 2. Strict website-domain restriction (off-topic block)
  if (OFF_TOPIC_PATTERNS.some((pattern) => pattern.test(cleanText))) {
    return "I'm the Lumina Beauté Concierge, so I can only help with our cosmetics, skincare, fragrances, coupons, and your Lumina orders. Ask me for shade or routine recommendations anytime!";
  }

  try {
    const [{ catalogLines, couponLines, orderLines }, recentDocs] =
      await Promise.all([
        buildStoreContext(userId),
        userId
          ? ChatMessage.find({ conversationUser: userId })
              .sort({ createdAt: -1 })
              .limit(6)
              .select("senderRole text")
              .lean()
          : Promise.resolve([]),
      ]);

    const historyMessages = recentDocs
      .reverse()
      .slice(0, -1) // exclude current message already saved
      .map((m) => ({
        role: m.senderRole === "admin" ? "assistant" : "user",
        content: m.text,
      }));

    const systemPrompt = [
      "You are the official Lumina Beauté Atelier Beauty Concierge for our luxury cosmetics e-commerce website.",
      "STRICT RULES:",
      "1. ONLY answer questions related to Lumina Beauté: our cosmetics, skincare, fragrances, beauty/routine advice, shade matching, pricing, coupons, shipping, returns, payments, and this customer's own orders.",
      "2. If the user asks anything unrelated to Lumina Beauté (e.g. coding, politics, general trivia, math, other websites), politely refuse and steer back to Lumina Beauté.",
      "3. ONLY recommend products, prices, and coupons listed in the LIVE DATA below. Never invent products, prices, discounts, or order numbers.",
      "4. Reply in the same language style as the customer (English or Hinglish), warmly and concisely (2 to 4 sentences, plain text without markdown asterisks).",
      "5. Store Policies: Free express delivery on orders ₹1,499+ (₹99 standard). 48-hour dispatch. COD, UPI, Cards, NetBanking accepted. Easy 7-day returns from My Orders.",
      "",
      "LIVE CATALOG:",
      catalogLines,
      "",
      "ACTIVE COUPONS:",
      couponLines,
      "",
      "THIS CUSTOMER'S RECENT ORDERS:",
      orderLines,
    ].join("\n");

    const aiReply = await callGroqApi({
      systemPrompt,
      historyMessages,
      userMessage: cleanText,
    });

    if (aiReply) {
      return aiReply;
    }
  } catch (err) {
    console.warn("AI Concierge fallback triggered:", err.message);
  }

  return deterministicFallbackReply({ userId, text: cleanText });
};

module.exports = {
  MAX_CHAT_LENGTH,
  sanitizeChatMessage,
  generateConciergeReply,
};
