// ==========================================
// 📧 Transactional Email Service (Resend HTTPS API)
// Zero-dependency native fetch with timeout, HTML escaping & dev fallback
// ==========================================

const RESEND_ENDPOINT = 'https://api.resend.com/emails';
const DEFAULT_EMAIL_FROM = 'Living Wealth 365 <admin.register@livingwealth365.com>';
const DEFAULT_EMAIL_REPLY_TO = 'Merp@livingwealth365.com';

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function getFrontendBaseUrl() {
  const raw =
    process.env.FRONTEND_URL ||
    (process.env.NODE_ENV === 'production'
      ? 'https://www.livingwealth365.com'
      : 'http://localhost:5173');
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return `${parsed.protocol}//${parsed.host}`;
    }
  } catch {
    // Fallback below
  }
  return process.env.NODE_ENV === 'production'
    ? 'https://www.livingwealth365.com'
    : 'http://localhost:5173';
}

export function buildEmailHtml({ title, greeting, intro, ctaLabel, ctaUrl, note, footer }) {
  const safeTitle = escapeHtml(title);
  const safeGreeting = escapeHtml(greeting);
  const safeIntro = escapeHtml(intro);
  const safeCtaLabel = ctaLabel ? escapeHtml(ctaLabel) : '';
  const safeCtaUrl = ctaUrl ? escapeHtml(ctaUrl) : '';
  const safeNote = note ? escapeHtml(note) : '';
  const safeFooter = escapeHtml(
    footer || 'อีเมลนี้ส่งอัตโนมัติจากระบบ Living Wealth 365 หากต้องการติดต่อทีมงานสามารถตอบกลับอีเมลนี้ได้ทันที'
  );

  return `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle}</title>
</head>
<body style="margin:0;padding:0;background-color:#F5F7FA;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans Thai',sans-serif;color:#18283B;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#FFFFFF;border-radius:20px;border:1px solid #E2E8F0;overflow:hidden;">
          <tr>
            <td style="background:#023E8D;padding:24px 28px;border-bottom:4px solid #FFB53B;">
              <div style="font-size:20px;font-weight:800;color:#FFFFFF;letter-spacing:0.2px;">Living Wealth <span style="color:#FFB53B;">365</span></div>
              <div style="font-size:12px;color:#CBD5E1;margin-top:4px;">Life, Wealth &amp; Wellbeing</div>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              <h1 style="margin:0 0 12px;font-size:20px;line-height:1.4;color:#023E8D;">${safeTitle}</h1>
              <p style="margin:0 0 12px;font-size:15px;line-height:1.65;color:#18283B;">${safeGreeting}</p>
              <p style="margin:0 0 24px;font-size:15px;line-height:1.7;color:#334155;">${safeIntro}</p>
              ${
                safeCtaLabel && safeCtaUrl
                  ? `<div style="text-align:center;margin:24px 0;">
                <a href="${safeCtaUrl}" style="display:inline-block;background:#023E8D;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:15px;padding:14px 28px;border-radius:12px;">${safeCtaLabel}</a>
              </div>
              <p style="margin:16px 0 0;font-size:12px;line-height:1.6;color:#64748B;word-break:break-all;">
                หากปุ่มด้านบนกดไม่ได้ คัดลอกลิงก์นี้ไปวางในเบราว์เซอร์:<br/>
                <a href="${safeCtaUrl}" style="color:#023E8D;">${safeCtaUrl}</a>
              </p>`
                  : ''
              }
              ${
                safeNote
                  ? `<div style="margin-top:20px;padding:14px 16px;background:#F8FAFC;border-left:3px solid #FFB53B;border-radius:8px;font-size:13px;line-height:1.6;color:#475569;">${safeNote}</div>`
                  : ''
              }
            </td>
          </tr>
          <tr>
            <td style="padding:18px 28px;background:#F8FAFC;border-top:1px solid #E2E8F0;font-size:12px;line-height:1.6;color:#64748B;">
              ${safeFooter}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendEmail({ to, subject, html, text }) {
  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  const from = (process.env.EMAIL_FROM || DEFAULT_EMAIL_FROM).trim();
  const replyTo = (process.env.EMAIL_REPLY_TO || DEFAULT_EMAIL_REPLY_TO).trim();

  if (!apiKey) {
    if (process.env.NODE_ENV === 'development') {
      console.info(`[Mailer Dev Preview] To: ${to} | Subject: ${subject}\n${text}`);
    } else {
      console.warn(`[Mailer Notice] RESEND_API_KEY not configured — skipped sending "${subject}"`);
    }
    return { delivered: false, mode: 'skipped' };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetch(RESEND_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: Array.isArray(to) ? to : [to],
        reply_to: replyTo,
        subject,
        html,
        text,
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      console.error(`[Mailer Error] Resend HTTP ${res.status}: ${errText.slice(0, 300)}`);
      return { delivered: false, mode: 'error', status: res.status };
    }

    const data = await res.json().catch(() => ({}));
    return { delivered: true, mode: 'resend', id: data.id || null };
  } catch (err) {
    console.error('[Mailer Error]:', err?.message || err);
    return { delivered: false, mode: 'error' };
  } finally {
    clearTimeout(timer);
  }
}

export async function sendVerificationEmail({ to, name, rawToken }) {
  const verifyUrl = `${getFrontendBaseUrl()}/verify-email?token=${encodeURIComponent(rawToken)}`;
  const displayName = name || 'สมาชิก Living Wealth 365';
  const subject = 'ยืนยันอีเมลบัญชี Living Wealth 365';
  const html = buildEmailHtml({
    title: 'ยืนยันอีเมลของคุณ',
    greeting: `สวัสดีคุณ ${displayName},`,
    intro:
      'ขอบคุณที่สมัครสมาชิกกับ Living Wealth 365 กดปุ่มด้านล่างเพื่อยืนยันว่าอีเมลนี้เป็นของคุณ และรับการแจ้งเตือนด้านความปลอดภัยของบัญชีได้อย่างครบถ้วน',
    ctaLabel: 'ยืนยันอีเมลตอนนี้',
    ctaUrl: verifyUrl,
    note: 'ลิงก์นี้มีอายุใช้งาน 24 ชั่วโมง และใช้ได้เพียงครั้งเดียว หากคุณไม่ได้สมัครสมาชิก สามารถละเว้นอีเมลฉบับนี้ได้ทันที',
  });
  const text = `สวัสดีคุณ ${displayName}\n\nกรุณายืนยันอีเมลบัญชี Living Wealth 365 ผ่านลิงก์ด้านล่าง (หมดอายุใน 24 ชั่วโมง):\n${verifyUrl}\n\nหากคุณไม่ได้สมัครสมาชิก สามารถละเว้นอีเมลฉบับนี้ได้ครับ`;
  return sendEmail({ to, subject, html, text });
}

export async function sendPasswordResetEmail({ to, name, rawToken }) {
  const resetUrl = `${getFrontendBaseUrl()}/reset-password?token=${encodeURIComponent(rawToken)}`;
  const displayName = name || 'สมาชิก Living Wealth 365';
  const subject = 'ตั้งรหัสผ่านใหม่ — Living Wealth 365';
  const html = buildEmailHtml({
    title: 'คำขอตั้งรหัสผ่านใหม่',
    greeting: `สวัสดีคุณ ${displayName},`,
    intro:
      'เราได้รับคำขอตั้งรหัสผ่านใหม่สำหรับบัญชี Living Wealth 365 ของคุณ กดปุ่มด้านล่างเพื่อกำหนดรหัสผ่านใหม่ได้อย่างปลอดภัย',
    ctaLabel: 'ตั้งรหัสผ่านใหม่',
    ctaUrl: resetUrl,
    note: 'ลิงก์นี้มีอายุใช้งาน 30 นาที และใช้ได้เพียงครั้งเดียว หากคุณไม่ได้เป็นผู้ส่งคำขอนี้ กรุณาละเว้นอีเมลนี้ บัญชีและรหัสผ่านเดิมของคุณจะไม่ถูกเปลี่ยนแปลง',
  });
  const text = `สวัสดีคุณ ${displayName}\n\nตั้งรหัสผ่านใหม่สำหรับบัญชี Living Wealth 365 ผ่านลิงก์นี้ (หมดอายุใน 30 นาที):\n${resetUrl}\n\nหากคุณไม่ได้ขอตั้งรหัสผ่านใหม่ กรุณาละเว้นอีเมลฉบับนี้ครับ`;
  return sendEmail({ to, subject, html, text });
}

export async function sendPasswordChangedNotice({ to, name }) {
  const displayName = name || 'สมาชิก Living Wealth 365';
  const subject = 'แจ้งเตือนความปลอดภัย: รหัสผ่านของคุณถูกเปลี่ยนแล้ว — Living Wealth 365';
  const html = buildEmailHtml({
    title: 'รหัสผ่านบัญชีของคุณถูกเปลี่ยนแล้ว',
    greeting: `สวัสดีคุณ ${displayName},`,
    intro:
      'ระบบได้บันทึกรหัสผ่านใหม่และยกเลิกการเข้าสู่ระบบบนอุปกรณ์อื่นทั้งหมดเรียบร้อยแล้ว เพื่อความปลอดภัยของบัญชีคุณ',
    note: 'หากคุณไม่ได้เป็นผู้เปลี่ยนรหัสผ่านนี้ กรุณาติดต่อทีมงาน Living Wealth 365 ทันทีที่ Merp@livingwealth365.com',
  });
  const text = `สวัสดีคุณ ${displayName}\n\nรหัสผ่านบัญชี Living Wealth 365 ของคุณถูกเปลี่ยนเรียบร้อยแล้ว และระบบได้ยกเลิกเซสชันบนอุปกรณ์อื่นทั้งหมด\nหากคุณไม่ได้ทำรายการนี้ กรุณาติดต่อ Merp@livingwealth365.com ทันที`;
  return sendEmail({ to, subject, html, text });
}
