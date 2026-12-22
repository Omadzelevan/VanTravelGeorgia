import { Resend } from 'resend';
import SiteSettings from '../models/SiteSettings.js';

let resendClient;
const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const getResend = () => {
  if (resendClient) return resendClient;
  if (!process.env.RESEND_API_KEY) throw new Error('RESEND_API_KEY is not configured');
  resendClient = new Resend(process.env.RESEND_API_KEY);
  return resendClient;
};
const send = async (payload) => {
  if (!process.env.EMAIL_FROM) throw new Error('EMAIL_FROM is not configured');
  const { data, error } = await getResend().emails.send({ from: process.env.EMAIL_FROM, ...payload });
  if (error) throw error;
  return data;
};
const box = (title, rows) => `<div dir="auto" style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px"><h1>${escapeHtml(title)}</h1>${rows.map(([label, value]) => `<p><strong>${escapeHtml(label)}:</strong> ${escapeHtml(value)}</p>`).join('')}</div>`;
const formatCurrency = (amount, currency = 'USD', language = 'en') => new Intl.NumberFormat(language === 'ar' ? 'ar-EG' : language === 'ge' ? 'ka-GE' : 'en-US', { style: 'currency', currency }).format(Number(amount) || 0);

export const sendBookingReceivedEmail = (booking) => send({
  to: [booking.email],
  subject: booking.language === 'ar' ? `استلمنا طلبك — ${booking.reference}` : booking.language === 'ge' ? `მოთხოვნა მიღებულია — ${booking.reference}` : `Booking request received — ${booking.reference}`,
  html: box(booking.language === 'ar' ? 'استلمنا طلب الجولة' : booking.language === 'ge' ? 'ტურის მოთხოვნა მივიღეთ' : 'We received your tour request', [
    [booking.language === 'ar' ? 'رقم الطلب' : booking.language === 'ge' ? 'ნომერი' : 'Reference', booking.reference],
    [booking.language === 'ar' ? 'الجولة' : booking.language === 'ge' ? 'ტური' : 'Tour', booking.tourTitle],
    [booking.language === 'ar' ? 'التاريخ المفضل' : booking.language === 'ge' ? 'სასურველი თარიღი' : 'Preferred date', new Date(booking.date).toLocaleDateString(booking.language === 'ar' ? 'ar-EG' : booking.language === 'ge' ? 'ka-GE' : 'en-US')],
    [booking.language === 'ar' ? 'المسافرون' : booking.language === 'ge' ? 'სტუმრები' : 'Guests', booking.guests],
    ...(booking.tourLocation ? [[booking.language === 'ar' ? 'الموقع' : booking.language === 'ge' ? 'მდებარეობა' : 'Location', booking.tourLocation]] : []),
    ...(booking.tourDuration ? [[booking.language === 'ar' ? 'المدة' : booking.language === 'ge' ? 'ხანგრძლივობა' : 'Duration', booking.tourDuration]] : []),
    ...(booking.pickupLocation ? [[booking.language === 'ar' ? 'نقطة الانطلاق' : booking.language === 'ge' ? 'შეხვედრის ადგილი' : 'Pickup point', booking.pickupLocation]] : []),
    [booking.language === 'ar' ? 'المجموع التقديري' : booking.language === 'ge' ? 'სავარაუდო ჯამი' : 'Estimated total', formatCurrency(booking.totalPrice, booking.currency, booking.language)],
    [booking.language === 'ar' ? 'الخطوة التالية' : booking.language === 'ge' ? 'შემდეგი ნაბიჯი' : 'Next step', booking.language === 'ar' ? 'سنتحقق من التوافر ونتواصل معك. هذا الإشعار لا يؤكد الحجز.' : booking.language === 'ge' ? 'ჩვენ შევამოწმებთ ხელმისაწვდომობას და დაგიკავშირდებით. ეს წერილი ჯავშანს არ ადასტურებს.' : 'Our team will review availability and contact you. This is not a booking confirmation.']
  ])
});

