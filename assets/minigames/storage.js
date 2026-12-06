import { relations } from './config.js';
import { allowance, normalizeName } from './player.js';

const prefix = 'hub.tdc.v1.';
const active = prefix + 'active';
function profile(name) {
  const raw = localStorage.getItem(prefix + 'jade.' + name);
  return raw === null ? null : JSON.parse(raw);
}
function claimPrefix(name) { return prefix + 'claim.' + name + '.'; }

export const vault = {
  async current() {
    const name = localStorage.getItem(active);
    const jade = name && profile(name);
    if (!jade) return null;
    const ledger = claimPrefix(name);
    let balance = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith(ledger)) balance += Number(localStorage.getItem(key));
    }
    return { ...jade, balance, claimed: localStorage.getItem(ledger + allowance().day) !== null };
  },
  async open(raw, relation) {
    const name = normalizeName(raw);
    const save = () => {
      if (relation !== undefined) {
        if (!relations.some(([label]) => label === relation)) throw Error('Hãy chọn quan hệ với HUB.');
        if (profile(name)) throw Error('Danh xưng đã tồn tại. Hãy chọn Tái nhập bí cảnh.');
        localStorage.setItem(prefix + 'jade.' + name, JSON.stringify({ name, relation }));
      } else if (!profile(name)) throw Error('Không tìm thấy danh xưng trên trình duyệt này.');
      localStorage.setItem(active, name);
    };
    if (navigator.locks) await navigator.locks.request(prefix + name, save);
    else save();
  },
  async leave() { localStorage.removeItem(active); },
  async claim(name) {
    if (!name || localStorage.getItem(active) !== name || !profile(name)) throw Error('Hãy tái nhập danh xưng để điểm danh.');
    const { day, amount } = allowance();
    const key = claimPrefix(name) + day;
    if (localStorage.getItem(key) !== null) throw Error('Hôm nay đạo hữu đã lĩnh linh thạch.');
    localStorage.setItem(key, String(amount));
    return amount;
  },
  subscribe(refresh) {
    window.addEventListener('storage', e => { if (e.key === null || e.key.startsWith(prefix)) refresh(); });
  },
};
