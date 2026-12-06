export function normalizeName(raw) {
  const name = raw.trim();
  if (!/^[a-zA-Z0-9]{1,64}$/.test(name)) throw Error('Dùng từ 1 đến 64 chữ cái không dấu hoặc chữ số.');
  return name.toLowerCase();
}
export const number = new Intl.NumberFormat('vi-VN');
