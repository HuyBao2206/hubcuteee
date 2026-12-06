import { h } from '../js/modules/utils.js';
import { rooms } from './games/index.js';
import { identity } from './identity.js';
import { vault } from './storage.js';
import { number } from './player.js';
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
  if (claiming) return;
  claiming = true;
  claim.disabled = true;
  try {
    const result = await vault.claim(player?.name);
    message.textContent = 'Đã lĩnh ' + number.format(result.reward) + ' linh thạch.';
  } catch (err) { message.textContent = err.message; }
  finally { claiming = false; await refresh(); }
});
const retry = button('Kết nối lại', () => refresh(), 'tdc-link');
let player = null, currentRoom = null, showingRoom = false, trigger, claiming = false, revision = 0;
function button(label, fn, cls = 'tdc-primary') {
  return h('button',{type:'button',class:cls,onclick:async () => {
    try { await fn(); } catch (err) { message.textContent = err.message; }
  }},label);
}
pass.append(h('div',{class:'tdc-pass-head'},insignia('ngoc-bai'),
  h('div',{},h('p',{class:'tdc-kicker'},'Bản Mệnh Ngọc Bài'),title,relation)),
  h('div',{class:'tdc-wallet'},h('span',{},'Linh thạch'),balance),
  h('div',{class:'tdc-actions'},create,enter,claim,leave,retry),message);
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
    const profile = await vault.open(name,relationship);
    message.textContent = ''; await refresh(profile);
    if (!dialog.open) return;
    if (currentRoom) showRoom(); else dialog.close();
  }, () => showIdentity(mode === 'create' ? 'enter' : 'create'));
  open(); sheet.querySelector('input').focus();
}
dialog.querySelector('.tdc-close').onclick = () => dialog.close();
dialog.addEventListener('close', () => {
  currentRoom = null; showingRoom = false;
  (trigger?.hidden ? claim.disabled ? leave : claim : trigger)?.focus({preventScroll:true});
});
async function refresh(known) {
  const version = ++revision;
  let connected = true, remembered = null;
  try {
    remembered = vault.name;
    if (!navigator.onLine) throw Error('Đang ngoại tuyến. Hãy kết nối mạng để dùng ngọc bài.');
    const next = known && known.name === remembered ? known : await vault.current();
    if (version !== revision) return;
    player = next;
    if (!retry.hidden) message.textContent = '';
  } catch (err) {
    if (version !== revision) return;
    connected = false;
    message.textContent = err.message;
    if (player?.name !== remembered) player = null;
  }
  const signedIn = !!remembered;
  title.textContent = player?.name || remembered || 'Mời đạo hữu tạo danh xưng';
  relation.textContent = player?.relation || (signedIn ? 'Chờ kết nối' : 'Chưa khắc danh');
  balance.textContent = connected ? number.format(player?.balance || 0) : '—';
  retry.hidden = connected;
  create.hidden = enter.hidden = signedIn;
  claim.hidden = leave.hidden = !signedIn;
  claim.disabled = claiming || !connected || !player || player.claimed;
  claim.textContent = player?.claimed ? 'Đã điểm danh hôm nay' : player ? 'Lĩnh ' + number.format(player.reward) : 'Lĩnh linh thạch';
  cards.forEach(({room,state,card}) => {
    const locked = room.requiresName && !player;
    card.dataset.locked = String(locked);
    state.textContent = locked ? 'Cần danh xưng' : 'Sẵn sàng tham quan';
  });
  if (showingRoom && dialog.open) roomView(sheet,currentRoom,player,() => showIdentity('create'));
}
vault.subscribe(refresh);
window.addEventListener('online', () => refresh());
window.addEventListener('offline', () => refresh());
function scheduleMidnight() {
  // Việt Nam dùng UTC+7 quanh năm.
  const dayMs = 86400000;
  const remaining = dayMs - ((Date.now() + 7 * 3600000) % dayMs);
  setTimeout(() => { refresh(); scheduleMidnight(); }, remaining + 50);
}
scheduleMidnight();
document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
refresh();
