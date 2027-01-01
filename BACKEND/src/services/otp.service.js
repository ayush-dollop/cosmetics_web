const crypto = require("crypto");
const AppError = require("../utils/AppError");
const OtpChallenge = require("../models/otpChallenge.model");
const { sendOtpEmail } = require("./email.service");

const OTP_TTL_MS = 5 * 60 * 1000;
const RESEND_DELAY_MS = 60 * 1000;
const MAX_ATTEMPTS = 5;

const hashOtp = (otp) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is required to protect verification codes");
  }
  return crypto
    .createHmac("sha256", process.env.JWT_SECRET)
    .update(otp)
    .digest("hex");
};

const sendSmsOtp = async (phone, otp) => {
  const authKey = process.env.MSG91_AUTH_KEY;
  const templateId = process.env.MSG91_OTP_TEMPLATE_ID;
  if (!authKey || !templateId) {
    throw new AppError("SMS OTP delivery is not configured", 503);
  }

  let response;
  try {
    response = await fetch("https://control.msg91.com/api/v5/otp", {
      method: "POST",
      headers: {
        authkey: authKey,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        template_id: templateId,
        mobile: phone.replace(/^\+/, ""),
        otp,
        otp_expiry: 5,
      }),
      signal: AbortSignal.timeout(10_000),
    });
  } catch (error) {
    throw new AppError("SMS verification service is unavailable", 503);
  }

  if (!response.ok) {
    throw new AppError("Unable to send SMS verification code", 503);
  }
};

const issueOtp = async ({ user, contact, purpose, channel }) => {
  const existing = await OtpChallenge.findOne({ contact, purpose });
  if (existing && Date.now() - existing.lastSentAt.getTime() < RESEND_DELAY_MS) {
    throw new AppError("Please wait before requesting another code", 429);
  }

  const otp = String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
  const now = new Date();
  const otpHash = hashOtp(otp);
  const challenge = {
    contact,
    purpose,
    user: user._id,
    otpHash,
    attempts: 0,
    expiresAt: new Date(now.getTime() + OTP_TTL_MS),
    lastSentAt: now,
  };

  try {
    await OtpChallenge.findOneAndUpdate(
      { contact, purpose },
      { $set: challenge },
      {
        upsert: true,
        returnDocument: "after",
        setDefaultsOnInsert: true,
      },
    );
  } catch (error) {
    if (error.code === 11000) {
      throw new AppError("Please wait before requesting another code", 429);
    }
    throw error;
  }

  try {
    if (channel === "email") {
      return await sendOtpEmail({
        email: contact,
        customerName: user.name,
        otp,
        purpose,
      });
    }
    await sendSmsOtp(contact, otp);
    return { delivered: true };
  } catch (error) {
    await OtpChallenge.deleteOne({ contact, purpose, otpHash });
    throw error;
  }
};

const consumeOtp = async ({ userId, contact, purpose, otp }) => {
  if (!/^\d{6}$/.test(String(otp || ""))) {
    throw new AppError("Invalid or expired verification code", 400);
  }

  const challenge = await OtpChallenge.findOne({
    user: userId,
    contact,
    purpose,
    expiresAt: { $gt: new Date() },
    attempts: { $lt: MAX_ATTEMPTS },
  });

  if (!challenge) {
    throw new AppError("Invalid or expired verification code", 400);
  }

  const providedHash = Buffer.from(hashOtp(otp), "hex");
  const expectedHash = Buffer.from(challenge.otpHash, "hex");
  const matches =
    providedHash.length === expectedHash.length &&
    crypto.timingSafeEqual(providedHash, expectedHash);

  if (!matches) {
    await OtpChallenge.updateOne(
      { _id: challenge._id, attempts: { $lt: MAX_ATTEMPTS } },
      { $inc: { attempts: 1 } },
    );
    throw new AppError("Invalid or expired verification code", 400);
  }

  const consumed = await OtpChallenge.findOneAndDelete({
    _id: challenge._id,
    otpHash: challenge.otpHash,
    expiresAt: { $gt: new Date() },
    attempts: { $lt: MAX_ATTEMPTS },
  });

  if (!consumed) {
    throw new AppError("Invalid or expired verification code", 400);
  }
};

module.exports = {
  consumeOtp,
  issueOtp,
};
