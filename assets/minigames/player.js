import { weekdayReward, weekendReward } from './config.js';

const calendar = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short',
});
export function allowance(date = new Date()) {
  const fields = Object.fromEntries(calendar.formatToParts(date).map(part => [part.type, part.value]));
  return {
    day: [fields.year, fields.month, fields.day].join('-'),
    amount: ['Sat', 'Sun'].includes(fields.weekday) ? weekendReward : weekdayReward,
  };
}
export function normalizeName(raw) {
  const name = raw.trim();
  if (!/^[a-zA-Z0-9]+$/.test(name)) throw Error('Danh xưng chỉ gồm chữ cái không dấu và số.');
  return name.toLowerCase();
}
export const number = new Intl.NumberFormat('vi-VN');