export const sendBookingStatusEmail = async (booking, status) => {
  const isGeorgian = booking.language === 'ge';
  const settings = status === 'confirmed' && SiteSettings.db.readyState === 1 ? await SiteSettings.findOne({ key: 'main' }).lean() : null;
  const policy = (booking.language === 'ar' && settings?.cancellationPolicyAr) || settings?.[isGeorgian ? 'cancellationPolicyGe' : 'cancellationPolicy'];
  const rows = [
    [booking.language === 'ar' ? 'رقم الطلب' : isGeorgian ? 'ნომერი' : 'Reference', booking.reference],
    [booking.language === 'ar' ? 'الجولة' : isGeorgian ? 'ტური' : 'Tour', booking.tourTitle],
    [booking.language === 'ar' ? 'التاريخ' : isGeorgian ? 'თარიღი' : 'Date', new Date(booking.date).toLocaleDateString(booking.language === 'ar' ? 'ar-EG' : isGeorgian ? 'ka-GE' : 'en-US')],
    [booking.language === 'ar' ? 'المسافرون' : isGeorgian ? 'სტუმრები' : 'Guests', booking.guests],
    ...(booking.tourLocation ? [[booking.language === 'ar' ? 'الموقع' : isGeorgian ? 'მდებარეობა' : 'Location', booking.tourLocation]] : []),
    ...(booking.tourDuration ? [[booking.language === 'ar' ? 'المدة' : isGeorgian ? 'ხანგრძლივობა' : 'Duration', booking.tourDuration]] : []),
    ...(booking.pickupLocation ? [[booking.language === 'ar' ? 'نقطة الانطلاق' : isGeorgian ? 'შეხვედრის ადგილი' : 'Pickup point', booking.pickupLocation]] : []),
    ...(booking.tourIncluded?.length ? [[booking.language === 'ar' ? 'يشمل' : isGeorgian ? 'ფასში შედის' : 'Included', booking.tourIncluded.join('; ')]] : []),
    ...(booking.tourExcluded?.length ? [[booking.language === 'ar' ? 'لا يشمل' : isGeorgian ? 'ფასში არ შედის' : 'Not included', booking.tourExcluded.join('; ')]] : []),
    ...(status === 'confirmed' ? [[booking.language === 'ar' ? 'المجموع' : isGeorgian ? 'ჯამი' : 'Total', formatCurrency(booking.totalPrice, booking.currency, booking.language)]] : []),
    ...(policy ? [[booking.language === 'ar' ? 'سياسة الإلغاء' : isGeorgian ? 'გაუქმების წესი' : 'Cancellation policy', policy]] : [])
  ];
  return send({
    to: [booking.email],
    subject: booking.language === 'ar' ? `${status === 'confirmed' ? 'تم تأكيد حجز الجولة' : 'تم إلغاء الطلب'} — ${booking.reference}` : isGeorgian
      ? `${status === 'confirmed' ? 'ტური დადასტურებულია' : 'ჯავშნის განახლება'} — ${booking.reference}`
      : `${status === 'confirmed' ? 'Tour booking confirmed' : 'Tour booking update'} — ${booking.reference}`,
    html: box(booking.language === 'ar' ? (status === 'confirmed' ? 'تم تأكيد جولتك' : 'تم إلغاء طلب الجولة') : isGeorgian
      ? (status === 'confirmed' ? 'თქვენი ტური დადასტურებულია' : 'თქვენი ტურის მოთხოვნა გაუქმდა')
      : (status === 'confirmed' ? 'Your tour is confirmed' : 'Your tour request was cancelled'), rows)
  });
};

export const sendBookingRescheduledEmail = (booking) => send({
  to: [booking.email],
  subject: booking.language === 'ar' ? `تحديث تاريخ الجولة — ${booking.reference}` : booking.language === 'ge' ? `ტურის თარიღი განახლდა — ${booking.reference}` : `Tour date updated — ${booking.reference}`,
  html: box(booking.language === 'ar' ? 'تم تغيير تاريخ الجولة' : booking.language === 'ge' ? 'ტურის მოთხოვნის თარიღი შეიცვალა' : 'Your tour request date was updated', [
    [booking.language === 'ar' ? 'رقم الطلب' : booking.language === 'ge' ? 'ნომერი' : 'Reference', booking.reference],
    [booking.language === 'ar' ? 'الجولة' : booking.language === 'ge' ? 'ტური' : 'Tour', booking.tourTitle],
    [booking.language === 'ar' ? 'التاريخ الجديد' : booking.language === 'ge' ? 'ახალი თარიღი' : 'New date', new Date(booking.date).toLocaleDateString(booking.language === 'ar' ? 'ar-EG' : booking.language === 'ge' ? 'ka-GE' : 'en-US')],
    [booking.language === 'ar' ? 'المسافرون' : booking.language === 'ge' ? 'სტუმრები' : 'Guests', booking.guests],
    [booking.language === 'ar' ? (booking.status === 'confirmed' ? 'المجموع' : 'المجموع التقديري') : booking.language === 'ge' ? (booking.status === 'confirmed' ? 'ჯამი' : 'სავარაუდო ჯამი') : (booking.status === 'confirmed' ? 'Total' : 'Estimated total'), formatCurrency(booking.totalPrice, booking.currency, booking.language)],
    [booking.language === 'ar' ? 'الحالة' : booking.language === 'ge' ? 'სტატუსი' : 'Status', booking.language === 'ar' ? (booking.status === 'confirmed' ? 'مؤكد' : 'لم يتم التأكيد بعد') : booking.language === 'ge' ? (booking.status === 'confirmed' ? 'დადასტურებული' : 'მოთხოვნა ჯერ დადასტურებული არ არის') : (booking.status === 'confirmed' ? 'Confirmed' : 'The request is not confirmed yet')]
  ])
});

