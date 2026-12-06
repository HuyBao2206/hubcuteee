import { h } from '../js/modules/utils.js';

export const insignia = id => h('img', {class:'tdc-insignia', alt:'', src:new URL('./art/' + id + '.svg', import.meta.url).href});
export function roomView(sheet, room, player, openIdentity) {
  const locked = room.requiresName && !player;
  sheet.replaceChildren(insignia(room.id), h('p',{class:'tdc-kicker'},room.game),
    h('h2',{id:'tdc-dialog-title'},room.name),h('p',{},room.lore),
    h('p',{class:'tdc-notice'},'Bí cảnh đang được xây dựng. Giai đoạn này chỉ mở phòng tham quan.'),
    locked ? h('button',{class:'tdc-primary',onclick:openIdentity},'Khai mở danh xưng') :
      h('p',{},room.requiresName ? 'Ngọc bài ' + player.name + ' đã mở cửa phòng.' : 'Đạo hữu có thể vào phòng tự do.'));
}
