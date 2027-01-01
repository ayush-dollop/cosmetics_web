const nodemailer = require("nodemailer");

const smtpPort = Number(process.env.EMAIL_PORT) || 587;
const cleanEmailPass = (process.env.EMAIL_PASS || "").replace(/\s+/g, "");
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: smtpPort,
  secure:
    process.env.EMAIL_SECURE === undefined
      ? smtpPort === 465
      : process.env.EMAIL_SECURE === "true",
  auth: {
    user: process.env.EMAIL_USER,
    pass: cleanEmailPass,
  },
});

const assertEmailConfiguration = () => {
  const requiredSettings = ["EMAIL_HOST", "EMAIL_USER", "EMAIL_PASS"];
  const missingSettings = requiredSettings.filter(
    (setting) => !process.env[setting]?.trim(),
  );
  if (missingSettings.length > 0) {
    throw new Error(
      `Email delivery is not configured. Missing: ${missingSettings.join(", ")}`,
    );
  }
};

const verifyEmailTransport = async () => {
  assertEmailConfiguration();
  await transporter.verify();
};

const escapeHtml = (value) =>
  String(value || "").replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });

const sendOtpEmail = async ({ email, customerName, otp, purpose }) => {
  if (!email) throw new Error("Customer email is missing");

  const isPhoneVerification = purpose === "phone_verification";
  const action = isPhoneVerification ? "verify your phone number" : "reset your password";
  const safeName = escapeHtml(customerName || "there");

  try {
    assertEmailConfiguration();
    await transporter.sendMail({
      from: `"Lumina Beauté" <${process.env.EMAIL_USER}>`,
      replyTo: process.env.EMAIL_REPLY_TO || process.env.EMAIL_USER,
      to: email,
      subject: "Your Lumina Beauté verification code",
      text: `Hi ${customerName || "there"}, your verification code is ${otp}. It expires in 5 minutes. Use it to ${action}. If you did not request this, you can ignore this email.`,
      html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;background:#FAF7F2;border:1px solid #EDE3D8;border-radius:16px;color:#242120;"><p style="margin:0 0 8px;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#D9A6A0;font-weight:bold;">Lumina Beauté</p><h2 style="margin:0 0 12px;color:#3B2926;">Verification Code</h2><p>Hi ${safeName},</p><p>Your one-time verification code is:</p><p style="font-size:30px;font-weight:bold;letter-spacing:8px;color:#3B2926;background:#ffffff;padding:12px 18px;border-radius:12px;border:1px solid #EDE3D8;display:inline-block;">${otp}</p><p style="font-size:13px;color:#475569;">This code expires in 5 minutes. Use it to ${action}.</p></div>`,
    });
    return { delivered: true };
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(`[DEV OTP] SMTP failed (${error.message}). Generated test OTP for ${email}: ${otp}`);
      return { delivered: false, devOtp: otp };
    }
    throw error;
  }
};

const sendNewsletterWelcomeEmail = async ({ email }) => {
  if (!email) return;
  assertEmailConfiguration();
  await transporter.sendMail({
    from: `"Lumina Beauté" <${process.env.EMAIL_USER}>`,
    replyTo: process.env.EMAIL_REPLY_TO || process.env.EMAIL_USER,
    to: email,
    subject: "Welcome to The Lumina Circle — Your 10% Privilege Code",
    text: "Welcome to The Lumina Circle! Enjoy 10% off your first beauty ritual with code FIRST10 at checkout.",
    html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:28px;background:#FAF7F2;border:1px solid #EDE3D8;border-radius:18px;color:#242120;"><p style="margin:0 0 8px;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#D9A6A0;font-weight:bold;">Lumina Beauté</p><h1 style="margin:0 0 12px;color:#3B2926;">Welcome to The Circle</h1><p style="line-height:1.6;">Thank you for subscribing. Enjoy an exclusive <strong>10% welcome privilege</strong> on your first order:</p><p style="font-size:22px;font-weight:bold;letter-spacing:4px;color:#FAF7F2;background:#3B2926;padding:12px 20px;border-radius:999px;display:inline-block;">FIRST10</p></div>`,
  });
};

