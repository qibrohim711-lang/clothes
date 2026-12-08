import nodemailer from 'nodemailer';

let warnedMissingSmtp = false;

export const sendOtpEmail = async (email: string, code: string, firstName: string): Promise<void> => {
  const { SMTP_USER, SMTP_PASS, SMTP_HOST, SMTP_PORT } = process.env;
  if (!SMTP_USER || !SMTP_PASS) {
    if (!warnedMissingSmtp) {
      console.warn('[STYLESTORE] SMTP_USER/SMTP_PASS are not configured. Set Gmail credentials to send OTP email.');
      warnedMissingSmtp = true;
    }
    if (process.env.NODE_ENV !== 'production') {
      console.info(`[STYLESTORE DEV OTP] ${email}: ${code}`);
      return;
    }
    throw new Error('Email delivery is not configured');
  }

  const transport = nodemailer.createTransport(SMTP_HOST
    ? { host: SMTP_HOST, port: Number(SMTP_PORT || 587), secure: Number(SMTP_PORT) === 465, auth: { user: SMTP_USER, pass: SMTP_PASS } }
    : { service: 'gmail', auth: { user: SMTP_USER, pass: SMTP_PASS } });

  await transport.sendMail({
    from: `STYLESTORE <${SMTP_USER}>`,
    to: email,
    subject: 'Your STYLESTORE verification code',
    text: `Hello ${firstName}, your STYLESTORE verification code is ${code}. It expires in 5 minutes.`,
    html: `<!doctype html><html><body style="margin:0;background:#f4f4f2;padding:32px;font-family:Arial,sans-serif;color:#111"><table role="presentation" style="max-width:520px;margin:auto;background:#fff;border:1px solid #e6e6e4;width:100%"><tr><td style="padding:40px 32px;text-align:center"><div style="font-size:14px;letter-spacing:5px;font-weight:bold">STYLESTORE</div><h1 style="font-size:22px;margin:32px 0 12px">Verify your email</h1><p style="font-size:14px;color:#666">Hello ${escapeHtml(firstName)}, use this code to complete your registration.</p><div style="margin:28px auto;padding:18px 8px;background:#f5f5f3;font-size:28px;font-weight:bold;letter-spacing:8px">${code}</div><p style="font-size:13px;color:#777">This code expires in 5 minutes. If you did not request it, you can ignore this email.</p></td></tr></table></body></html>`,
  });
};

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] || char);
