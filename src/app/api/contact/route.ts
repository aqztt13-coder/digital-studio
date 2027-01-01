import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { contactSchema } from '@/lib/validators/contact';
import { checkRateLimit, getClientIp, sanitizeText } from '@/lib/security/rate-limit';
import { sendNewMessageNotification } from '@/lib/notifications/notify-admin';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = await checkRateLimit(`contact-form:${ip}`, 5, 15 * 60 * 1000);

    if (!limit.allowed) {
      return NextResponse.json(
        { error: 'تم إرسال عدة طلبات مؤخراً. يرجى الانتظار قليلاً قبل المحاولة مجدداً.' },
        {
          status: 429,
          headers: { 'Retry-After': String(limit.retryAfterSec) },
        }
      );
    }

    const body = await request.json();
    const parsed = contactSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'بيانات غير صالحة، يرجى مراجعة الحقول المطلوبة.' },
        { status: 400 }
      );
    }

    const data = parsed.data;

    if (data.website_hp && data.website_hp.trim().length > 0) {
      return NextResponse.json({ success: true }, { status: 200 });
    }

    const cleanFullName = sanitizeText(data.full_name);
    const cleanEmail = data.email.trim().toLowerCase();
    const cleanPhone = data.phone ? sanitizeText(data.phone) : null;
    const cleanInquiryType = sanitizeText(data.inquiry_type);
    const cleanServiceName = data.requested_service_name
      ? sanitizeText(data.requested_service_name)
      : null;
    const cleanSubject = sanitizeText(data.subject);
    const cleanMessage = sanitizeText(data.message);

    const supabase = await createClient();

    const { error } = await supabase.from('contact_messages').insert({
      full_name: cleanFullName,
      email: cleanEmail,
      phone: cleanPhone,
      inquiry_type: cleanInquiryType,
      service_id: data.service_id ? data.service_id : null,
      requested_service_name: cleanServiceName,
      subject: cleanSubject,
      message: cleanMessage,
      status: 'new',
      is_read: false,
    });

    if (error) {
      return NextResponse.json(
        { error: 'تعذر حفظ الرسالة حالياً، يرجى المحاولة لاحقاً.' },
        { status: 500 }
      );
    }

    await sendNewMessageNotification({
      fullName: cleanFullName,
      email: cleanEmail,
      phone: cleanPhone,
      inquiryType: cleanInquiryType,
      serviceName: cleanServiceName,
      subject: cleanSubject,
      message: cleanMessage,
    });

    return NextResponse.json({ success: true }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'حدث خطأ غير متوقع في الخادم.' },
      { status: 500 }
    );
  }
}