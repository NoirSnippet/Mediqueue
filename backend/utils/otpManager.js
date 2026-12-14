const crypto = require('crypto');

const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes validity
const RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds between OTP requests
const MAX_ATTEMPTS = 5;

// Stores hashed OTP records keyed by normalized email
const otpStore = new Map();

function getOtpSecret() {
  return process.env.JWT_SECRET || 'mediqueue_otp_hmac_fallback_secret';
}

function hashOtp(email, otp) {
  return crypto
    .createHmac('sha256', getOtpSecret())
    .update(`${email.trim().toLowerCase()}:${String(otp).trim()}`)
    .digest('hex');
}

function timingSafeHexEqual(hexA, hexB) {
  const bufA = Buffer.from(hexA, 'hex');
  const bufB = Buffer.from(hexB, 'hex');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Generates and stores a cryptographically random 6-digit OTP for password reset.
 * Enforces a resend cooldown so users/attackers cannot spam emails.
 */
function issueOtp(email) {
  const key = email.trim().toLowerCase();
  const now = Date.now();
  const existing = otpStore.get(key);

  if (existing && now - existing.issuedAt < RESEND_COOLDOWN_MS && now < existing.expiresAt) {
    const retryAfterSeconds = Math.ceil((RESEND_COOLDOWN_MS - (now - existing.issuedAt)) / 1000);
    return {
      ok: false,
      reason: 'COOLDOWN',
      retryAfterSeconds,
    };
  }

  const otp = String(crypto.randomInt(100000, 1000000));
  const otpHash = hashOtp(key, otp);

  otpStore.set(key, {
    otpHash,
    issuedAt: now,
    expiresAt: now + OTP_TTL_MS,
    attempts: 0,
  });

  return {
    ok: true,
    otp,
    expiresInSeconds: Math.floor(OTP_TTL_MS / 1000),
    cooldownSeconds: Math.floor(RESEND_COOLDOWN_MS / 1000),
  };
}

/**
 * Verifies a submitted 6-digit OTP with constant-time hash comparison and attempt lockout.
 */
function verifyOtp(email, submittedOtp) {
  const key = email.trim().toLowerCase();
  const record = otpStore.get(key);
  const now = Date.now();

  if (!record) {
    return { ok: false, reason: 'NOT_FOUND', message: 'No active verification code found. Please request a new OTP.' };
  }

  if (now > record.expiresAt) {
    otpStore.delete(key);
    return { ok: false, reason: 'EXPIRED', message: 'Your OTP has expired. Please request a new verification code.' };
  }

  if (record.attempts >= MAX_ATTEMPTS) {
    otpStore.delete(key);
    return { ok: false, reason: 'LOCKED', message: 'Too many failed attempts. Please request a new OTP.' };
  }

  const candidateHash = hashOtp(key, submittedOtp);
  if (!timingSafeHexEqual(candidateHash, record.otpHash)) {
    record.attempts += 1;
    const remaining = MAX_ATTEMPTS - record.attempts;

    if (remaining <= 0) {
      otpStore.delete(key);
      return {
        ok: false,
        reason: 'LOCKED',
        message: 'Too many incorrect OTP attempts. This code has been invalidated; please request a new OTP.',
      };
    }

    return {
      ok: false,
      reason: 'INVALID',
      attemptsRemaining: remaining,
      message: `Invalid verification code. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`,
    };
  }

  // Single-use: consume OTP immediately on success
  otpStore.delete(key);
  return { ok: true };
}

function clearOtp(email) {
  otpStore.delete(email.trim().toLowerCase());
}

module.exports = {
  issueOtp,
  verifyOtp,
  clearOtp,
  OTP_TTL_MS,
  RESEND_COOLDOWN_MS,
  MAX_ATTEMPTS,
};
