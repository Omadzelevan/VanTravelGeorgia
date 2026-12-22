export function formatMoney(amount, currency = 'USD', language = 'en') {
  const locale = language === 'ar' ? 'ar-EG' : language === 'ge' ? 'ka-GE' : 'en-US';
  try {
    return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(Number(amount) || 0);
  } catch {
    return `${currency} ${Number(amount) || 0}`;
  }
}
