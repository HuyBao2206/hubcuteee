import { apiOrigin } from './endpoint.js';
import { normalizeName } from './player.js';

const active = 'hub.tdc.online.active';
const signal = 'hub.tdc.online.refresh';
const messages = {
  duplicate:'Danh xưng đã tồn tại. Hãy chọn Tái nhập bí cảnh.',
  missing:'Chưa tìm thấy danh xưng trực tuyến. Hãy khai mở ngọc bài mới.',
  claimed:'Hôm nay đạo hữu đã lĩnh linh thạch.',
  relation:'Hãy chọn quan hệ với HUB.',
  name:'Dùng từ 1 đến 64 chữ cái không dấu hoặc chữ số.',
};
async function request(path, body) {
  if (!apiOrigin) throw Error('Ngọc bài trực tuyến đang chờ kết nối máy chủ.');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  let response, profile;
  try {
    response = await fetch(apiOrigin + path, {method:'POST', credentials:'omit', cache:'no-store',
      headers:{'Content-Type':'application/json'}, body:JSON.stringify(body), signal:controller.signal});
    profile = await response.json();
  } catch { throw Error('Mất kết nối với ngọc bài. Kiểm tra mạng và thử lại.'); }
  finally { clearTimeout(timer); }
  if (!response.ok) throw Error(messages[profile?.error] || 'Máy chủ ngọc bài tạm thời không khả dụng. Hãy thử lại.');
  if (profile?.name !== body.name || !Number.isSafeInteger(profile.balance) || !profile.today || !profile.reward)
    throw Error('Phản hồi ngọc bài không hợp lệ. Hãy thử lại.');
  return {...profile, claimed:profile.lastClaimDay === profile.today};
}
export const vault = {
  get name() { return localStorage.getItem(active); },
  async current() { return this.name ? request('/profiles/enter',{name:this.name}) : null; },
  async open(raw, relation) {
    const name = normalizeName(raw);
    const profile = await request(relation === undefined ? '/profiles/enter' : '/profiles/create',{name,relation});
    localStorage.setItem(active,name);
    return profile;
  },
  async leave() { localStorage.removeItem(active); },
  async claim(name) {
    if (!name || this.name !== name) throw Error('Hãy tái nhập danh xưng để điểm danh.');
    const profile = await request('/claims',{name});
    localStorage.setItem(signal,String(Date.now()));
    return profile;
  },
  subscribe(refresh) {
    window.addEventListener('storage', e => { if ([null,active,signal].includes(e.key)) refresh(); });
  },
};
