const calendar = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tbilisi' });
export const travelToday = (now = new Date()) => calendar.format(now);

export function validTravelDate(value, now) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const day = new Date(value + 'T12:00:00Z');
  return Number.isFinite(day.getTime()) && day.toISOString().startsWith(value) && value >= travelToday(now);
}
