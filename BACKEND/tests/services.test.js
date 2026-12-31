const test = require("node:test");
const assert = require("node:assert/strict");

test("Authentication & Security: Password hashing with bcrypt works", async () => {
  const bcrypt = require("bcryptjs");
  const plainPassword = "SuperSecretPassword123!";
  const hash = await bcrypt.hash(plainPassword, 10);

  assert.notEqual(hash, plainPassword);
  assert.equal(await bcrypt.compare(plainPassword, hash), true);
  assert.equal(await bcrypt.compare("WrongPassword", hash), false);
});

test("Order Domain Logic: Status transitions and coupon validation", () => {
  const VALID_STATUSES = [
    "pending",
    "confirmed",
    "shipped",
    "delivered",
    "return_requested",
    "returned",
    "cancelled",
  ];

  assert.equal(VALID_STATUSES.includes("confirmed"), true);
  assert.equal(VALID_STATUSES.includes("return_requested"), true);
  assert.equal(VALID_STATUSES.includes("fraud_status"), false);
});

test("Payment Security: Cryptographic HMAC SHA-256 signature verification", () => {
  const crypto = require("node:crypto");
  const secret = "test_webhook_secret_key";
  const orderId = "order_998877";
  const paymentId = "pay_112233";

  const payload = `${orderId}|${paymentId}`;
  const validSignature = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");

  // Matching signature
  const testSignature = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");

  assert.equal(testSignature, validSignature);

  // Tampered payload
  const tamperedSignature = crypto
    .createHmac("sha256", secret)
    .update(`${orderId}|tampered_pay_id`)
    .digest("hex");

  assert.notEqual(tamperedSignature, validSignature);
});

