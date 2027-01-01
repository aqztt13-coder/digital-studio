interface NewInquiryPayload {
  fullName: string;
  email: string;
  phone?: string | null;
  inquiryType: string;
  serviceName?: string | null;
  subject: string;
  message: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export async function sendNewMessageNotification(
  payload: NewInquiryPayload
): Promise<void> {
  const tasks: Promise<unknown>[] = [];

  // 1. إشعار فوري عبر Telegram Bot (اختياري عبر متغيرات البيئة)
  const tgToken = process.env.TELEGRAM_BOT_TOKEN;
  const tgChatId = process.env.TELEGRAM_CHAT_ID;

  if (tgToken && tgChatId) {
    const lines = [
      '📩 <b>رسالة جديدة في Digital Studio</b>',
      '',
      `👤 <b>الاسم:</b> ${escapeHtml(payload.fullName)}`,
      `📧 <b>البريد:</b> ${escapeHtml(payload.email)}`,
      payload.phone ? `📱 <b>الهاتف:</b> ${escapeHtml(payload.phone)}` : null,
      `🏷️ <b>النوع:</b> ${escapeHtml(payload.inquiryType)}`,
      payload.serviceName
        ? `💼 <b>الخدمة:</b> ${escapeHtml(payload.serviceName)}`
        : null,
      `📝 <b>الموضوع:</b> ${escapeHtml(payload.subject)}`,
      '',
      `💬 <b>التفاصيل:</b>\n${escapeHtml(payload.message.slice(0, 1200))}`,
    ].filter(Boolean);

    tasks.push(
      fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: tgChatId,
          text: lines.join('\n'),
          parse_mode: 'HTML',
          disable_web_page_preview: true,
        }),
      })
    );
  }

  // 2. إشعار عبر البريد الإلكتروني Resend API (اختياري عبر متغيرات البيئة)
  const resendKey = process.env.RESEND_API_KEY;
  const notifyEmail = process.env.ADMIN_NOTIFY_EMAIL;

  if (resendKey && notifyEmail) {
    const htmlBody = `
      <div dir="rtl" style="font-family:sans-serif;line-height:1.7;color:#111">
        <h2>📩 رسالة جديدة عبر موقع Digital Studio</h2>
        <p><strong>الاسم:</strong> ${escapeHtml(payload.fullName)}</p>
        <p><strong>البريد:</strong> ${escapeHtml(payload.email)}</p>
        ${payload.phone ? `<p><strong>الهاتف:</strong> ${escapeHtml(payload.phone)}</p>` : ''}
        <p><strong>نوع الاستفسار:</strong> ${escapeHtml(payload.inquiryType)}</p>
        ${payload.serviceName ? `<p><strong>الخدمة المطلوبة:</strong> ${escapeHtml(payload.serviceName)}</p>` : ''}
        <p><strong>الموضوع:</strong> ${escapeHtml(payload.subject)}</p>
        <hr />
        <p style="white-space:pre-line">${escapeHtml(payload.message)}</p>
      </div>
    `;

    tasks.push(
      fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL || 'Digital Studio <onboarding@resend.dev>',
          to: [notifyEmail],
          subject: `[Digital Studio] ${payload.subject}`,
          html: htmlBody,
        }),
      })
    );
  }

  if (tasks.length === 0) return;

  await Promise.allSettled(tasks);
}