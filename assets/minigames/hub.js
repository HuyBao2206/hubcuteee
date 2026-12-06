import { h } from '../js/modules/utils.js';
import { rooms } from './games/index.js';
import { identity } from './identity.js';
import { vault } from './storage.js';
import { allowance, number } from './player.js';
import { insignia, roomView } from './room.js';

const root = document.querySelector('#tieu-dao-cac');
const pass = root.querySelector('#tdc-pass');
const dialog = root.querySelector('dialog');
const sheet = dialog.querySelector('.tdc-sheet');
const message = h('p', {class:'tdc-feedback',role:'status'});
const title = h('strong', {});
const balance = h('b', {});
const relation = h('small', {});
const create = button('Khai mở danh xưng', () => showIdentity('create'));
const enter = button('Tái nhập bí cảnh', () => showIdentity('enter'), 'tdc-link');
const leave = button('Rời ngọc bài', async () => {
  await vault.leave(); message.textContent = ''; await refresh(); create.focus();
}, 'tdc-link');
const claim = button('Lĩnh linh thạch', async () => {
  const amount = await vault.claim(player?.name);
  message.textContent = 'Đã lĩnh ' + number.format(amount) + ' linh thạch.';
  await refresh();
});
let player = null, currentRoom = null, showingRoom = false, trigger;
function button(label, fn, cls = 'tdc-primary') {
  return h('button',{type:'button',class:cls,onclick:async () => {
    try { await fn(); } catch (err) { message.textContent = err.message; }
  }},label);
}
pass.append(h('div',{class:'tdc-pass-head'},insignia('ngoc-bai'),
  h('div',{},h('p',{class:'tdc-kicker'},'Bản Mệnh Ngọc Bài'),title,relation)),
  h('div',{class:'tdc-wallet'},h('span',{},'Linh thạch'),balance),
  h('div',{class:'tdc-actions'},create,enter,claim,leave),message);
const cards = rooms.map(room => {
  const state = h('small', {});
  const card = h('button',{class:'tdc-card',type:'button',style:{'--tdc-accent':room.color},
    onclick:()=>{ currentRoom = room; showRoom(); }},insignia(room.id),
    h('span',{class:'tdc-card-copy'},h('small',{},room.game),h('strong',{},room.name),state),
    h('span',{class:'tdc-arrow','aria-hidden':'true'}));
  root.querySelector('#tdc-grid').append(card);
  return { room, state, card };
});
function open() {
  if (!dialog.open) { trigger = document.activeElement; dialog.showModal(); }
}
function showRoom() {
  showingRoom = true;
  roomView(sheet,currentRoom,player,() => showIdentity('create')); open();
  dialog.querySelector('.tdc-close').focus();
}
function showIdentity(mode) {
  showingRoom = false;
  identity(sheet, mode, async (name, relationship) => {
    await vault.open(name,relationship);
    message.textContent = ''; await refresh();
    if (currentRoom) showRoom(); else dialog.close();
  }, () => showIdentity(mode === 'create' ? 'enter' : 'create'));
  open(); sheet.querySelector('input').focus();
}
dialog.querySelector('.tdc-close').onclick = () => dialog.close();
dialog.addEventListener('close', () => {
  currentRoom = null; showingRoom = false;
  (trigger?.hidden ? claim.disabled ? leave : claim : trigger)?.focus({preventScroll:true});
});
async function refresh() {
  try { player = await vault.current(); }
  catch { message.textContent = 'Không đọc được ngọc bài. Hãy kiểm tra quyền lưu dữ liệu của trình duyệt.'; player = null; }
  title.textContent = player?.name || 'Mời đạo hữu tạo danh xưng';
  relation.textContent = player?.relation || 'Chưa khắc danh';
  balance.textContent = number.format(player?.balance || 0);
  create.hidden = enter.hidden = !!player;
  claim.hidden = leave.hidden = !player;
  claim.disabled = !!player?.claimed;
  claim.textContent = player?.claimed ? 'Đã điểm danh hôm nay' : 'Lĩnh ' + number.format(allowance().amount);
  cards.forEach(({room,state,card}) => {
    const locked = room.requiresName && !player;
    card.dataset.locked = String(locked);
    state.textContent = locked ? 'Cần danh xưng' : 'Sẵn sàng tham quan';
  });
  if (showingRoom && dialog.open) roomView(sheet,currentRoom,player,() => showIdentity('create'));
}
vault.subscribe(refresh);
let day = allowance().day;
function refreshDay() {
  const today = allowance().day;
  if (day !== today) { day = today; message.textContent = ''; refresh(); }
}
function scheduleMidnight() {
  // Việt Nam dùng UTC+7 quanh năm.
  const dayMs = 86400000;
  const remaining = dayMs - ((Date.now() + 7 * 3600000) % dayMs);
  setTimeout(() => { refreshDay(); scheduleMidnight(); }, remaining + 50);
}
scheduleMidnight();
document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshDay(); });
refresh();