export const sendBookingReminderEmail = (booking, daysBefore) => {
  const timing = booking.language === 'ar' ? (daysBefore === 1 ? 'غدًا' : 'بعد يومين') : booking.language === 'ge'
    ? (daysBefore === 1 ? 'ხვალ' : 'ორ დღეში')
    : (daysBefore === 1 ? 'tomorrow' : 'in two days');
  return send({
  to: [booking.email],
  subject: booking.language === 'ar' ? `تذكير بجولتك ${timing}` : booking.language === 'ge' ? `შეხსენება: თქვენი ტური ${timing}` : `Reminder: your tour is ${timing}`,
  html: box(booking.language === 'ar' ? `جولتك ${timing}` : booking.language === 'ge' ? `თქვენი ტური ${timing}` : `Your tour is ${timing}`, [
    [booking.language === 'ar' ? 'رقم الطلب' : booking.language === 'ge' ? 'ნომერი' : 'Reference', booking.reference],
    [booking.language === 'ar' ? 'الجولة' : booking.language === 'ge' ? 'ტური' : 'Tour', booking.tourTitle],
    [booking.language === 'ar' ? 'التاريخ' : booking.language === 'ge' ? 'თარიღი' : 'Date', new Date(booking.date).toLocaleDateString(booking.language === 'ar' ? 'ar-EG' : booking.language === 'ge' ? 'ka-GE' : 'en-US')],
    [booking.language === 'ar' ? 'المسافرون' : booking.language === 'ge' ? 'სტუმრები' : 'Guests', booking.guests],
    [booking.language === 'ar' ? 'رقم التواصل' : booking.language === 'ge' ? 'საკონტაქტო ნომერი' : 'Your contact phone', booking.phone]
  ])
  });
};

export const sendReviewRequestEmail = (booking) => send({
  to: [booking.email],
  subject: booking.language === 'ar' ? `شاركنا تجربتك — ${booking.tourTitle}` : booking.language === 'ge' ? `გაგვიზიარეთ შთაბეჭდილება — ${booking.tourTitle}` : `Share your feedback — ${booking.tourTitle}`,
  html: box(booking.language === 'ar' ? 'كيف كانت رحلتك؟' : booking.language === 'ge' ? 'როგორ ჩაიარა მოგზაურობამ?' : 'How was your trip?', [
    [booking.language === 'ar' ? 'الجولة' : booking.language === 'ge' ? 'ტური' : 'Tour', booking.tourTitle],
    [booking.language === 'ar' ? 'رقم الطلب' : booking.language === 'ge' ? 'მოთხოვნის ნომერი' : 'Request reference', booking.reference],
    [booking.language === 'ar' ? 'ملاحظاتك' : booking.language === 'ge' ? 'გამოხმაურება' : 'Feedback', process.env.FEEDBACK_URL || `${process.env.PUBLIC_SITE_URL || ''}/#contact`]
  ])
});

export const sendBookingConfirmation = sendBookingStatusEmail;

export const sendContactEmail = ({ name, email, phone, subject, message }) => send({
  to: [process.env.ADMIN_EMAIL].filter(Boolean),
  replyTo: email,
  subject: `Contact form: ${escapeHtml(subject)}`,
  html: box('New contact message', [['Name', name], ['Email', email], ['Phone', phone || '-'], ['Subject', subject], ['Message', message]])
});

export const sendBookingRequestEmail = (booking) => {
  if (!process.env.ADMIN_EMAIL) throw new Error('ADMIN_EMAIL is not configured');
  return send({
    to: [process.env.ADMIN_EMAIL], replyTo: booking.email,
    subject: `New booking request — ${booking.reference}`,
    html: box('New booking request', [
      ['Reference', booking.reference], ['Name', booking.name], ['Email', booking.email],
      ['Phone', booking.phone], ['Tour', booking.tourTitle], ['Date', new Date(booking.date).toLocaleDateString()],
      ['Guests', booking.guests], ['Estimated total', formatCurrency(booking.totalPrice, booking.currency)], ['Message', booking.message || '-']
    ])
  });
};

export const sendAdminNotification = sendBookingRequestEmail;

export default getResend;
