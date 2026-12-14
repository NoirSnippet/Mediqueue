const nodemailer = require('nodemailer');

function isSmtpConfigured() {
  return Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);
}

function createTransporter() {
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = parseInt(process.env.SMTP_PORT || '587', 10);
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

/**
 * Sends a 6-digit password-reset OTP via SMTP email when configured.
 * In local development without SMTP credentials, logs the OTP strictly in the
 * server console (never returned in the API response to the browser).
 */
async function sendPasswordResetOtpEmail({ to, name, otp }) {
  if (isSmtpConfigured()) {
    const transporter = createTransporter();
    const fromAddress = process.env.SMTP_FROM || `"MediQueue Health" <${process.env.SMTP_USER}>`;

    await transporter.sendMail({
      from: fromAddress,
      to,
      subject: 'MediQueue Password Reset Verification Code (OTP)',
      text: `Hello ${name || 'User'},\n\nYour MediQueue password reset verification code is: ${otp}\n\nThis code is valid for 5 minutes and can only be used once. If you did not request a password reset, please ignore this email.\n\n- MediQueue Security Team`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
          <h2 style="color: #0f4c81; margin-top: 0;">MediQueue Password Reset</h2>
          <p style="color: #334155;">Hello <strong>${name || 'User'}</strong>,</p>
          <p style="color: #475569;">Use the 6-digit verification code below to authorize your password reset. This code expires in <strong>5 minutes</strong>.</p>
          <div style="margin: 24px 0; padding: 16px; background: #f1f5f9; border-radius: 8px; text-align: center; font-size: 28px; font-weight: 700; letter-spacing: 8px; color: #0f172a;">
            ${otp}
          </div>
          <p style="color: #64748b; font-size: 13px;">Never share this OTP with anyone. If you did not request this reset, you can safely ignore this email.</p>
        </div>
      `,
    });

    return { deliveryMethod: 'smtp' };
  }

  if (process.env.NODE_ENV === 'production') {
    const err = new Error('Email OTP delivery is not configured on the server. Set SMTP_USER and SMTP_PASS.');
    err.statusCode = 503;
    throw err;
  }

  // Local development fallback: output only to backend terminal logs
  console.log('\n======================================================');
  console.log('[MediQueue Dev OTP Mailer] SMTP not configured in .env');
  console.log(`Recipient : ${to}`);
  console.log(`OTP Code  : ${otp}  (valid for 5 minutes)`);
  console.log('======================================================\n');

  return { deliveryMethod: 'console' };
}

module.exports = {
  isSmtpConfigured,
  sendPasswordResetOtpEmail,
};
