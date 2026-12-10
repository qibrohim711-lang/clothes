import nodemailer, { Transporter } from 'nodemailer';

export type OtpEmailPurpose = 'registration' | 'login';

const smtpErrorMessage = 'Gmail SMTP sozlanmagan yoki xat yuborishda xatolik: backend/.env faylida SMTP_USER va SMTP_PASS ni tekshiring';
let transporter: Transporter | null = null;

const getTransporter = (): Transporter => {
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  if (!user || !pass) throw new Error(smtpErrorMessage);

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: { user, pass },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 20000,
    });
  }
  return transporter;
};

export const verifySmtpConnection = async (): Promise<boolean> => {
  try {
    await getTransporter().verify();
    console.log('[SMTP] Gmail Ready');
    return true;
  } catch (error) {
    const detail = error instanceof Error ? `: ${error.message}` : '';
    console.error(`[SMTP ERROR] Check SMTP_USER and SMTP_PASS in backend/.env${detail}`);
    return false;
  }
};

export const sendOtpEmail = async (
  email: string,
  code: string,
  firstName: string,
  purpose: OtpEmailPurpose = 'registration'
): Promise<void> => {
  try {
    const user = process.env.SMTP_USER?.trim();
    if (!user || !process.env.SMTP_PASS?.trim()) throw new Error(smtpErrorMessage);
    await getTransporter().sendMail({
      from: `STYLESTORE® <${user}>`,
      to: email,
      subject: `STYLESTORE® — Tasdiqlash kodi: ${code}`,
      text: `Assalomu alaykum, ${firstName}. STYLESTORE tasdiqlash kodingiz: ${code}. Kod 5 daqiqa amal qiladi.`,
      html: `<!doctype html><html><body style="margin:0;background:#f4f4f2;padding:32px;font-family:Arial,sans-serif;color:#111"><table role="presentation" style="max-width:520px;margin:auto;background:#fff;border:1px solid #e6e6e4;width:100%"><tr><td style="padding:40px 32px;text-align:center"><div style="font-size:14px;letter-spacing:5px;font-weight:bold">STYLESTORE®</div><h1 style="font-size:22px;margin:32px 0 12px">Emailni tasdiqlang</h1><p style="font-size:14px;color:#666">Assalomu alaykum, ${escapeHtml(firstName)}. ${purpose === 'login' ? 'Hisobingizga kirish' : 'Ro‘yxatdan o‘tishni yakunlash'} uchun ushbu kodni kiriting.</p><div style="margin:28px auto;padding:18px 8px;background:#f5f5f3;font-size:28px;font-weight:bold;letter-spacing:8px"><strong>${code}</strong></div><p style="font-size:13px;color:#777">Kod 5 daqiqa amal qiladi. Agar bu so‘rovni siz yubormagan bo‘lsangiz, xatni e’tiborsiz qoldiring.</p></td></tr></table></body></html>`,
    });
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    console.error(`[SMTP ERROR] Check SMTP_USER and SMTP_PASS in backend/.env: ${detail}`);
    throw new Error(smtpErrorMessage);
  }
};

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] || char);