const sendOrderStatusEmail = async ({ email, customerName, orderNumber, status }) => {
  if (!email) return;
  assertEmailConfiguration();
  const safeName = escapeHtml(customerName || "there");
  const safeOrder = escapeHtml(String(orderNumber || ""));
  const safeStatus = escapeHtml(String(status || "").replace("_", " "));
  await transporter.sendMail({
    from: `"Lumina Beauté" <${process.env.EMAIL_USER}>`,
    replyTo: process.env.EMAIL_REPLY_TO || process.env.EMAIL_USER,
    to: email,
    subject: `Order Update (${safeOrder}): ${safeStatus}`,
    text: `Hi ${customerName || "there"}, your order ${orderNumber} status is now: ${status}.`,
    html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;background:#FAF7F2;border:1px solid #EDE3D8;border-radius:16px;color:#242120;"><p style="margin:0 0 8px;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#D9A6A0;font-weight:bold;">Lumina Beauté</p><h2 style="margin:0 0 12px;color:#3B2926;">Order Status Updated</h2><p>Hi ${safeName},</p><p>Your order <strong>${safeOrder}</strong> is now <strong style="text-transform:capitalize;color:#3B2926;">${safeStatus}</strong>.</p></div>`,
  });
};

const sendOrderConfirmationEmail = async ({
  email,
  customerName,
  orderNumber,
  items,
  subtotal,
  discount,
  deliveryFee,
  total,
  shippingAddress,
  paymentMethod = "cod",
}) => {
  if (!email) {
    throw new Error("Customer email is missing");
  }
  assertEmailConfiguration();

  const safeOrderNumber = String(orderNumber || "")
    .replace(/[\r\n]/g, "")
    .slice(0, 80);
  const safeCustomerName = escapeHtml(customerName || "there");
  const orderItems = items || [];
  const formatCurrency = (value) =>
    new Intl.NumberFormat("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(value) || 0);

  const addressText = shippingAddress
    ? `${shippingAddress.fullName}\n${shippingAddress.street}, ${shippingAddress.city}, ${shippingAddress.state} - ${shippingAddress.postalCode}\nPhone: ${shippingAddress.phone}`
    : "Address details on file";

  const addressHtml = shippingAddress
    ? `
      <div style="margin-top:20px;padding:14px 16px;background:#f9fafb;border:1px solid #e5e7eb;border-radius:10px;font-size:13px;line-height:1.6;color:#374151;">
        <strong style="display:block;margin-bottom:4px;color:#111827;text-transform:uppercase;font-size:11px;letter-spacing:0.5px;">Delivery Address</strong>
        <div><strong>${escapeHtml(shippingAddress.fullName)}</strong></div>
        <div>${escapeHtml(shippingAddress.street)}</div>
        <div>${escapeHtml(shippingAddress.city)}, ${escapeHtml(shippingAddress.state)} - ${escapeHtml(shippingAddress.postalCode)}</div>
        <div>Phone: ${escapeHtml(shippingAddress.phone)}</div>
      </div>
    `
    : "";

  const itemsHtml = orderItems
    .map(
      (item) => `
        <tr>
          <td style="padding:12px 10px;border-bottom:1px solid #f1e8eb;color:#33252a;">
            ${escapeHtml(item.name)}
          </td>
          <td style="padding:12px 10px;border-bottom:1px solid #f1e8eb;text-align:center;color:#5f5156;">
            ${Number(item.quantity) || 0}
          </td>
          <td style="padding:12px 10px;border-bottom:1px solid #f1e8eb;text-align:right;color:#33252a;">
            ₹${formatCurrency(item.itemTotal)}
          </td>
        </tr>
      `
    )
    .join("");

  const itemsText = orderItems
    .map(
      (item) =>
        `- ${item.name} | Qty: ${Number(item.quantity) || 0} | ₹${formatCurrency(item.itemTotal)}`,
    )
    .join("\n");

  const paymentLabel = paymentMethod === "cod" ? "Cash on Delivery (COD)" : paymentMethod.toUpperCase();

  const info = await transporter.sendMail({
    from: `"Cosmetics Store" <${process.env.EMAIL_USER}>`,
    replyTo: process.env.EMAIL_REPLY_TO || process.env.EMAIL_USER,
    to: email,
    subject: `Order confirmation - ${safeOrderNumber}`,
    text: [
      `Hi ${customerName || "there"},`,
      "",
      "Thank you for your order. We have received it successfully.",
      `Order ID: ${safeOrderNumber}`,
      "Status: Pending",
      `Payment Method: ${paymentLabel}`,
      "",
      "Shipping Address:",
      addressText,
      "",
      "Order items:",
      itemsText,
      "",
      `Subtotal: ₹${formatCurrency(subtotal)}`,
      `Discount: -₹${formatCurrency(discount)}`,
      `Delivery: ${Number(deliveryFee) === 0 ? "FREE" : `₹${formatCurrency(deliveryFee)}`}`,
      `Total: ₹${formatCurrency(total)}`,
      "",
      "Thank you for shopping with Cosmetics Store.",
      "If you did not place this order, please contact our support team.",
    ].join("\n"),
    html: `
      <!doctype html>
      <html lang="en">
        <body style="margin:0;padding:24px;background:#f7f5f6;font-family:Arial,Helvetica,sans-serif;color:#33252a;">
          <div style="display:none;max-height:0;overflow:hidden;opacity:0;">
            Your order ${escapeHtml(safeOrderNumber)} has been received.
          </div>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #eee5e8;border-radius:16px;">
            <tr>
              <td style="padding:28px 32px;background:#fff5f7;border-radius:16px 16px 0 0;">
                <p style="margin:0 0 8px;color:#be123c;font-size:12px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;">Cosmetics Store</p>
                <h1 style="margin:0;font-size:25px;line-height:1.3;color:#33252a;">Your order is confirmed</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:28px 32px;">
                <p style="margin:0 0 12px;font-size:16px;">Hi ${safeCustomerName},</p>
                <p style="margin:0 0 22px;color:#66585d;line-height:1.6;">Thank you for shopping with us. We have received your order and will keep you updated as it moves forward.</p>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:22px;background:#fff8fa;border:1px solid #f3dfe5;border-radius:10px;">
                  <tr>
                    <td style="padding:14px 16px;color:#66585d;font-size:13px;">ORDER ID</td>
                    <td style="padding:14px 16px;text-align:right;color:#33252a;font-size:13px;font-weight:bold;">${escapeHtml(safeOrderNumber)}</td>
                  </tr>
                  <tr>
                    <td style="padding:0 16px 14px;color:#66585d;font-size:13px;">PAYMENT</td>
                    <td style="padding:0 16px 14px;text-align:right;color:#33252a;font-size:13px;font-weight:bold;">${escapeHtml(paymentLabel)}</td>
                  </tr>
                  <tr>
                    <td style="padding:0 16px 14px;color:#66585d;font-size:13px;">STATUS</td>
                    <td style="padding:0 16px 14px;text-align:right;color:#9a5b00;font-size:13px;font-weight:bold;">Pending</td>
                  </tr>
                </table>

                ${addressHtml}

                <h2 style="margin:20px 0 10px;font-size:16px;">Order summary</h2>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;font-size:14px;">
                  <thead>
                    <tr style="background:#f8f6f7;">
                      <th style="padding:10px;text-align:left;color:#66585d;">Product</th>
                      <th style="padding:10px;text-align:center;color:#66585d;">Qty</th>
                      <th style="padding:10px;text-align:right;color:#66585d;">Amount</th>
                    </tr>
                  </thead>
                  <tbody>${itemsHtml}</tbody>
                </table>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:18px;font-size:14px;">
                  <tr><td style="padding:6px 0;color:#66585d;">Subtotal</td><td style="padding:6px 0;text-align:right;">₹${formatCurrency(subtotal)}</td></tr>
                  <tr><td style="padding:6px 0;color:#66585d;">Discount</td><td style="padding:6px 0;text-align:right;">-₹${formatCurrency(discount)}</td></tr>
                  <tr><td style="padding:6px 0;color:#66585d;">Delivery</td><td style="padding:6px 0;text-align:right;">${Number(deliveryFee) === 0 ? "FREE" : `₹${formatCurrency(deliveryFee)}`}</td></tr>
                  <tr><td style="padding:14px 0 0;border-top:1px solid #eee5e8;font-size:17px;font-weight:bold;">Total</td><td style="padding:14px 0 0;border-top:1px solid #eee5e8;text-align:right;font-size:17px;font-weight:bold;">₹${formatCurrency(total)}</td></tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 32px;background:#faf8f9;border-radius:0 0 16px 16px;color:#776a6f;font-size:12px;line-height:1.6;">
                Thank you for choosing Cosmetics Store.<br />
                If you did not place this order, please contact our support team.
              </td>
            </tr>
          </table>
        </body>
      </html>
    `,
  });

  const normalizedEmail = email.toLowerCase();
  if (
    !info.accepted?.some(
      (acceptedAddress) => acceptedAddress.toLowerCase() === normalizedEmail,
    )
  ) {
    throw new Error("SMTP did not accept the order confirmation recipient");
  }

  return info;
};

module.exports = {
  sendOtpEmail,
  sendOrderConfirmationEmail,
  sendNewsletterWelcomeEmail,
  sendOrderStatusEmail,
  verifyEmailTransport,
};